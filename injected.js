"use strict";
(() => {
  // src/injected/index.ts
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function enableHebrewCaptions(resp) {
    const player = document.getElementById("movie_player");
    if (!player || typeof player.setOption !== "function") return;
    const tl = resp?.captions?.playerCaptionsTracklistRenderer;
    const tracks = tl?.captionTracks ?? [];
    if (!tracks.length) return;
    let track = tracks.find((t) => /^(he|iw)/i.test(t.languageCode ?? ""));
    let translation = null;
    if (!track) {
      const heLang = (tl?.translationLanguages ?? []).find((l) => /^(he|iw)/i.test(l.languageCode ?? ""));
      if (!heLang) return;
      track = tracks.find((t) => t.kind !== "asr") ?? tracks[0];
      translation = heLang;
    }
    try {
      player.loadModule?.("captions");
      const opt = { ...track };
      if (translation) opt.translationLanguage = translation;
      player.setOption("captions", "track", opt);
    } catch {
    }
  }
  function getResponse() {
    const player = document.getElementById("movie_player");
    return typeof player?.getPlayerResponse === "function" ? player.getPlayerResponse() : null;
  }
  function audioLangs(resp) {
    const formats = resp?.streamingData?.adaptiveFormats ?? [];
    const out = /* @__PURE__ */ new Set();
    for (const f of formats) {
      if (typeof f.mimeType !== "string" || !f.mimeType.startsWith("audio")) continue;
      if (f.language) out.add(f.language);
      const id = f.audioTrack?.id;
      if (typeof id === "string") {
        const m = /^[a-z]{2,3}(-[a-z0-9]+)?/i.exec(id);
        if (m) out.add(m[0]);
      }
    }
    return [...out];
  }
  function subLangs(resp) {
    const tl = resp?.captions?.playerCaptionsTracklistRenderer;
    const tracks = tl?.captionTracks ?? [];
    const out = /* @__PURE__ */ new Set();
    for (const t of tracks) {
      if (typeof t.languageCode === "string" && t.languageCode) out.add(t.languageCode);
    }
    if (tracks.length > 0) {
      for (const l of tl?.translationLanguages ?? []) {
        if (typeof l.languageCode === "string" && l.languageCode) out.add(l.languageCode);
      }
    }
    return [...out];
  }
  var capturedSubs = /* @__PURE__ */ new Map();
  function noteTimedtext(url, text) {
    if (!text || text.length < 15) return;
    try {
      const u = new URL(url, location.href);
      const lang = (u.searchParams.get("tlang") || u.searchParams.get("lang") || "").toLowerCase();
      if (lang) capturedSubs.set(lang, { text });
    } catch {
    }
  }
  var origFetch = window.fetch;
  if (typeof origFetch === "function") {
    window.fetch = function(...args) {
      const p = origFetch.apply(this, args);
      try {
        const req = args[0];
        const url = typeof req === "string" ? req : req instanceof URL ? req.href : req?.url;
        if (url && url.includes("/api/timedtext")) {
          void p.then((res) => res.clone().text().then((t) => noteTimedtext(url, t)).catch(() => {
          })).catch(() => {
          });
        }
      } catch {
      }
      return p;
    };
  }
  var xhrProto = XMLHttpRequest.prototype;
  var origOpen = xhrProto.open;
  var origSend = xhrProto.send;
  xhrProto.open = function(method, url, ...rest) {
    this.__sbUrl = typeof url === "string" ? url : url.href;
    return origOpen.call(this, method, url, ...rest);
  };
  xhrProto.send = function(...args) {
    const url = this.__sbUrl;
    if (url && url.includes("/api/timedtext")) {
      this.addEventListener("load", () => {
        try {
          noteTimedtext(url, this.responseText);
        } catch {
        }
      });
    }
    return origSend.apply(this, args);
  };
  document.addEventListener("yt-navigate-finish", () => capturedSubs.clear());
  var pad = (n, w = 2) => String(Math.max(0, Math.floor(n))).padStart(w, "0");
  var msToVtt = (ms) => `${pad(ms / 36e5)}:${pad(ms % 36e5 / 6e4)}:${pad(ms % 6e4 / 1e3)}.${pad(ms % 1e3, 3)}`;
  function json3ToVtt(text) {
    try {
      const data = JSON.parse(text);
      const lines = [];
      for (const e of data.events ?? []) {
        if (!e.segs) continue;
        const body = e.segs.map((s) => s.utf8 ?? "").join("").replace(/\s+/g, " ").trim();
        if (e.aAppend) {
          if (body && lines.length) {
            const last = lines[lines.length - 1];
            last.text = `${last.text} ${body}`.replace(/\s+/g, " ").trim();
          }
          continue;
        }
        if (!body || e.tStartMs == null) continue;
        lines.push({ start: e.tStartMs, dur: e.dDurationMs ?? 2e3, text: body });
      }
      if (!lines.length) return null;
      let vtt = "WEBVTT\n\n";
      for (let i = 0; i < lines.length; i += 2) {
        const group = lines.slice(i, i + 2);
        const start = group[0].start;
        const next = lines[i + 2];
        const last = group[group.length - 1];
        const end = Math.max(next ? next.start : last.start + last.dur, start + 400);
        vtt += `${msToVtt(start)} --> ${msToVtt(end)}
${group.map((l) => l.text).join("\n")}

`;
      }
      return vtt;
    } catch {
      return null;
    }
  }
  function xmlToVtt(text) {
    try {
      const doc = new DOMParser().parseFromString(text, "text/xml");
      let vtt = "WEBVTT\n\n";
      let n = 0;
      const ps = doc.querySelectorAll("p");
      if (ps.length) {
        ps.forEach((p) => {
          const t = Number(p.getAttribute("t") ?? "0");
          const d = Number(p.getAttribute("d") ?? "2000");
          const body = (p.textContent ?? "").replace(/\n+/g, " ").trim();
          if (body) {
            vtt += `${msToVtt(t)} --> ${msToVtt(t + d)}
${body}

`;
            n += 1;
          }
        });
      } else {
        doc.querySelectorAll("text").forEach((tn) => {
          const start = Number(tn.getAttribute("start") ?? "0") * 1e3;
          const dur = Number(tn.getAttribute("dur") ?? "2") * 1e3;
          const body = (tn.textContent ?? "").replace(/\n+/g, " ").trim();
          if (body) {
            vtt += `${msToVtt(start)} --> ${msToVtt(start + dur)}
${body}

`;
            n += 1;
          }
        });
      }
      return n ? vtt : null;
    } catch {
      return null;
    }
  }
  function toVtt(text) {
    const t = text.trimStart();
    if (t.startsWith("WEBVTT")) return text;
    if (t.startsWith("{")) return json3ToVtt(text);
    if (t.startsWith("<")) return xmlToVtt(text);
    return null;
  }
  function capturedHebrewVtt() {
    for (const [lang, sub] of capturedSubs) {
      if (/^(he|iw)/i.test(lang)) {
        const v = toVtt(sub.text);
        if (v) return v;
      }
    }
    return null;
  }
  async function fetchHebrewSubDirect(resp) {
    const tl = resp?.captions?.playerCaptionsTracklistRenderer;
    const tracks = tl?.captionTracks ?? [];
    if (!tracks.length) return null;
    let track = tracks.find((t) => /^(he|iw)/i.test(t.languageCode ?? ""));
    let tlang = "";
    if (!track) {
      const heCode = (tl?.translationLanguages ?? []).map((l) => l.languageCode).find((c) => /^(he|iw)/i.test(c ?? ""));
      if (!heCode) return null;
      track = tracks.find((t) => t.kind !== "asr") ?? tracks[0];
      tlang = heCode;
    }
    const base = track?.baseUrl;
    if (!base) return null;
    let url = base + (base.includes("?") ? "&" : "?") + "fmt=json3";
    if (tlang) url += "&tlang=" + encodeURIComponent(tlang);
    try {
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) return null;
      return toVtt(await res.text());
    } catch {
      return null;
    }
  }
  window.addEventListener("message", (e) => {
    if (e.source !== window) return;
    const data = e.data;
    if (!data) return;
    if (data.type === "SB_QUERY_AUDIO") {
      let langs = [];
      let subs = [];
      try {
        const resp = getResponse();
        langs = audioLangs(resp);
        subs = subLangs(resp);
      } catch {
      }
      window.postMessage({ type: "SB_AUDIO_RESULT", reqId: data.reqId, langs, subLangs: subs }, "*");
      return;
    }
    if (data.type === "SB_FETCH_SUB") {
      const reqId = data.reqId;
      void (async () => {
        let captured = capturedHebrewVtt();
        if (!captured) {
          enableHebrewCaptions(getResponse());
          for (let i = 0; i < 24 && !captured; i += 1) {
            await sleep(150);
            captured = capturedHebrewVtt();
          }
        }
        if (captured) {
          window.postMessage({ type: "SB_SUB_RESULT", reqId, sub: captured }, "*");
          return;
        }
        const direct = await fetchHebrewSubDirect(getResponse()).catch(() => null);
        window.postMessage({ type: "SB_SUB_RESULT", reqId, sub: direct }, "*");
      })();
    }
  });
})();
//# sourceMappingURL=injected.js.map
