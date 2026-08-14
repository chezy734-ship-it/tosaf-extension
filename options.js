"use strict";
(() => {
  // ../../packages/shared/src/constants.ts
  var DEFAULT_PORT = 9797;
  var PORT_RANGE = Object.freeze(
    Array.from({ length: 10 }, (_, i) => DEFAULT_PORT + i)
  );
  var PAIRING_CODE_TTL_MS = 5 * 60 * 1e3;
  var LOCAL_HOSTS = Object.freeze([
    "127.0.0.1",
    "localhost"
  ]);
  var YOUTUBE_ORIGINS = Object.freeze([
    "https://www.youtube.com",
    "https://m.youtube.com"
  ]);

  // ../../packages/shared/src/errors.ts
  var ERRORS = {
    E_UNKNOWN: {
      he: "\u05D0\u05D9\u05E8\u05E2\u05D4 \u05E9\u05D2\u05D9\u05D0\u05D4 \u05DC\u05D0 \u05E6\u05E4\u05D5\u05D9\u05D4.",
      en: "An unexpected error occurred."
    },
    E_DOWNLOAD_FAILED: {
      he: "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05E0\u05DB\u05E9\u05DC\u05D4.",
      en: "The download failed."
    }
  };
  function makeError(code, detail) {
    const def = ERRORS[code] ?? ERRORS.E_UNKNOWN;
    return {
      code,
      message: def.he,
      messageEn: def.en,
      detail: detail
    };
  }

  // ../../packages/shared/src/types.ts
  var PRESET_ORDER = [
    "video_best",
    "video_1080",
    "video_720",
    "video_480",
    "audio_only",
    "low_phone"
  ];
  
  var PRESETS = {
    video_best: { format: "video", quality: "best" },
    video_1080: { format: "video", quality: "1080" },
    video_720: { format: "video", quality: "720" },
    video_480: { format: "video", quality: "480" },
    audio_only: { format: "audio", quality: "audio_best" },
    low_phone: { format: "low_phone", quality: "480" }
  };
  
  var DEFAULT_BUTTON_TEXT = "\u05D4\u05D5\u05E8\u05D3\u05D4";

  // src/shared/messaging.ts
  async function send(message) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await chrome.runtime.sendMessage(message);
      } catch {
        if (attempt === 0) await new Promise((r) => setTimeout(r, 250));
      }
    }
    return { ok: false, error: makeError("E_SERVER_NOT_RUNNING") };
  }

  // src/shared/storage.ts
  // Feature detection: outside a Chrome extension (e.g. a plain browser tab
  // or this preview) the chrome.* APIs are absent. Guard them so the page
  // still initializes and responds to interaction instead of crashing.
  var HAS_CHROME_RUNTIME = typeof chrome !== "undefined" && !!(chrome.runtime && chrome.runtime.getManifest);
  var HAS_CHROME_STORAGE = typeof chrome !== "undefined" && !!(chrome.storage && chrome.storage.local);
  var KEY = "savebridge";
  function readFallbackState() {
    try {
      const raw = localStorage.getItem(KEY);
      return { [KEY]: raw ? JSON.parse(raw) : {} };
    } catch {
      return { [KEY]: {} };
    }
  }
  function writeFallbackState(next) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable (e.g. private mode) — changes just won't persist */
    }
  }
  var DEFAULT_STATE = {
    buttonText: DEFAULT_BUTTON_TEXT,
    debug: false,
    defaultOption: "video_best",
    showNotifications: true,
    encryptDownloads: false
  };
  async function getState() {
    const stored = HAS_CHROME_STORAGE ? await chrome.storage.local.get(KEY) : readFallbackState();
    return { ...DEFAULT_STATE, ...(stored[KEY] || {}) };
  }
  async function setState(patch) {
    const current = await getState();
    const next = { ...current, ...patch };
    if (HAS_CHROME_STORAGE) {
      await chrome.storage.local.set({ [KEY]: next });
    } else {
      writeFallbackState(next);
    }
    return next;
  }
  async function resetState() {
    if (HAS_CHROME_STORAGE) {
      await chrome.storage.local.set({ [KEY]: DEFAULT_STATE });
    } else {
      writeFallbackState(DEFAULT_STATE);
    }
    return DEFAULT_STATE;
  }

  // src/shared/i18n.ts
  var dict = {
    he: {
      "options.subtitle": "\u05D4\u05E2\u05D3\u05E4\u05D5\u05EA \u05DB\u05E4\u05EA\u05D5\u05E8 \u05D4\u05D4\u05D5\u05E8\u05D3\u05D4.",
      "options.connectionTitle": "\u05D7\u05D9\u05D1\u05D5\u05E8 \u05DC\u05E9\u05E8\u05EA",
      "options.connected": "\u05DE\u05D7\u05D5\u05D1\u05E8",
      "options.extVersion": "\u05D2\u05E8\u05E1\u05D4",
      "options.running": "\u05D4\u05E9\u05E8\u05EA \u05DE\u05D2\u05D9\u05D1 \u05D0\u05DA \u05D4\u05D8\u05D5\u05E7\u05DF \u05E9\u05D2\u05D5\u05D9",
      "options.notRunning": "\u05D4\u05E9\u05E8\u05EA \u05D0\u05D9\u05E0\u05D5 \u05D6\u05DE\u05D9\u05DF",
      "options.recheck": "\u05D1\u05D3\u05D5\u05E7 \u05D7\u05D9\u05D1\u05D5\u05E8",
      "options.prefsTitle": "\u05D4\u05E2\u05D3\u05E4\u05D5\u05EA",
      "options.buttonText": "\u05D8\u05E7\u05E1\u05D8 \u05D4\u05DB\u05E4\u05EA\u05D5\u05E8 \u05D1-YouTube",
      "options.defaultOption": "\u05D0\u05E4\u05E9\u05E8\u05D5\u05EA \u05D4\u05D5\u05E8\u05D3\u05D4 \u05D1\u05E8\u05D9\u05E8\u05EA \u05DE\u05D7\u05D3\u05DC",
      "options.encrypt": "\u05DE\u05E6\u05D1 \u05E1\u05D9\u05E0\u05D5\u05E0\u05D9 \u05D0\u05D9\u05E0\u05D8\u05E8\u05E0\u05D8",
      "options.debug": "\u05DE\u05E6\u05D1 \u05E0\u05D9\u05E4\u05D5\u05D9 \u05E9\u05D2\u05D9\u05D0\u05D5\u05EA (debug)",
      "options.advancedTitle": "\u05DE\u05EA\u05E7\u05D3\u05DD",
      "options.reset": "\u05D0\u05E4\u05E1 \u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05EA\u05D5\u05E1\u05E3",
      "options.saved": "\u05E0\u05E9\u05DE\u05E8",
      "options.serverHelpTitle": "\u05D0\u05D9\u05DA \u05D6\u05D4 \u05E2\u05D5\u05D1\u05D3?",
      "options.serverHelpBody": "\u05D4\u05EA\u05D5\u05E1\u05E3 \u05DE\u05D5\u05E8\u05D9\u05D3 \u05E1\u05E8\u05D8\u05D5\u05E0\u05D9 YouTube \u05D3\u05E8\u05DA \u05E9\u05E8\u05EA SaveBridge.",
      "options.manualTitle": "\u05D4\u05D5\u05E8\u05D3\u05D4 \u05DE\u05DB\u05EA\u05D5\u05D1\u05EA (\u05E7\u05D9\u05E9\u05D5\u05E8)",
      "options.manualPlaceholder": "\u05D4\u05D3\u05D1\u05E7 \u05DB\u05EA\u05D5\u05D1\u05EA \u05D0\u05D9\u05E0\u05D8\u05E8\u05E0\u05D8 \u05DB\u05D0\u05DF...",
      "options.manualDownloadBtn": "\u05D4\u05D5\u05E8\u05D3 \u05E2\u05DB\u05E9\u05D9\u05D5",
      "options.manualStatusStarting": "\u05DE\u05EA\u05D7\u05D9\u05DC...",
      "options.manualStatusDownloading": "\u05DE\u05D5\u05E8\u05D9\u05D3... {pct}%",
      "options.manualStatusCompleted": "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05D4\u05E1\u05EA\u05D9\u05D9\u05DE\u05D4",
      "options.manualStatusFailed": "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05E0\u05DB\u05E9\u05DC\u05D4",
      "preset.video_best": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 \u05D0\u05D9\u05DB\u05D5\u05EA \u05DE\u05D9\u05D8\u05D1\u05D9\u05EA",
      "preset.video_1080": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 1080p",
      "preset.video_720": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 720p",
      "preset.video_480": "\u05D5\u05D9\u05D3\u05D0\u05D5 \u2014 480p",
      "preset.audio_only": "\u05D0\u05D5\u05D3\u05D9\u05D5 \u05D1\u05DC\u05D1\u05D3",
      "preset.low_phone": "3GP"
    }
  };
  function t(key, vars) {
    let str = dict.he[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.split(`{${k}}`).join(String(v));
    return str;
  }

  var $ = (id) => document.getElementById(id);
  var setText = (id, key) => { $(id).textContent = t(key); };

  function applyStaticText() {
    $("subtitle").textContent = t("options.subtitle");
    $("version").textContent = HAS_CHROME_RUNTIME
      ? `${t("options.extVersion")} ${chrome.runtime.getManifest().version}`
      : `${t("options.extVersion")} \u2014`;
    setText("connectionTitle", "options.connectionTitle");
    setText("recheck", "options.recheck");
    setText("prefsTitle", "options.prefsTitle");
    setText("buttonTextLabel", "options.buttonText");
    setText("defaultOptionLabel", "options.defaultOption");
    setText("encryptLabel", "options.encrypt");
    setText("debugLabel", "options.debug");
    setText("advancedTitle", "options.advancedTitle");
    setText("reset", "options.reset");
    setText("installTitle", "options.serverHelpTitle");
    setText("installBody", "options.serverHelpBody");
    
    setText("manualTitle", "options.manualTitle");
    $("manualUrl").placeholder = t("options.manualPlaceholder");
    setText("manualDownloadBtn", "options.manualDownloadBtn");
    
    const select = $("defaultOption");
    select.replaceChildren();
    for (const id of PRESET_ORDER) {
      const opt = document.createElement("option");
      opt.value = id;
      opt.textContent = t(`preset.${id}`);
      select.append(opt);
    }
  }

  async function refreshConnection() {
    const conn = await send({ type: "CHECK_CONNECTION" });
    const dot = $("conn-dot");
    const text = $("conn-text");
    dot.className = "dot";
    if (conn.state === "paired") {
      dot.classList.add("is-ok");
      text.textContent = t("options.connected");
    } else if (conn.state === "running-unpaired") {
      dot.classList.add("is-warn");
      text.textContent = t("options.running");
    } else {
      dot.classList.add("is-fail");
      text.textContent = t("options.notRunning");
    }
  }

  async function loadPrefs() {
    const state = await getState();
    $("buttonText").value = state.buttonText;
    $("debug").checked = state.debug;
    $("encrypt").checked = state.encryptDownloads;
    $("defaultOption").value = state.defaultOption;
  }

  function toast(message) {
    const el = $("toast");
    el.textContent = message;
    el.hidden = false;
    setTimeout(() => el.hidden = true, 1600);
  }

  // --- מערכת לוגים להורדות ידניות ---
  function appendLog(msg) {
    const logEl = $("manualLog");
    logEl.style.display = "block";
    const time = new Date().toLocaleTimeString();
    logEl.textContent += `[${time}] ${msg}\n`;
    logEl.scrollTop = logEl.scrollHeight;
  }
  function clearLog() {
    const logEl = $("manualLog");
    logEl.style.display = "none";
    logEl.textContent = "";
  }
  
  let manualPollTimer = null;
  async function startManualDownload() {
    const urlInput = $("manualUrl");
    const url = urlInput.value.trim();
    if (!url) return;

    clearLog();
    
    // קריאת מצב הסינון העדכני כדי לדעת אם להדפיס שההצפנה פועלת
    const state = await getState();
    const isEncryptionEnabled = state.encryptDownloads;
    
    appendLog(`[INFO] Sending download request for URL: ${url}`);
    appendLog(`[INFO] End-to-End Encryption Mode: ${isEncryptionEnabled ? "ENABLED" : "DISABLED"}`);

    const statusEl = $("manualStatus");
    const btn = $("manualDownloadBtn");
    
    btn.disabled = true;
    statusEl.textContent = t("options.manualStatusStarting");
    statusEl.className = "msg muted";

    const formatId = state.defaultOption || "video_best";
    const preset = PRESETS[formatId] || PRESETS.video_best;
    
    // שליחת הבקשה בדיוק כמו שהכפתור הרגיל עושה
    const res = await send({ 
      type: "START_DOWNLOAD", 
      payload: {
        url: url,
        title: "Video_Download",
        source: "youtube",
        format: preset.format,
        quality: preset.quality,
        playlist: false
      } 
    });

    if (!res.ok) {
      statusEl.textContent = t("options.manualStatusFailed");
      statusEl.className = "msg is-fail";
      appendLog(`[ERROR] START_DOWNLOAD Failed!`);
      appendLog(`[ERROR Details] ${JSON.stringify(res.error, null, 2)}`);
      btn.disabled = false;
      return;
    }

    appendLog(`[SUCCESS] Job created on server! Job ID: ${res.jobId}`);
    
    if (manualPollTimer) clearInterval(manualPollTimer);
    manualPollTimer = setInterval(async () => {
      const pollRes = await send({ type: "POLL_JOB", jobId: res.jobId });
      
      if (!pollRes.ok) {
         clearInterval(manualPollTimer);
         statusEl.textContent = t("options.manualStatusFailed");
         statusEl.className = "msg is-fail";
         appendLog(`[ERROR] Polling failed!`);
         appendLog(`[ERROR Details] ${JSON.stringify(pollRes.error, null, 2)}`);
         btn.disabled = false;
         return;
      }
      
      const job = pollRes.job;
      appendLog(`[POLL] Status: ${job.status} | Percent: ${job.percent || 0}%`);
      
      if (job.status === "completed") {
         clearInterval(manualPollTimer);
         statusEl.textContent = t("options.manualStatusCompleted");
         statusEl.className = "msg is-ok";
         appendLog(`[SUCCESS] Download Completed ${isEncryptionEnabled ? "and Encrypted " : ""}successfully!`);
         btn.disabled = false;
         urlInput.value = "";
      } else if (job.status === "failed" || job.status === "cancelled") {
         clearInterval(manualPollTimer);
         statusEl.textContent = t("options.manualStatusFailed");
         statusEl.className = "msg is-fail";
         appendLog(`[SERVER ERROR] The download failed on the server!`);
         appendLog(`[SERVER ERROR Details] ${JSON.stringify(job.error, null, 2)}`);
         btn.disabled = false;
      } else {
         statusEl.textContent = t("options.manualStatusDownloading", { pct: Math.round(job.percent || 0) });
         statusEl.className = "msg muted";
      }
    }, 1500);
  }

  function wireEvents() {
    $("recheck").addEventListener("click", () => void refreshConnection());
    $("manualDownloadBtn").addEventListener("click", startManualDownload);
    $("manualUrl").addEventListener("keypress", (e) => {
      if (e.key === "Enter") startManualDownload();
    });
    $("buttonText").addEventListener("change", async (e) => {
      await setState({ buttonText: e.target.value.trim() || DEFAULT_BUTTON_TEXT });
      toast(t("options.saved"));
    });
    $("debug").addEventListener("change", async (e) => {
      await setState({ debug: e.target.checked });
      toast(t("options.saved"));
    });
    $("encrypt").addEventListener("change", async (e) => {
      await setState({ encryptDownloads: e.target.checked });
      toast(t("options.saved"));
    });
    $("defaultOption").addEventListener("change", async (e) => {
      await setState({ defaultOption: e.target.value });
      toast(t("options.saved"));
    });
    $("reset").addEventListener("click", async () => {
      await resetState();
      await reload();
      toast(t("options.saved"));
    });
  }

  async function reload() {
    await loadPrefs();
    await refreshConnection();
  }
  
  applyStaticText();
  wireEvents();
  void reload();
})();