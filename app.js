(() => {
  "use strict";

  const yt = globalThis.ytAskYouTube;
  const gemini = globalThis.ytAskGemini;
  const markdown = globalThis.ytAskMarkdown;

  const CONFIG_KEY = "ytAskIphoneConfig_v1";
  const HISTORY_KEY = "ytAskIphoneHistory_v1";
  const MAX_HISTORY_ITEMS = 15;

  const ICONS = {
    sparkle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11.5 2.5c.35 4.95 3.05 7.65 8 8-4.95.35-7.65 3.05-8 8-.35-4.95-3.05-7.65-8-8 4.95-.35 7.65-3.05 8-8zm6.75 13c.16 1.85 1.15 2.84 3 3-1.85.16-2.84 1.15-3 3-.16-1.85-1.15-2.84-3-3 1.85-.16 2.84-1.15 3-3z"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4l-7 7 1.41 1.41L11 7.83V20h2V7.83l4.59 4.58L19 11z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16 1H4a2 2 0 00-2 2v14h2V3h12V1zm3 4H8a2 2 0 00-2 2v14a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2zm0 16H8V7h11v14z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
    retry: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5V1L7 6l5 5V7a5 5 0 11-4.58 7H5.35A7 7 0 1012 5z"/></svg>',
    summary: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 6h16v2H4zm0 5h16v2H4zm0 5h10v2H4z"/></svg>',
    points: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 6h2v2H4zm4 0h12v2H8zm-4 5h2v2H4zm4 0h12v2H8zm-4 5h2v2H4zm4 0h12v2H8z"/></svg>',
    current: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm0 18a8 8 0 118-8 8 8 0 01-8 8zm.5-13H11v6l5.2 3.1.8-1.2-4.5-2.7z"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11 18h2v-2h-2v2zm1-16a10 10 0 1010 10A10 10 0 0012 2zm0 18a8 8 0 118-8 8 8 0 01-8 8zm0-14a4 4 0 00-4 4h2a2 2 0 114 0c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5a4 4 0 00-4-4z"/></svg>',
    related: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z"/></svg>'
  };

  const DEFAULT_CONFIG = {
    apiKey: "",
    model: "",
    models: [],
    manualModel: false,
    autoSummarizeOnOpen: true,
    timestampMode: "embed", // "embed" | "youtube"
    theme: "auto" // "auto" | "dark" | "light"
  };

  // DOM References
  const $ = id => document.getElementById(id);
  const appEl = $("app");
  const brandBtn = $("brandBtn");
  const enginePill = $("enginePill");
  const engineLabel = $("engineLabel");
  const homeBtn = $("homeBtn");
  const resetBtn = $("resetBtn");
  const settingsBtn = $("settingsBtn");

  const videoStrip = $("videoStrip");
  const videoThumb = $("videoThumb");
  const videoTitle = $("videoTitle");
  const videoChannel = $("videoChannel");
  const togglePlayerBtn = $("togglePlayerBtn");
  const togglePlayerLabel = $("togglePlayerLabel");
  const openYoutubeBtn = $("openYoutubeBtn");
  const playerWrap = $("playerWrap");
  const ytPlayerMount = $("ytPlayerMount");

  const mainScroll = $("mainScroll");
  const homeView = $("homeView");
  const homeSetupCard = $("homeSetupCard");
  const quickKeyInput = $("quickKeyInput");
  const quickPasteKeyBtn = $("quickPasteKeyBtn");
  const quickSaveKeyBtn = $("quickSaveKeyBtn");
  const quickKeyMsg = $("quickKeyMsg");
  const urlForm = $("urlForm");
  const urlInput = $("urlInput");
  const pasteUrlBtn = $("pasteUrlBtn");
  const urlError = $("urlError");
  const copyBaseUrlBtn = $("copyBaseUrlBtn");
  const historyCard = $("historyCard");
  const historyList = $("historyList");
  const clearHistoryBtn = $("clearHistoryBtn");

  const chatView = $("chatView");
  const chatSetupCard = $("chatSetupCard");
  const chatKeyInput = $("chatKeyInput");
  const chatPasteKeyBtn = $("chatPasteKeyBtn");
  const chatSaveKeyBtn = $("chatSaveKeyBtn");
  const chatKeyMsg = $("chatKeyMsg");
  const welcomeBox = $("welcomeBox");
  const presetChoices = $("presetChoices");
  const chatLog = $("chatLog");
  const statusBar = $("statusBar");

  const settingsView = $("settingsView");
  const apiStatusPill = $("apiStatusPill");
  const settingsKeyInput = $("settingsKeyInput");
  const settingsPasteKeyBtn = $("settingsPasteKeyBtn");
  const settingsSaveKeyBtn = $("settingsSaveKeyBtn");
  const settingsClearKeyBtn = $("settingsClearKeyBtn");
  const modelRow = $("modelRow");
  const modelSelect = $("modelSelect");
  const refreshModelsBtn = $("refreshModelsBtn");
  const settingsKeyMsg = $("settingsKeyMsg");
  const autoSummarizeCheck = $("autoSummarizeCheck");
  const tsModeBtns = [...document.querySelectorAll("[data-ts-mode]")];
  const themeBtns = [...document.querySelectorAll("[data-theme]")];
  const settingsCopyUrlBtn = $("settingsCopyUrlBtn");
  const settingsClearHistoryBtn = $("settingsClearHistoryBtn");
  const closeSettingsBtn = $("closeSettingsBtn");

  const composerBar = $("composerBar");
  const chatForm = $("chatForm");
  const chatInput = $("chatInput");
  const sendBtn = $("sendBtn");
  const toastEl = $("toast");

  // State
  let config = loadConfig();
  let historyItems = loadHistory();
  let activeVideo = null; // { videoId, title, channel, thumbnail, startTime, duration }
  let chatHistory = []; // [{ role: "user"|"model", text, model?, followups? }]
  let lastQuestion = null;
  let settingsOpen = false;
  let runningController = null;
  let metaController = null;
  let pendingAutoSummarize = false;
  let playerExpanded = false;
  let ytPlayer = null;
  let ytPlayerReady = false;
  let ytPlayerVideoId = null;
  let pendingSeekSeconds = null;
  let toastTimer = null;

  // ===== Storage =====
  function loadConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}");
      return {
        ...DEFAULT_CONFIG,
        ...(raw && typeof raw === "object" ? raw : {}),
        models: Array.isArray(raw?.models) ? raw.models : []
      };
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  }

  function saveConfig() {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    } catch {}
  }

  function loadHistory() {
    try {
      const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(raw) ? raw.slice(0, MAX_HISTORY_ITEMS) : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(historyItems.slice(0, MAX_HISTORY_ITEMS)));
    } catch {}
  }

  function persistCurrentChat() {
    if (!activeVideo?.videoId || !chatHistory.length) return;
    const entry = {
      videoId: activeVideo.videoId,
      title: activeVideo.title || `סרטון (${activeVideo.videoId})`,
      channel: activeVideo.channel || "",
      thumbnail: activeVideo.thumbnail || yt.thumbnailUrl(activeVideo.videoId),
      updatedAt: Date.now(),
      turns: chatHistory.slice(-20)
    };
    historyItems = [entry, ...historyItems.filter(h => h.videoId !== activeVideo.videoId)].slice(0, MAX_HISTORY_ITEMS);
    saveHistory();
    renderHistoryList();
  }

  // ===== Toast & Form Helpers =====
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function setMsg(el, text, kind = "") {
    el.hidden = !text;
    el.textContent = text || "";
    el.setAttribute("data-error", kind === "error" ? "true" : "false");
    el.setAttribute("data-ok", kind === "ok" ? "true" : "false");
  }

  function showStatus(text, { error = false, loading = false } = {}) {
    statusBar.hidden = !text;
    statusBar.textContent = text || "";
    statusBar.setAttribute("data-error", error ? "true" : "false");
    statusBar.setAttribute("data-loading", loading ? "true" : "false");
  }

  function isNearBottom() {
    return mainScroll.scrollHeight - mainScroll.scrollTop - mainScroll.clientHeight < 120;
  }

  function scrollToBottom(force = false) {
    if (force || isNearBottom()) {
      requestAnimationFrame(() => {
        mainScroll.scrollTop = mainScroll.scrollHeight;
      });
    }
  }

  async function pasteInto(inputEl) {
    try {
      if (!navigator.clipboard?.readText) throw new Error("unavailable");
      const text = await navigator.clipboard.readText();
      if (!text) {
        showToast("הלוח ריק");
        return;
      }
      inputEl.value = text.trim();
      inputEl.focus();
    } catch {
      inputEl.focus();
      showToast("לחץ לחיצה ארוכה בשדה ובחר ״הדבק״");
    }
  }

  // ===== Theme & UI Sync =====
  function applyTheme() {
    const theme = config.theme || "auto";
    if (theme === "auto") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
    for (const btn of themeBtns) {
      btn.setAttribute("aria-pressed", btn.dataset.theme === theme ? "true" : "false");
    }
  }

  function syncSettingsUI() {
    const hasKey = !!config.apiKey;
    enginePill.setAttribute("data-active", hasKey ? "true" : "false");
    engineLabel.textContent = hasKey
      ? "Gemini API" + (config.model ? " · " + gemini.shortModelName(config.model) : "")
      : "נדרש API Key";

    apiStatusPill.textContent = hasKey ? `מחובר (${gemini.maskKey(config.apiKey)})` : "לא מוגדר";
    apiStatusPill.setAttribute("data-ok", hasKey ? "true" : "false");
    settingsClearKeyBtn.hidden = !hasKey;
    homeSetupCard.hidden = hasKey;
    chatSetupCard.hidden = hasKey || !activeVideo;

    autoSummarizeCheck.checked = config.autoSummarizeOnOpen !== false;
    for (const btn of tsModeBtns) {
      btn.setAttribute("aria-pressed", btn.dataset.tsMode === (config.timestampMode || "embed") ? "true" : "false");
    }

    if (hasKey && config.models.length) {
      modelRow.hidden = false;
      const cur = config.model || config.models[0]?.id || "";
      modelSelect.replaceChildren();
      for (const m of config.models) {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = m.label || m.id;
        if (m.id === cur) opt.selected = true;
        modelSelect.append(opt);
      }
    } else {
      modelRow.hidden = true;
    }

    applyTheme();
    refreshComposerState();
  }

  function syncViews() {
    const hasVideo = !!activeVideo;
    settingsBtn.setAttribute("aria-pressed", settingsOpen ? "true" : "false");

    if (settingsOpen) {
      homeView.hidden = true;
      chatView.hidden = true;
      settingsView.hidden = false;
      videoStrip.hidden = true;
      composerBar.hidden = true;
      homeBtn.hidden = !hasVideo;
      resetBtn.hidden = true;
      return;
    }

    settingsView.hidden = true;
    homeView.hidden = hasVideo;
    chatView.hidden = !hasVideo;
    videoStrip.hidden = !hasVideo;
    composerBar.hidden = !hasVideo;
    homeBtn.hidden = !hasVideo;
    resetBtn.hidden = !hasVideo || chatHistory.length === 0;
  }

  function refreshComposerState() {
    const isRunning = !!runningController;
    if (isRunning) {
      sendBtn.disabled = false;
      sendBtn.innerHTML = ICONS.stop;
      sendBtn.setAttribute("data-stop", "true");
      sendBtn.setAttribute("aria-label", "עצירת תשובה");
    } else {
      sendBtn.innerHTML = ICONS.send;
      sendBtn.setAttribute("data-stop", "false");
      sendBtn.setAttribute("aria-label", "שליחת שאלה");
      sendBtn.disabled = !config.apiKey || !activeVideo || !chatInput.value.trim();
    }
  }

  function autoResizeInput() {
    chatInput.style.height = "auto";
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + "px";
  }

  // ===== YouTube Player & Timestamps =====
  function getCurrentPlayhead() {
    if (ytPlayer && ytPlayerReady && typeof ytPlayer.getCurrentTime === "function") {
      try {
        const t = Number(ytPlayer.getCurrentTime());
        if (Number.isFinite(t) && t >= 0) return Math.floor(t);
      } catch {}
    }
    if (Number.isFinite(activeVideo?.startTime) && activeVideo.startTime > 0) {
      return Math.floor(activeVideo.startTime);
    }
    return 0;
  }

  function getKnownDuration() {
    if (ytPlayer && ytPlayerReady && typeof ytPlayer.getDuration === "function") {
      try {
        const d = Number(ytPlayer.getDuration());
        if (Number.isFinite(d) && d > 0) return d;
      } catch {}
    }
    return activeVideo?.duration || 0;
  }

  function updateYoutubeJumpLink() {
    if (!activeVideo) return;
    const sec = getCurrentPlayhead();
    openYoutubeBtn.href = yt.shareJumpUrl(activeVideo.videoId, sec > 0 ? sec : null);
  }

  function destroyPlayer() {
    if (ytPlayer && typeof ytPlayer.destroy === "function") {
      try { ytPlayer.destroy(); } catch {}
    }
    ytPlayer = null;
    ytPlayerReady = false;
    ytPlayerVideoId = null;
    pendingSeekSeconds = null;
    ytPlayerMount.replaceChildren();
  }

  async function ensurePlayer(startSeconds = null) {
    if (!activeVideo?.videoId) return;
    const vid = activeVideo.videoId;

    if (ytPlayer && ytPlayerReady && ytPlayerVideoId === vid) {
      if (Number.isFinite(startSeconds) && startSeconds >= 0) {
        try {
          ytPlayer.seekTo(startSeconds, true);
          ytPlayer.playVideo();
        } catch {}
      }
      return;
    }

    destroyPlayer();
    pendingSeekSeconds = Number.isFinite(startSeconds) ? startSeconds : (activeVideo.startTime || 0);

    try {
      const YT = await yt.loadIFrameApi();
      if (!activeVideo || activeVideo.videoId !== vid) return;
      const host = document.createElement("div");
      ytPlayerMount.replaceChildren(host);
      ytPlayerVideoId = vid;
      ytPlayer = new YT.Player(host, {
        videoId: vid,
        playerVars: {
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          start: Math.max(0, Math.floor(pendingSeekSeconds || 0))
        },
        events: {
          onReady: event => {
            ytPlayerReady = true;
            try {
              const dur = Number(event.target.getDuration());
              if (Number.isFinite(dur) && dur > 0 && activeVideo?.videoId === vid) {
                activeVideo.duration = dur;
              }
              if (Number.isFinite(pendingSeekSeconds) && pendingSeekSeconds > 0) {
                event.target.seekTo(pendingSeekSeconds, true);
                event.target.playVideo();
              }
            } catch {}
            renderPresets();
          }
        }
      });
    } catch {
      // Fallback to plain iframe if YT IFrame API script is blocked
      const iframe = document.createElement("iframe");
      const start = Math.max(0, Math.floor(pendingSeekSeconds || 0));
      iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(vid)}?playsinline=1&rel=0&autoplay=1${start ? `&start=${start}` : ""}`;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      ytPlayerMount.replaceChildren(iframe);
    }
  }

  function setPlayerExpanded(expanded, seekToSeconds = null) {
    playerExpanded = !!expanded;
    playerWrap.hidden = !playerExpanded;
    togglePlayerBtn.setAttribute("aria-expanded", playerExpanded ? "true" : "false");
    togglePlayerLabel.textContent = playerExpanded ? "הסתר" : "נגן";
    if (playerExpanded) {
      ensurePlayer(seekToSeconds);
    }
  }

  function handleTimestampClick(seconds) {
    if (!activeVideo?.videoId) return;
    if (config.timestampMode === "youtube") {
      window.open(yt.shareJumpUrl(activeVideo.videoId, seconds), "_blank", "noopener");
      return;
    }
    setPlayerExpanded(true, seconds);
    openYoutubeBtn.href = yt.shareJumpUrl(activeVideo.videoId, seconds);
  }

  // ===== Presets & History UI =====
  function renderPresets() {
    presetChoices.replaceChildren();
    const playhead = getCurrentPlayhead();
    const items = [
      { id: "summary", icon: ICONS.summary, label: "סכם את הסרטון" },
      { id: "points", icon: ICONS.points, label: "נקודות ותובנות מרכזיות" },
      {
        id: "current",
        icon: ICONS.current,
        label: playhead > 0 ? `הסבר מה קורה ברגע [${gemini.clock(playhead)}]` : "הסבר את הקטע הנוכחי"
      },
      { id: "quiz", icon: ICONS.quiz, label: "בחן אותי על הסרטון (חידון קצר)" },
      { id: "related", icon: ICONS.related, label: "נושאי המשך מומלצים" }
    ];

    for (const item of items) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.innerHTML = `${item.icon}<span></span>`;
      btn.querySelector("span").textContent = item.label;
      btn.addEventListener("click", () => submitQuestion(item.label, item.id));
      presetChoices.append(btn);
    }
  }

  function formatRelativeTime(ts) {
    const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
    if (diffMin < 1) return "עכשיו";
    if (diffMin < 60) return `לפני ${diffMin} דק׳`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `לפני ${diffHours} שע׳`;
    const diffDays = Math.floor(diffHours / 24);
    return diffDays === 1 ? "אתמול" : `לפני ${diffDays} ימים`;
  }

  function renderHistoryList() {
    if (!historyItems.length) {
      historyCard.hidden = true;
      historyList.replaceChildren();
      return;
    }
    historyCard.hidden = false;
    const frag = document.createDocumentFragment();
    for (const item of historyItems) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-item";

      const img = document.createElement("img");
      img.className = "history-thumb";
      img.src = item.thumbnail || yt.thumbnailUrl(item.videoId);
      img.alt = "";
      img.loading = "lazy";

      const info = document.createElement("div");
      info.className = "history-info";

      const title = document.createElement("span");
      title.className = "history-title";
      title.textContent = item.title || item.videoId;

      const sub = document.createElement("span");
      sub.className = "history-sub";
      const msgCount = Math.ceil((item.turns?.length || 0) / 2);
      const parts = [];
      if (item.channel) parts.push(item.channel);
      if (msgCount > 0) parts.push(`${msgCount} תשובות`);
      parts.push(formatRelativeTime(item.updatedAt));
      sub.textContent = parts.join(" · ");

      info.append(title, sub);
      btn.append(img, info);
      btn.addEventListener("click", () => {
        openVideo({ videoId: item.videoId, startTime: null }, { restoreSaved: true, autoSummarize: false });
      });
      frag.append(btn);
    }
    historyList.replaceChildren(frag);
  }

  // ===== Chat Message Rendering =====
  function appendUserBubble(text) {
    const div = document.createElement("div");
    div.className = "msg-user";
    div.dir = "auto";
    div.textContent = text;
    chatLog.append(div);
    scrollToBottom(true);
    return div;
  }

  function createModelMessageView(modelLabel = "Gemini") {
    const wrap = document.createElement("article");
    wrap.className = "msg-model";

    const head = document.createElement("div");
    head.className = "msg-head";
    head.innerHTML = `<span class="spark-mini" aria-hidden="true">${ICONS.sparkle}</span><span class="sender-label"></span>`;
    const senderEl = head.querySelector(".sender-label");
    senderEl.textContent = modelLabel;

    const body = document.createElement("div");
    body.className = "msg-body streaming";

    const actions = document.createElement("div");
    actions.className = "msg-actions";
    actions.hidden = true;

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "msg-action-btn";
    copyBtn.innerHTML = `${ICONS.copy}<span>העתק</span>`;

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "msg-action-btn";
    retryBtn.innerHTML = `${ICONS.retry}<span>נסה שוב</span>`;

    actions.append(copyBtn, retryBtn);

    const followupsEl = document.createElement("div");
    followupsEl.className = "followups";
    followupsEl.hidden = true;

    wrap.append(head, body, actions, followupsEl);
    chatLog.append(wrap);

    let rawText = "";
    let finalCleanBody = "";

    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(finalCleanBody || rawText);
        copyBtn.innerHTML = `${ICONS.check}<span>הועתק</span>`;
        setTimeout(() => {
          copyBtn.innerHTML = `${ICONS.copy}<span>העתק</span>`;
        }, 1600);
      } catch {
        showToast("לא ניתן להעתיק אוטומטית");
      }
    });

    retryBtn.addEventListener("click", () => {
      if (runningController || !lastQuestion) return;
      // Remove last model turn if it's the latest one
      if (chatHistory.length && chatHistory[chatHistory.length - 1].role === "model") {
        chatHistory.pop();
        if (chatHistory.length && chatHistory[chatHistory.length - 1].role === "user") {
          chatHistory.pop();
        }
      }
      wrap.remove();
      runQuestion(lastQuestion, false);
    });

    function renderText(isFinal) {
      const { body: cleanBody, followups } = markdown.splitFollowups(rawText, isFinal);
      finalCleanBody = cleanBody;
      markdown.render(body, cleanBody, {
        onTimestamp: handleTimestampClick,
        maxDuration: getKnownDuration()
      });

      if (isFinal) {
        body.classList.remove("streaming");
        actions.hidden = !cleanBody;
        if (followups.length) {
          followupsEl.replaceChildren();
          for (const q of followups) {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "followup-chip";
            chip.textContent = q;
            chip.addEventListener("click", () => submitQuestion(q, ""));
            followupsEl.append(chip);
          }
          followupsEl.hidden = false;
        }
      }
      scrollToBottom(false);
      return { cleanBody, followups };
    }

    return {
      el: wrap,
      setSender(label) {
        senderEl.textContent = label;
      },
      appendChunk(chunk) {
        rawText += chunk;
        renderText(false);
      },
      finish(fullText = null, precomputedFollowups = null) {
        if (typeof fullText === "string") rawText = fullText;
        const result = renderText(true);
        if (Array.isArray(precomputedFollowups) && precomputedFollowups.length && followupsEl.hidden) {
          followupsEl.replaceChildren();
          for (const q of precomputedFollowups) {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "followup-chip";
            chip.textContent = q;
            chip.addEventListener("click", () => submitQuestion(q, ""));
            followupsEl.append(chip);
          }
          followupsEl.hidden = false;
        }
        return result;
      },
      remove() {
        wrap.remove();
      }
    };
  }

  function clearOldFollowups() {
    for (const el of chatLog.querySelectorAll(".followups")) {
      el.hidden = true;
    }
  }

  // ===== Chat Execution =====
  async function runQuestion(questionObj, addUserBubble = true) {
    if (!activeVideo?.videoId) return;
    if (!config.apiKey) {
      chatSetupCard.hidden = false;
      pendingAutoSummarize = true;
      showStatus("הדבק מפתח Gemini API למעלה כדי לקבל תשובה.", { error: false });
      return;
    }
    if (runningController) {
      runningController.abort();
      runningController = null;
    }

    const vid = activeVideo.videoId;
    lastQuestion = questionObj;
    welcomeBox.hidden = true;
    clearOldFollowups();
    if (addUserBubble) appendUserBubble(questionObj.text);

    const controller = new AbortController();
    runningController = controller;
    refreshComposerState();
    showStatus("מתחבר ל־Gemini…", { loading: true });

    const answerView = createModelMessageView(
      config.model ? `Gemini · ${gemini.shortModelName(config.model)}` : "Gemini"
    );
    scrollToBottom(true);

    try {
      const result = await gemini.askVideoStream({
        config,
        payload: {
          videoId: vid,
          title: activeVideo.title,
          channel: activeVideo.channel,
          duration: getKnownDuration(),
          playhead: getCurrentPlayhead(),
          question: questionObj.text,
          preset: questionObj.preset || "",
          history: chatHistory
        },
        onStatus: text => {
          if (runningController === controller && activeVideo?.videoId === vid) {
            showStatus(text, { loading: true });
          }
        },
        onChunk: chunk => {
          if (runningController === controller && activeVideo?.videoId === vid) {
            showStatus("");
            answerView.appendChunk(chunk);
          }
        },
        onModelUpdate: patch => {
          if (patch.models) config.models = patch.models;
          if (patch.model) config.model = patch.model;
          saveConfig();
          syncSettingsUI();
        },
        signal: controller.signal
      });

      if (controller.signal.aborted || result?.aborted || activeVideo?.videoId !== vid) {
        answerView.remove();
        return;
      }

      if (result.model) {
        answerView.setSender(`Gemini · ${gemini.shortModelName(result.model)}`);
      }
      const { cleanBody, followups } = answerView.finish();
      chatHistory.push(
        { role: "user", text: questionObj.text },
        { role: "model", text: cleanBody, model: result.model || config.model, followups }
      );
      persistCurrentChat();
      showStatus("");
      syncViews();
    } catch (err) {
      if (controller.signal.aborted || err?.name === "AbortError") {
        answerView.remove();
        showStatus("הבקשה נעצרה.");
      } else {
        answerView.remove();
        showStatus(err?.message || "אירעה שגיאה בחיבור ל־Gemini.", { error: true });
        scrollToBottom(true);
      }
    } finally {
      if (runningController === controller) {
        runningController = null;
        refreshComposerState();
      }
    }
  }

  function submitQuestion(text, preset = "") {
    const clean = String(text || "").trim();
    if (!clean || !activeVideo || runningController) return;
    chatInput.value = "";
    autoResizeInput();
    runQuestion({ text: clean, preset }, true);
  }

  // ===== Video Navigation =====
  async function openVideo(parsed, { restoreSaved = false, autoSummarize = false, updateUrl = true } = {}) {
    if (!parsed?.videoId) return;
    if (runningController) {
      runningController.abort();
      runningController = null;
    }
    if (metaController) {
      metaController.abort();
      metaController = null;
    }
    destroyPlayer();
    setPlayerExpanded(false);

    settingsOpen = false;
    activeVideo = {
      videoId: parsed.videoId,
      title: "",
      channel: "",
      thumbnail: yt.thumbnailUrl(parsed.videoId),
      startTime: Number.isFinite(parsed.startTime) ? parsed.startTime : null,
      duration: 0
    };
    chatHistory = [];
    lastQuestion = null;
    pendingAutoSummarize = false;
    chatLog.replaceChildren();
    showStatus("");

    if (updateUrl) {
      const nextUrl = new URL(location.href);
      nextUrl.searchParams.delete("u");
      nextUrl.searchParams.delete("url");
      nextUrl.searchParams.delete("text");
      nextUrl.searchParams.delete("auto");
      nextUrl.searchParams.set("v", parsed.videoId);
      if (Number.isFinite(parsed.startTime) && parsed.startTime > 0) {
        nextUrl.searchParams.set("t", String(Math.floor(parsed.startTime)));
      } else {
        nextUrl.searchParams.delete("t");
      }
      history.replaceState(null, "", nextUrl.toString());
    }

    videoThumb.src = activeVideo.thumbnail;
    videoTitle.textContent = "טוען פרטי סרטון…";
    videoChannel.textContent = "";
    updateYoutubeJumpLink();
    renderPresets();
    syncSettingsUI();
    syncViews();

    // Restore saved chat if requested
    const saved = restoreSaved ? historyItems.find(h => h.videoId === parsed.videoId) : null;
    if (saved && Array.isArray(saved.turns) && saved.turns.length) {
      activeVideo.title = saved.title || "";
      activeVideo.channel = saved.channel || "";
      videoTitle.textContent = activeVideo.title || `סרטון (${parsed.videoId})`;
      videoChannel.textContent = activeVideo.channel;
      chatHistory = saved.turns.map(t => ({ ...t }));
      welcomeBox.hidden = true;
      for (let i = 0; i < chatHistory.length; i++) {
        const turn = chatHistory[i];
        if (turn.role === "user") {
          appendUserBubble(turn.text);
        } else {
          const isLast = i === chatHistory.length - 1;
          const view = createModelMessageView(
            turn.model ? `Gemini · ${gemini.shortModelName(turn.model)}` : "Gemini"
          );
          view.finish(turn.text, isLast ? turn.followups : null);
        }
      }
      syncViews();
    } else {
      welcomeBox.hidden = false;
    }

    // Fetch live title & channel from YouTube oEmbed
    metaController = new AbortController();
    const metaSignal = metaController.signal;
    const metaPromise = yt.fetchVideoMetadata(parsed.videoId, metaSignal).then(meta => {
      if (!activeVideo || activeVideo.videoId !== parsed.videoId) return;
      if (meta.title) activeVideo.title = meta.title;
      if (meta.channel) activeVideo.channel = meta.channel;
      if (meta.thumbnail) activeVideo.thumbnail = meta.thumbnail;
      videoTitle.textContent = activeVideo.title || `סרטון YouTube (${parsed.videoId})`;
      videoChannel.textContent = activeVideo.channel || "";
      videoThumb.src = activeVideo.thumbnail;
    }).catch(() => {
      if (activeVideo?.videoId === parsed.videoId && !activeVideo.title) {
        videoTitle.textContent = `סרטון YouTube (${parsed.videoId})`;
      }
    });

    if (autoSummarize && !chatHistory.length && config.autoSummarizeOnOpen !== false) {
      if (config.apiKey) {
        // Wait briefly (up to 650ms) for oEmbed title so Gemini gets the title immediately without slowing down start
        await Promise.race([metaPromise, new Promise(r => setTimeout(r, 650))]);
        if (activeVideo?.videoId === parsed.videoId && !chatHistory.length) {
          submitQuestion("סכם את הסרטון", "summary");
        }
      } else {
        pendingAutoSummarize = true;
        chatSetupCard.hidden = false;
      }
    }
  }

  function goHome() {
    if (runningController) {
      runningController.abort();
      runningController = null;
    }
    if (metaController) {
      metaController.abort();
      metaController = null;
    }
    destroyPlayer();
    setPlayerExpanded(false);
    activeVideo = null;
    chatHistory = [];
    lastQuestion = null;
    pendingAutoSummarize = false;
    settingsOpen = false;
    chatLog.replaceChildren();
    showStatus("");

    const cleanUrl = new URL(location.href);
    cleanUrl.search = "";
    history.replaceState(null, "", cleanUrl.toString());

    renderHistoryList();
    syncSettingsUI();
    syncViews();
  }

  function resetCurrentChat() {
    if (!activeVideo) return;
    if (runningController) {
      runningController.abort();
      runningController = null;
    }
    chatHistory = [];
    lastQuestion = null;
    chatLog.replaceChildren();
    welcomeBox.hidden = false;
    showStatus("");
    renderPresets();
    syncViews();
    refreshComposerState();
  }

  // ===== API Key Save Flow =====
  async function saveApiKeyFlow(rawKey, msgEl, buttonEl, triggerPendingSummary = false) {
    const cleaned = gemini.sanitizeKey(rawKey);
    if (!cleaned) {
      setMsg(msgEl, "הדבק מפתח Gemini API לפני השמירה.", "error");
      return;
    }
    const prevLabel = buttonEl.textContent;
    buttonEl.disabled = true;
    buttonEl.textContent = "מאמת מפתח…";
    setMsg(msgEl, "בודק חיבור ומאתר מודלי Gemini זמינים…");

    try {
      const models = await gemini.fetchAvailableModels(cleaned);
      config.apiKey = cleaned;
      config.models = models;
      config.model = config.model && models.some(m => m.id === config.model)
        ? config.model
        : models[0].id;
      config.manualModel = false;
      saveConfig();
      syncSettingsUI();
      setMsg(msgEl, `המפתח נשמר! מודל פעיל: ${config.model}`, "ok");
      showToast("מפתח Gemini API נשמר בהצלחה");

      if (triggerPendingSummary && activeVideo && !chatHistory.length) {
        pendingAutoSummarize = false;
        submitQuestion("סכם את הסרטון", "summary");
      }
    } catch (err) {
      setMsg(msgEl, err?.message || "אימות המפתח נכשל.", "error");
    } finally {
      buttonEl.disabled = false;
      buttonEl.textContent = prevLabel;
    }
  }

  // ===== Event Listeners =====
  brandBtn.addEventListener("click", () => {
    if (settingsOpen) {
      settingsOpen = false;
      syncViews();
    } else if (activeVideo) {
      goHome();
    }
  });

  homeBtn.addEventListener("click", goHome);
  resetBtn.addEventListener("click", resetCurrentChat);

  settingsBtn.addEventListener("click", () => {
    settingsOpen = !settingsOpen;
    setMsg(settingsKeyMsg, "");
    settingsKeyInput.value = "";
    syncSettingsUI();
    syncViews();
  });

  closeSettingsBtn.addEventListener("click", () => {
    settingsOpen = false;
    syncViews();
  });

  togglePlayerBtn.addEventListener("click", () => {
    setPlayerExpanded(!playerExpanded);
  });

  openYoutubeBtn.addEventListener("click", () => {
    updateYoutubeJumpLink();
  });

  // Home URL form
  pasteUrlBtn.addEventListener("click", () => pasteInto(urlInput));
  urlForm.addEventListener("submit", event => {
    event.preventDefault();
    const parsed = yt.parseYouTubeInput(urlInput.value);
    if (!parsed) {
      setMsg(urlError, "לא זוהה קישור YouTube תקין. הדבק קישור מ־youtube.com או youtu.be.", "error");
      return;
    }
    setMsg(urlError, "");
    urlInput.value = "";
    openVideo(parsed, { restoreSaved: false, autoSummarize: config.autoSummarizeOnOpen !== false });
  });

  // Quick setup key (Home)
  quickPasteKeyBtn.addEventListener("click", () => pasteInto(quickKeyInput));
  quickSaveKeyBtn.addEventListener("click", () => {
    saveApiKeyFlow(quickKeyInput.value, quickKeyMsg, quickSaveKeyBtn, false).then(() => {
      if (config.apiKey) quickKeyInput.value = "";
    });
  });

  // Inline setup key (Chat)
  chatPasteKeyBtn.addEventListener("click", () => pasteInto(chatKeyInput));
  chatSaveKeyBtn.addEventListener("click", () => {
    saveApiKeyFlow(chatKeyInput.value, chatKeyMsg, chatSaveKeyBtn, true).then(() => {
      if (config.apiKey) chatKeyInput.value = "";
    });
  });

  // Settings key & controls
  settingsPasteKeyBtn.addEventListener("click", () => pasteInto(settingsKeyInput));
  settingsSaveKeyBtn.addEventListener("click", () => {
    saveApiKeyFlow(settingsKeyInput.value, settingsKeyMsg, settingsSaveKeyBtn, false).then(() => {
      if (config.apiKey) settingsKeyInput.value = "";
    });
  });

  settingsClearKeyBtn.addEventListener("click", () => {
    config.apiKey = "";
    config.model = "";
    config.models = [];
    config.manualModel = false;
    saveConfig();
    syncSettingsUI();
    setMsg(settingsKeyMsg, "המפתח הוסר מהמכשיר.");
    showToast("מפתח ה־API הוסר");
  });

  modelSelect.addEventListener("change", () => {
    config.model = modelSelect.value;
    config.manualModel = true;
    saveConfig();
    syncSettingsUI();
    showToast(`נבחר מודל: ${gemini.shortModelName(config.model)}`);
  });

  refreshModelsBtn.addEventListener("click", async () => {
    if (!config.apiKey) return;
    refreshModelsBtn.disabled = true;
    setMsg(settingsKeyMsg, "מרענן רשימת מודלים…");
    try {
      const models = await gemini.fetchAvailableModels(config.apiKey);
      config.models = models;
      if (!models.some(m => m.id === config.model)) config.model = models[0].id;
      saveConfig();
      syncSettingsUI();
      setMsg(settingsKeyMsg, `נמצאו ${models.length} מודלים זמינים.`, "ok");
    } catch (err) {
      setMsg(settingsKeyMsg, err?.message || "רענון המודלים נכשל.", "error");
    } finally {
      refreshModelsBtn.disabled = false;
    }
  });

  autoSummarizeCheck.addEventListener("change", () => {
    config.autoSummarizeOnOpen = autoSummarizeCheck.checked;
    saveConfig();
  });

  for (const btn of tsModeBtns) {
    btn.addEventListener("click", () => {
      config.timestampMode = btn.dataset.tsMode;
      saveConfig();
      syncSettingsUI();
    });
  }

  for (const btn of themeBtns) {
    btn.addEventListener("click", () => {
      config.theme = btn.dataset.theme;
      saveConfig();
      syncSettingsUI();
    });
  }

  async function copyAppBaseUrl() {
    const base = location.origin + location.pathname;
    try {
      await navigator.clipboard.writeText(base);
      showToast("הכתובת הועתקה ללוח");
    } catch {
      showToast(base);
    }
  }

  copyBaseUrlBtn.addEventListener("click", copyAppBaseUrl);
  settingsCopyUrlBtn.addEventListener("click", copyAppBaseUrl);

  function clearAllHistory() {
    historyItems = [];
    saveHistory();
    renderHistoryList();
    showToast("היסטוריית הסרטונים נמחקה");
  }

  clearHistoryBtn.addEventListener("click", clearAllHistory);
  settingsClearHistoryBtn.addEventListener("click", clearAllHistory);

  // Composer events
  chatInput.addEventListener("input", () => {
    autoResizeInput();
    refreshComposerState();
  });

  chatInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!runningController && chatInput.value.trim()) {
        submitQuestion(chatInput.value, "");
      }
    }
  });

  chatForm.addEventListener("submit", event => {
    event.preventDefault();
    if (runningController) {
      runningController.abort();
      runningController = null;
      refreshComposerState();
      return;
    }
    if (chatInput.value.trim()) {
      submitQuestion(chatInput.value, "");
    }
  });

  // iOS Virtual Keyboard / VisualViewport handling
  if (window.visualViewport) {
    const syncViewport = () => {
      const vv = window.visualViewport;
      appEl.style.height = `${Math.round(vv.height)}px`;
      const keyboardOpen = window.innerHeight - vv.height > 120;
      document.body.classList.toggle("keyboard-open", keyboardOpen);
      if (keyboardOpen && activeVideo) scrollToBottom(false);
    };
    window.visualViewport.addEventListener("resize", syncViewport);
    window.visualViewport.addEventListener("scroll", syncViewport);
  }

  // ===== Boot & URL Query Handling =====
  function parseIncomingQuery() {
    const params = new URLSearchParams(location.search);
    const raw =
      params.get("u") ||
      params.get("url") ||
      params.get("v") ||
      params.get("text") ||
      params.get("title") ||
      "";
    const parsed = yt.parseYouTubeInput(raw);
    if (!parsed) return null;

    if (parsed.startTime === null && params.get("t")) {
      parsed.startTime = yt.parseTimestampParam(params.get("t"));
    }
    const autoFlag = params.get("auto");
    const explicitAuto = autoFlag === "1" || autoFlag === "true" || params.has("u") || params.has("url") || params.has("text");
    return { parsed, explicitAuto };
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  function init() {
    renderHistoryList();
    syncSettingsUI();
    syncViews();
    registerServiceWorker();

    const incoming = parseIncomingQuery();
    if (incoming) {
      const hasSaved = historyItems.some(h => h.videoId === incoming.parsed.videoId);
      openVideo(incoming.parsed, {
        restoreSaved: !incoming.explicitAuto && hasSaved,
        autoSummarize: incoming.explicitAuto || (!hasSaved && config.autoSummarizeOnOpen !== false),
        updateUrl: true
      });
    }
  }

  init();
})();
