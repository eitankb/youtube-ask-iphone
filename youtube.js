(() => {
  "use strict";

  const VIDEO_ID_RE = /^[\w-]{11}$/;

  function parseTimestampParam(raw) {
    if (raw == null || raw === "") return null;
    const str = String(raw).trim().toLowerCase();
    if (/^\d+$/.test(str)) {
      const secs = Number(str);
      return Number.isFinite(secs) && secs >= 0 ? secs : null;
    }
    const hms = str.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
    if (hms && (hms[1] || hms[2] || hms[3])) {
      const total = (Number(hms[1] || 0) * 3600) + (Number(hms[2] || 0) * 60) + Number(hms[3] || 0);
      return Number.isFinite(total) && total >= 0 ? total : null;
    }
    return null;
  }

  function extractCandidateUrl(rawInput) {
    const trimmed = String(rawInput || "").trim();
    if (!trimmed) return "";
    // Pull first http(s) URL out of arbitrary shared text (e.g. "Title https://youtu.be/...")
    const urlMatch = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
    if (urlMatch) return urlMatch[0].replace(/[),.;!?]+$/, "");
    // Handle schemeless YouTube links like youtu.be/abc or youtube.com/watch?v=abc
    const bareMatch = trimmed.match(/(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\/[^\s"'<>]+/i);
    if (bareMatch) return "https://" + bareMatch[0].replace(/[),.;!?]+$/, "");
    return trimmed;
  }

  function parseYouTubeInput(rawInput) {
    const trimmed = String(rawInput || "").trim();
    if (!trimmed) return null;

    if (VIDEO_ID_RE.test(trimmed)) {
      return { videoId: trimmed, startTime: null, isShort: false };
    }

    const candidate = extractCandidateUrl(trimmed);
    let url;
    try {
      url = new URL(candidate);
    } catch {
      return null;
    }

    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const isYtHost =
      host === "youtu.be" ||
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com" ||
      host === "youtube-nocookie.com" ||
      host.endsWith(".youtube.com");

    if (!isYtHost) return null;

    let videoId = "";
    let isShort = false;
    const segments = url.pathname.split("/").filter(Boolean);

    if (host === "youtu.be") {
      videoId = segments[0] || "";
    } else if (url.searchParams.get("v")) {
      videoId = url.searchParams.get("v") || "";
    } else if (segments[0] === "shorts" && segments[1]) {
      videoId = segments[1];
      isShort = true;
    } else if (["embed", "live", "v", "e"].includes(segments[0]) && segments[1]) {
      videoId = segments[1];
    }

    if (!VIDEO_ID_RE.test(videoId)) return null;

    let startTime = parseTimestampParam(url.searchParams.get("t") || url.searchParams.get("start"));
    if (startTime === null && url.hash) {
      const hashT = url.hash.match(/(?:^|[#&?])t=([^&]+)/i);
      if (hashT) startTime = parseTimestampParam(hashT[1]);
    }

    return { videoId, startTime, isShort };
  }

  function watchUrl(videoId, seconds = null) {
    const base = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    if (Number.isFinite(seconds) && seconds > 0) {
      return `${base}&t=${Math.floor(seconds)}s`;
    }
    return base;
  }

  function shareJumpUrl(videoId, seconds = null) {
    const base = `https://youtu.be/${encodeURIComponent(videoId)}`;
    if (Number.isFinite(seconds) && seconds > 0) {
      return `${base}?t=${Math.floor(seconds)}`;
    }
    return base;
  }

  function thumbnailUrl(videoId) {
    return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
  }

  async function fetchVideoMetadata(videoId, signal) {
    const target = watchUrl(videoId);
    const endpoints = [
      `https://www.youtube.com/oembed?url=${encodeURIComponent(target)}&format=json`,
      `https://noembed.com/embed?url=${encodeURIComponent(target)}`
    ];

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, { signal });
        if (!res.ok) continue;
        const data = await res.json();
        if (data && (data.title || data.author_name)) {
          return {
            title: String(data.title || "").trim(),
            channel: String(data.author_name || "").trim(),
            thumbnail: String(data.thumbnail_url || thumbnailUrl(videoId))
          };
        }
      } catch (err) {
        if (err?.name === "AbortError") throw err;
      }
    }

    return {
      title: "",
      channel: "",
      thumbnail: thumbnailUrl(videoId)
    };
  }

  // Lazy YouTube IFrame Player API loader
  let ytApiPromise = null;
  function loadIFrameApi() {
    if (globalThis.YT && typeof globalThis.YT.Player === "function") {
      return Promise.resolve(globalThis.YT);
    }
    if (ytApiPromise) return ytApiPromise;

    ytApiPromise = new Promise((resolve, reject) => {
      const prevReady = globalThis.onYouTubeIframeAPIReady;
      globalThis.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === "function") {
          try { prevReady(); } catch {}
        }
        resolve(globalThis.YT);
      };
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error("לא ניתן לטעון את נגן YouTube."));
      };
      document.head.appendChild(script);
    });
    return ytApiPromise;
  }

  globalThis.ytAskYouTube = Object.freeze({
    parseYouTubeInput,
    parseTimestampParam,
    watchUrl,
    shareJumpUrl,
    thumbnailUrl,
    fetchVideoMetadata,
    loadIFrameApi
  });
})();
