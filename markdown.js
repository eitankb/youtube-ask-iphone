(() => {
  "use strict";

  function splitFollowups(rawText, isFinal = false) {
    const text = String(rawText || "");
    const markerMatch = text.match(/(?:\r?\n|^)[ \t]*---[ \t]*FOLLOWUPS[ \t]*---:?[ \t]*(?:\r?\n|$)/i);
    if (markerMatch) {
      const body = text.slice(0, markerMatch.index).trimEnd();
      const tail = text.slice(markerMatch.index + markerMatch[0].length);
      const followups = tail
        .split(/\r?\n/)
        .map(line => line.replace(/^[\s\-*•\d.)]+/, "").replace(/^["״']|["״']$/g, "").trim())
        .filter(line => line.length >= 4 && line.length <= 90)
        .slice(0, 3);
      return { body, followups };
    }

    if (!isFinal) {
      const tailWindow = text.slice(-24);
      const partialMatch = tailWindow.match(/(?:\r?\n)?-{1,3}(?:F(?:O(?:L(?:L(?:O(?:W(?:U(?:P(?:S(?:-{0,3})?)?)?)?)?)?)?)?)?)?$/i);
      if (partialMatch && partialMatch[0].length >= 2) {
        return {
          body: text.slice(0, text.length - partialMatch[0].length).trimEnd(),
          followups: []
        };
      }
    }

    return { body: text, followups: [] };
  }

  function parseSeconds(stamp) {
    const parts = String(stamp || "").split(":").map(Number);
    if (parts.some(n => !Number.isFinite(n))) return null;
    if (parts.length === 2) {
      const [m, s] = parts;
      if (s > 59 || m > 599) return null;
      return m * 60 + s;
    }
    if (parts.length === 3) {
      const [h, m, s] = parts;
      if (m > 59 || s > 59 || h > 48) return null;
      return h * 3600 + m * 60 + s;
    }
    return null;
  }

  function appendWithTimestamps(parent, text, options) {
    const { onTimestamp, maxDuration } = options || {};
    const pattern = /(\[(?:\d{1,2}:)?\d{1,3}:\d{2}\]|\((?:\d{1,2}:)?\d{1,3}:\d{2}\)|(?<![\d\w./:])(?:\d{1,2}:)?\d{1,2}:\d{2}(?![\d\w:/]))/g;
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.append(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const token = match[0];
      const stripped = token.replace(/^[\[(]|[\])]$/g, "");
      const seconds = parseSeconds(stripped);
      const validDuration = !Number.isFinite(maxDuration) || maxDuration <= 0 || seconds <= maxDuration + 2;

      if (seconds !== null && validDuration && typeof onTimestamp === "function") {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stamp";
        btn.dir = "ltr";
        btn.textContent = stripped;
        btn.setAttribute("aria-label", "מעבר לזמן " + stripped);
        btn.title = "מעבר לזמן " + stripped;
        btn.addEventListener("click", () => onTimestamp(seconds, stripped));
        parent.append(btn);
      } else {
        parent.append(document.createTextNode(token));
      }
      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < text.length) {
      parent.append(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function appendInline(parent, text, options) {
    const tokenPattern = /(`[^`\n]+`|\*\*[^*\n]+?\*\*|\*(?!\s)[^*\n]+?(?<!\s)\*)/g;
    let lastIndex = 0;
    let match;

    while ((match = tokenPattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        appendWithTimestamps(parent, text.slice(lastIndex, match.index), options);
      }
      const token = match[0];
      if (token.startsWith("`")) {
        const code = document.createElement("code");
        code.textContent = token.slice(1, -1);
        parent.append(code);
      } else if (token.startsWith("**")) {
        const strong = document.createElement("strong");
        appendWithTimestamps(strong, token.slice(2, -2), options);
        parent.append(strong);
      } else {
        const em = document.createElement("em");
        appendWithTimestamps(em, token.slice(1, -1), options);
        parent.append(em);
      }
      lastIndex = tokenPattern.lastIndex;
    }

    if (lastIndex < text.length) {
      appendWithTimestamps(parent, text.slice(lastIndex), options);
    }
  }

  function render(container, text, options) {
    const frag = document.createDocumentFragment();
    const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
    let i = 0;

    while (i < lines.length) {
      const raw = lines[i];
      const trimmed = raw.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      if (trimmed.startsWith("```")) {
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        const pre = document.createElement("pre");
        pre.className = "md-pre";
        pre.dir = "ltr";
        const code = document.createElement("code");
        code.textContent = codeLines.join("\n");
        pre.append(code);
        frag.append(pre);
        continue;
      }

      const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
      if (headingMatch) {
        const h = document.createElement("h3");
        h.className = "md-h";
        h.dir = "auto";
        appendInline(h, headingMatch[1].trim(), options);
        frag.append(h);
        i++;
        continue;
      }

      if (/^[-*•]\s+/.test(trimmed)) {
        const ul = document.createElement("ul");
        ul.className = "md-list";
        while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
          const li = document.createElement("li");
          li.dir = "auto";
          appendInline(li, lines[i].replace(/^\s*[-*•]\s+/, ""), options);
          ul.append(li);
          i++;
        }
        frag.append(ul);
        continue;
      }

      if (/^\d+[.)]\s+/.test(trimmed)) {
        const ol = document.createElement("ol");
        ol.className = "md-list md-ol";
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          const li = document.createElement("li");
          li.dir = "auto";
          appendInline(li, lines[i].replace(/^\s*\d+[.)]\s+/, ""), options);
          ol.append(li);
          i++;
        }
        frag.append(ol);
        continue;
      }

      if (/^[-_*]{3,}$/.test(trimmed)) {
        const hr = document.createElement("hr");
        hr.className = "md-hr";
        frag.append(hr);
        i++;
        continue;
      }

      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(?:```|#{1,4}\s+|[-*•]\s+|\d+[.)]\s+|[-_*]{3,}$)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i]);
        i++;
      }
      const p = document.createElement("p");
      p.className = "md-p";
      p.dir = "auto";
      paraLines.forEach((line, idx) => {
        if (idx > 0) p.append(document.createElement("br"));
        appendInline(p, line, options);
      });
      frag.append(p);
    }

    container.replaceChildren(frag);
  }

  globalThis.ytAskMarkdown = Object.freeze({ splitFollowups, parseSeconds, render });
})();
