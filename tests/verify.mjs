import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadScript(filename, context) {
  const code = fs.readFileSync(path.join(ROOT, filename), "utf8");
  vm.runInContext(code, context, { filename });
}

function makeResponse(chunks, { ok = true, status = 200 } = {}) {
  const encoder = new TextEncoder();
  let idx = 0;
  return {
    ok,
    status,
    body: {
      getReader() {
        return {
          async read() {
            if (idx >= chunks.length) return { done: true, value: undefined };
            const value = encoder.encode(chunks[idx++]);
            return { done: false, value };
          },
          releaseLock() {}
        };
      }
    },
    async json() {
      return JSON.parse(chunks.join(""));
    },
    async text() {
      return chunks.join("");
    }
  };
}

const storage = new Map();
const sandbox = {
  URL,
  TextDecoder,
  TextEncoder,
  AbortController,
  console,
  sessionStorage: {
    getItem: k => storage.get(k) ?? null,
    setItem: (k, v) => storage.set(k, String(v))
  },
  fetch: async () => { throw new Error("unexpected fetch"); }
};
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);

loadScript("markdown.js", ctx);
loadScript("youtube.js", ctx);
loadScript("gemini.js", ctx);

const { ytAskMarkdown: md, ytAskYouTube: yt, ytAskGemini: gem } = sandbox;
const plain = v => (v == null ? v : JSON.parse(JSON.stringify(v)));

// 1. YouTube URL parser tests
assert.deepEqual(plain(yt.parseYouTubeInput("https://youtu.be/dQw4w9WgXcQ?si=xyz123")), {
  videoId: "dQw4w9WgXcQ",
  startTime: null,
  isShort: false
});
assert.deepEqual(plain(yt.parseYouTubeInput("https://youtu.be/dQw4w9WgXcQ?t=135")), {
  videoId: "dQw4w9WgXcQ",
  startTime: 135,
  isShort: false
});
assert.deepEqual(plain(yt.parseYouTubeInput("https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=1m25s")), {
  videoId: "dQw4w9WgXcQ",
  startTime: 85,
  isShort: false
});
assert.deepEqual(plain(yt.parseYouTubeInput("https://youtube.com/shorts/AbCdEf12345?feature=share")), {
  videoId: "AbCdEf12345",
  startTime: null,
  isShort: true
});
assert.deepEqual(plain(yt.parseYouTubeInput("https://www.youtube.com/live/ZyXwVu98765")), {
  videoId: "ZyXwVu98765",
  startTime: null,
  isShort: false
});
assert.deepEqual(
  plain(yt.parseYouTubeInput("הנה סרטון מעניין שצפיתי בו https://youtu.be/dQw4w9WgXcQ?t=42s!")),
  { videoId: "dQw4w9WgXcQ", startTime: 42, isShort: false }
);
assert.deepEqual(plain(yt.parseYouTubeInput("dQw4w9WgXcQ")), {
  videoId: "dQw4w9WgXcQ",
  startTime: null,
  isShort: false
});
assert.equal(yt.parseYouTubeInput("https://example.com/watch?v=dQw4w9WgXcQ"), null);
assert.equal(yt.parseYouTubeInput(""), null);
assert.equal(yt.parseTimestampParam("1h2m3s"), 3723);

// 2. Markdown & followup splitting tests
const split1 = plain(md.splitFollowups(
  "הנה סיכום הסרטון עם [02:15].\n\n---FOLLOWUPS---\n1. מה נאמר בדקה 5?\n- איך זה משפיע?\n\"האם יש המשך?\"",
  true
));
assert.equal(split1.body, "הנה סיכום הסרטון עם [02:15].");
assert.deepEqual(split1.followups, ["מה נאמר בדקה 5?", "איך זה משפיע?", "האם יש המשך?"]);

const splitStreaming = plain(md.splitFollowups("סיכום חלקי\n---FOLL", false));
assert.equal(splitStreaming.body, "סיכום חלקי");
assert.deepEqual(splitStreaming.followups, []);

assert.equal(md.parseSeconds("02:15"), 135);
assert.equal(md.parseSeconds("1:04:20"), 3860);
assert.equal(md.parseSeconds("02:99"), null);

