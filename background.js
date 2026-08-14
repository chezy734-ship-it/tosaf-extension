try{importScripts("extsync-bridge.js");}catch(e){}
"use strict";
(() => {
  var DEFAULT_PORT = 9797;
  var ERRORS = {
    E_UNKNOWN: {
      he: "\u05D0\u05D9\u05E8\u05E2\u05D4 \u05E9\u05D2\u05D9\u05D0\u05D4 \u05DC\u05D0 \u05E6\u05E4\u05D5\u05D9\u05D4.",
      en: "An unexpected error occurred."
    },
    E_UNPAIRED: { he: "\u05EA\u05D5\u05E1\u05E3 \u05DC\u05D0 \u05DE\u05D7\u05D5\u05D1\u05E8", en: "Not paired" },
    E_SERVER_UNREACHABLE: { he: "\u05E9\u05E8\u05EA \u05DC\u05D0 \u05D6\u05DE\u05D9\u05DF", en: "Unreachable" },
    E_DOWNLOAD_FAILED: { he: "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05E0\u05DB\u05E9\u05DC\u05D4.", en: "Download failed." }
  };
  function makeError(code, detail) {
    const def = ERRORS[code] ?? ERRORS.E_UNKNOWN;
    return { code, message: def.he, messageEn: def.en, detail: detail ? String(detail) : undefined };
  }

  function isTerminalStatus(status) {
    return ["completed", "failed", "cancelled"].includes(status);
  }
  var DEFAULT_BUTTON_TEXT = "\u05D4\u05D5\u05E8\u05D3\u05D4";

  var SERVER_URL = "https://extsync.com/sb-relay";
  var trimBase = (url) => url.replace(/\/+$/, "");
  function authHeaders(token) {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  var CLIENT_VERSION = "0.4.4";
  var CLIENT_SECRET = "5120e67f78726675108c3f5fc2630cd808f35fbad04327c6096dbb84b68dd76b";
  async function signHeaders(action) {
    const ts = String(Date.now());
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(CLIENT_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const buf = await crypto.subtle.sign("HMAC", key, enc.encode(`${CLIENT_VERSION}\n${ts}\n${action}`));
    const sig = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    return { "X-SaveBridge-Ver": CLIENT_VERSION, "X-SaveBridge-Ts": ts, "X-SaveBridge-Sig": sig };
  }
  async function ping(base, token, timeoutMs = 8e3) {
    if (!base) return { reachable: false, authorized: false, ytDlp: null, ffmpeg: false };
    try {
      const res = await fetch(`${trimBase(base)}/api/ping`, {
        headers: authHeaders(token),
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (res.status === 401) return { reachable: true, authorized: false, ytDlp: null, ffmpeg: false };
      if (res.status === 418) return { reachable: false, authorized: false, ytDlp: null, ffmpeg: false };
      const json = await res.json().catch(() => null);
      return { reachable: true, authorized: res.ok, ytDlp: json?.ytDlp ?? null, ffmpeg: Boolean(json?.ffmpeg) };
    } catch {
      return { reachable: false, authorized: false, ytDlp: null, ffmpeg: false };
    }
  }
  async function register(base, timeoutMs = 8e3) {
    if (!base) return null;
    try {
      const res = await fetch(`${trimBase(base)}/api/hello`, {
        method: "POST",
        headers: await signHeaders("hello"),
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (!res.ok) return null;
      const json = await res.json().catch(() => null);
      return typeof json?.token === "string" && json.token ? json.token : null;
    } catch {
      return null;
    }
  }
  async function startDownload(base, token, input) {
    try {
      const res = await fetch(`${trimBase(base)}/api/start`, {
        method: "POST",
        headers: { ...authHeaders(token), ...await signHeaders("download"), "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(2e4)
      });
      if (res.status === 401) return { ok: false, error: makeError("E_UNPAIRED") };
      if (res.status === 403) return { ok: false, error: makeError("E_DOWNLOAD_FAILED", "Blocked") };
      if (res.status === 429) return { ok: false, error: makeError("E_DOWNLOAD_FAILED", "Rate limited") };
      if (res.status === 418) return { ok: false, error: makeError("E_SERVER_UNREACHABLE", `HTTP ${res.status}`) };
      const json = await res.json().catch(() => null);
      if (res.ok && json?.jobId) return { ok: true, jobId: json.jobId };
      return { ok: false, error: makeError("E_DOWNLOAD_FAILED", `HTTP ${res.status}`) };
    } catch (e) {
      return { ok: false, error: makeError("E_SERVER_UNREACHABLE", String(e)) };
    }
  }
  async function getJob(base, token, id) {
    try {
      const res = await fetch(`${trimBase(base)}/api/jobs/${encodeURIComponent(id)}`, {
        headers: authHeaders(token),
        signal: AbortSignal.timeout(8e3)
      });
      if (res.status === 401) return { ok: false, error: makeError("E_UNPAIRED") };
      if (res.status === 403) return { ok: false, error: makeError("E_DOWNLOAD_FAILED", "Blocked") };
      if (res.status === 418) return { ok: false, error: makeError("E_SERVER_UNREACHABLE", `HTTP ${res.status}`) };
      const json = await res.json().catch(() => null);
      if (res.ok && json && typeof json.status === "string") return { ok: true, job: json };
      return { ok: false, error: makeError("E_UNKNOWN", `HTTP ${res.status}`) };
    } catch (e) {
      return { ok: false, error: makeError("E_SERVER_UNREACHABLE", String(e)) };
    }
  }
  async function cancelJob(base, token, id) {
    try {
      const res = await fetch(`${trimBase(base)}/api/jobs/${encodeURIComponent(id)}/cancel`, {
        method: "POST",
        headers: authHeaders(token),
        signal: AbortSignal.timeout(8e3)
      });
      return res.ok ? { ok: true } : { ok: false, error: makeError("E_UNKNOWN") };
    } catch {
      return { ok: false, error: makeError("E_SERVER_UNREACHABLE") };
    }
  }
  function fileUrl(base, token, id) {
    return `${trimBase(base)}/api/jobs/${encodeURIComponent(id)}/file?token=${encodeURIComponent(token)}`;
  }

  var COOKIE_DOMAINS = ["youtube.com", "google.com"];
  async function exportYoutubeCookies() {
    if (!chrome.cookies?.getAll) return null;
    try {
      const groups = await Promise.all(COOKIE_DOMAINS.map((domain) => chrome.cookies.getAll({ domain })));
      const seen = /* @__PURE__ */ new Set();
      const lines = ["# Netscape HTTP Cookie File"];
      for (const c of groups.flat()) {
        const key = `${c.domain}|${c.name}|${c.path}`;
        if (seen.has(key)) continue;
        seen.add(key);
        let domain = c.domain;
        if (!c.hostOnly && !domain.startsWith(".")) domain = `.${domain}`;
        lines.push(`${c.httpOnly ? "#HttpOnly_" : ""}${domain}\t${c.hostOnly ? "FALSE" : "TRUE"}\t${c.path}\t${c.secure ? "TRUE" : "FALSE"}\t${c.expirationDate ? Math.floor(c.expirationDate) : 0}\t${c.name}\t${c.value}`);
      }
      return lines.length > 1 ? `${lines.join("\n")}\n` : null;
    } catch {
      return null;
    }
  }

  var KEY = "savebridge";
  var DEFAULT_STATE = { buttonText: DEFAULT_BUTTON_TEXT, debug: false, defaultOption: "video_best", showNotifications: true, encryptDownloads: false };
  async function getState() {
    const stored = await chrome.storage.local.get(KEY);
    return { ...DEFAULT_STATE, ...stored[KEY] };
  }
  var CLIENT_KEY = "savebridge.client";
  async function getClientToken() {
    const stored = await chrome.storage.local.get(CLIENT_KEY);
    return stored[CLIENT_KEY]?.token ?? null;
  }
  async function setClientToken(token) {
    await chrome.storage.local.set({ [CLIENT_KEY]: { token } });
  }

  var debugEnabled = false;
  function setDebug(enabled) { debugEnabled = enabled; }
  function isDebug() { return debugEnabled; }
  function log(...args) { if (debugEnabled) console.log("%c[SaveBridge]", "color:#4d8bff", ...args); }

  var RSA_PARAMS = { name: "RSA-OAEP", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" };
  function bytesToB64(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function generateKeyPair() { return crypto.subtle.generateKey(RSA_PARAMS, true, ["decrypt"]); }
  async function exportPublicKeyB64(pub) {
    const spki = new Uint8Array(await crypto.subtle.exportKey("spki", pub));
    return bytesToB64(spki);
  }
  async function exportPrivateKeyJwk(priv) { return crypto.subtle.exportKey("jwk", priv); }
  function importPrivateKeyJwk(jwk) { return crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]); }

  var BASE = SERVER_URL;
  var notified = /* @__PURE__ */ new Set();
  var saved = /* @__PURE__ */ new Set();
  var clientToken = null;
  var tokenInFlight = null;
  
  async function ensureToken() {
    if (clientToken) return clientToken;
    if (!tokenInFlight) {
      tokenInFlight = (async () => {
        const stored = await getClientToken();
        if (stored) { clientToken = stored; return stored; }
        const fresh = await register(BASE);
        if (fresh) { clientToken = fresh; await setClientToken(fresh); return fresh; }
        return "";
      })().finally(() => { tokenInFlight = null; });
    }
    return tokenInFlight;
  }
  
  async function reregister() {
    clientToken = null;
    await chrome.storage.local.remove(CLIENT_KEY);
    return ensureToken();
  }
  
  async function withToken(call) {
    const res = await call(await ensureToken());
    if (!res.ok && res.error?.code === "E_UNPAIRED") return call(await reregister());
    return res;
  }
  
  var keyCache = /* @__PURE__ */ new Map();
  var skKey = (jobId) => `sbpk:${jobId}`;
  async function storePrivateKey(jobId, priv) {
    keyCache.set(jobId, priv);
    try { await chrome.storage.session.set({ [skKey(jobId)]: await exportPrivateKeyJwk(priv) }); } catch (err) {}
  }
  async function getPrivateKey(jobId) {
    const cached = keyCache.get(jobId);
    if (cached) return cached;
    try {
      const stored = await chrome.storage.session.get(skKey(jobId));
      const jwk = stored[skKey(jobId)];
      if (!jwk) return null;
      const key = await importPrivateKeyJwk(jwk);
      keyCache.set(jobId, key);
      return key;
    } catch (err) { return null; }
  }
  function forgetPrivateKey(jobId) {
    keyCache.delete(jobId);
    void chrome.storage.session.remove(skKey(jobId));
  }
  
  var creatingOffscreen = null;
  async function ensureOffscreen() {
    if (await chrome.offscreen.hasDocument()) return;
    if (!creatingOffscreen) {
      creatingOffscreen = chrome.offscreen.createDocument({
        url: "offscreen.html",
        reasons: [chrome.offscreen.Reason.BLOBS],
        justification: "Decrypt an encrypted download in memory before saving it."
      }).catch((err) => {
        if (!String(err?.message).includes("single offscreen")) throw err;
      }).finally(() => { creatingOffscreen = null; });
    }
    await creatingOffscreen;
  }
  
  async function decryptInOffscreen(job, privateJwk, token) {
    await ensureOffscreen();
    const res = await chrome.runtime.sendMessage({
      target: "offscreen", type: "SB_DECRYPT", fileUrl: fileUrl(BASE, token, job.id), enc: job.enc, privateJwk, fileName: job.fileName ?? "video"
    });
    if (!res?.ok) throw new Error(res && "error" in res ? res.error : "no response from offscreen");
    return res.blobUrl;
  }
  
  function revokeBlob(blobUrl) {
    void chrome.runtime.sendMessage({ target: "offscreen", type: "SB_REVOKE", blobUrl }).catch(() => void 0);
  }

  async function ensureConnection() {
    const p = await ping(BASE, await ensureToken());
    if (!p.reachable) return { state: "disconnected", ytDlp: null, serverUrl: BASE };
    return { state: "paired", ytDlp: p.ytDlp, serverUrl: BASE };
  }

  function toPublicJob(j) {
    return {
      id: j.id, url: "", title: j.title, source: "youtube", format: j.format, quality: j.quality, status: j.status,
      percent: j.percent, speed: j.speed, eta: j.eta, bytesDownloaded: 0, bytesTotal: null, outputPath: null,
      createdAt: Date.now(), startedAt: null, finishedAt: isTerminalStatus(j.status) ? Date.now() : null, error: j.error,
      cancellable: j.status === "preparing" || j.status === "downloading", playlist: false, playlistProgress: null
    };
  }

  async function saveFile(job) {
    if (saved.has(job.id)) return;
    saved.add(job.id);
    try {
      const token = await ensureToken();
      if (job.enc) await saveEncrypted(job, token);
      else await chrome.downloads.download({ url: fileUrl(BASE, token, job.id), filename: outputName(job) });
    } catch (err) {
      saved.delete(job.id);
    }
  }
  
  async function saveEncrypted(job, token) {
    const privateKey = await getPrivateKey(job.id);
    if (!privateKey) throw new Error("missing private key for encrypted job");
    const privateJwk = await exportPrivateKeyJwk(privateKey);
    const blobUrl = await decryptInOffscreen(job, privateJwk, token);
    try {
      const downloadId = await chrome.downloads.download({ url: blobUrl, filename: outputName(job) });
      whenDownloadSettled(downloadId, () => { revokeBlob(blobUrl); forgetPrivateKey(job.id); });
    } catch (err) {
      revokeBlob(blobUrl);
      throw err;
    }
  }
  
  function safeDownloadName(name) {
    if (!name) return void 0;
    const cleaned = name.replace(/[\\/]+/g, "_").replace(/^[.\s]+/, "").trim();
    return cleaned || void 0;
  }
  function outputName(job) {
    const clean = safeDownloadName(job.fileName);
    if (clean && /\.[a-z0-9]{2,5}$/i.test(clean)) return clean;
    const ext = job.format === "audio" ? "mp3" : job.format === "low_phone" ? "3gp" : "mp4";
    const base = clean?.replace(/\.[^.]*$/, "") || safeDownloadName(job.title) || "video";
    return `${base}.${ext}`;
  }
  
  function whenDownloadSettled(downloadId, done) {
    const listener = (delta) => {
      if (delta.id !== downloadId || !delta.state) return;
      if (delta.state.current === "complete" || delta.state.current === "interrupted") {
        chrome.downloads.onChanged.removeListener(listener);
        done();
      }
    };
    chrome.downloads.onChanged.addListener(listener);
  }

  async function handle(msg) {
    switch (msg.type) {
      case "CHECK_CONNECTION":
        return ensureConnection();
      case "START_DOWNLOAD": {
        const cookies = await exportYoutubeCookies() ?? void 0;
        let keyPair = null;
        let pubKey;
        
        // עכשיו הקוד בודק אך ורק את הגדרת המתג, בדיוק כמו הכפתור הרגיל
        if ((await getState()).encryptDownloads) {
          try {
            keyPair = await generateKeyPair();
            pubKey = await exportPublicKeyB64(keyPair.publicKey);
          } catch (err) {
            return { ok: false, error: makeError("E_DOWNLOAD_FAILED", "Encryption setup failed") };
          }
        }
        const result = await withToken(
          (token) => startDownload(BASE, token, {
            url: msg.payload.url, title: msg.payload.title, format: msg.payload.format, quality: msg.payload.quality,
            cookies, pubKey, audioLang: msg.payload.audioLang, subLang: msg.payload.subLang, subData: msg.payload.subData
          })
        );
        if (result.ok && keyPair) await storePrivateKey(result.jobId, keyPair.privateKey);
        return result;
      }
      case "POLL_JOB": {
        const result = await withToken((token) => getJob(BASE, token, msg.jobId));
        if (!result.ok) return result;
        const job = result.job;
        if (job.status === "completed" && job.hasFile) await saveFile(job);
        await maybeNotify(job.id, job.status, job.title, job.error?.message);
        return { ok: true, job: toPublicJob(job) };
      }
      case "CANCEL_JOB": return withToken((token) => cancelJob(BASE, token, msg.jobId));
      default: return { ok: false, error: makeError("E_BAD_REQUEST") };
    }
  }

  async function maybeNotify(jobId, status, title, errorMessage) {
    if (status !== "completed" && status !== "failed") return;
    if (!(await getState()).showNotifications) return;
    const key = `${jobId}:${status}`;
    if (notified.has(key)) return;
    notified.add(key);
    try {
      chrome.notifications.create(key, {
        type: "basic", iconUrl: chrome.runtime.getURL("icons/icon-128.png"),
        title: status === "completed" ? "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05D4\u05E1\u05EA\u05D9\u05D9\u05DE\u05D4" : "\u05D4\u05D4\u05D5\u05E8\u05D3\u05D4 \u05E0\u05DB\u05E9\u05DC\u05D4",
        message: status === "completed" ? title : errorMessage ?? title
      });
    } catch {}
  }
  
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.target === "offscreen") return false;
    handle(message).then((result) => sendResponse(result)).catch((err) => {
      sendResponse({ ok: false, error: makeError("E_UNKNOWN", String(err)) });
    });
    return true;
  });
})();