// 3. Gemini model scoring & payload construction
assert.ok(gem.scoreModel("gemini-3.5-flash-lite") > gem.scoreModel("gemini-3.8-flash"));
assert.ok(gem.scoreModel("gemini-3.5-flash-lite") > gem.scoreModel("gemini-3.5-pro"));

const planFull = plain(gem.chooseVideoPlan({ preset: "summary", duration: 600, playhead: 0 }));
assert.equal(planFull.kind, "full");

const planClip = plain(gem.chooseVideoPlan({ preset: "current", duration: 600, playhead: 120 }));
assert.deepEqual(planClip, { kind: "clip", start: 95, end: 140 });

const contentsFirst = gem.buildContents({
  videoId: "dQw4w9WgXcQ",
  question: "סכם את הסרטון",
  preset: "summary",
  history: []
}, planFull, true);
assert.equal(contentsFirst.length, 1);
assert.equal(contentsFirst[0].parts[0].fileData.fileUri, "https://www.youtube.com/watch?v=dQw4w9WgXcQ");

const contentsFollowup = gem.buildContents({
  videoId: "dQw4w9WgXcQ",
  question: "תוכל להרחיב על הנקודה השנייה?",
  preset: "",
  history: [
    { role: "user", text: "סכם את הסרטון" },
    { role: "model", text: "הנה הסיכום." }
  ]
}, planFull, true);
assert.equal(contentsFollowup.length, 3);
assert.ok(contentsFollowup[0].parts[0].fileData, "videoPart should stay on first user turn");
assert.equal(contentsFollowup[2].parts.length, 1, "follow-up turn should not duplicate full videoPart");

// 4. SSE streaming + thinking fallback + MAX_TOKENS auto-continuation
let fetchCalls = 0;
sandbox.fetch = async (url, init) => {
  fetchCalls++;
  const body = JSON.parse(init.body);

  // First call: simulate thinking config rejection -> should automatically step down
  if (fetchCalls === 1) {
    assert.equal(body.generationConfig?.thinkingConfig?.thinkingLevel, "MINIMAL");
    return makeResponse([JSON.stringify({ error: { message: "Invalid thinkingLevel for model" } })], { ok: false, status: 400 });
  }

  // Second call: succeeds with LOW thinking, streams Hebrew text, hits MAX_TOKENS mid-sentence
  if (fetchCalls === 2) {
    assert.equal(body.generationConfig?.thinkingConfig?.thinkingLevel, "LOW");
    const ev1 = `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ thought: true, text: "hidden thought" }, { text: "שלום " }] } }] })}\n\n`;
    const ev2 = `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: "עולם [01:20] — " }] }, finishReason: "MAX_TOKENS" }] })}\n\n`;
    return makeResponse([ev1, ev2], { ok: true, status: 200 });
  }

  // Third call: automatic continuation!
  if (fetchCalls === 3) {
    const ev3 = `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: "המשך תשובה.\n---FOLLOWUPS---\nשאלה 1?\nשאלה 2?" }] }, finishReason: "STOP" }] })}\n\n`;
    return makeResponse([ev3], { ok: true, status: 200 });
  }

  throw new Error("unexpected extra fetch call");
};

const streamedChunks = [];
const res = await gem.askVideoStream({
  config: { apiKey: "AIzaTestKey12345", model: "gemini-3.5-flash-lite", models: [{ id: "gemini-3.5-flash-lite", label: "3.5 Flash-Lite" }] },
  payload: { videoId: "dQw4w9WgXcQ", title: "Test", channel: "Chan", duration: 200, playhead: 0, question: "סכם", preset: "summary", history: [] },
  onStatus: () => {},
  onChunk: ch => streamedChunks.push(ch),
  onModelUpdate: () => {},
  signal: new AbortController().signal
});

assert.equal(fetchCalls, 3);
assert.equal(res.aborted, false);
assert.equal(res.finishReason, "STOP");
assert.equal(streamedChunks.join(""), "שלום עולם [01:20] — המשך תשובה.\n---FOLLOWUPS---\nשאלה 1?\nשאלה 2?");
assert.ok(!res.text.includes("hidden thought"), "thinking tokens must never leak into visible answer");

console.log("ALL TESTS PASSED (" + fetchCalls + " mocked API flows verified)");
