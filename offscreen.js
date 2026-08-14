"use strict";
(() => {
  // src/shared/crypto.ts
  var RSA_PARAMS = {
    name: "RSA-OAEP",
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
    // 65537
    hash: "SHA-256"
  };
  var ALG = "RSA-OAEP-256+AES-256-GCM";
  var HARD_MAX_FRAME = 16 * 1024 * 1024;
  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out;
  }
  function importPrivateKeyJwk(jwk) {
    return crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]);
  }
  function frameIv(salt, index) {
    const iv = new Uint8Array(12);
    iv.set(salt, 0);
    new DataView(iv.buffer).setUint32(8, index, false);
    return iv;
  }
  function frameAad(index) {
    const aad = new Uint8Array(4);
    new DataView(aad.buffer).setUint32(0, index, false);
    return aad;
  }
  async function unwrapAesKey(privateKey, wrappedKeyB64) {
    const raw = await crypto.subtle.decrypt({ name: "RSA-OAEP" }, privateKey, b64ToBytes(wrappedKeyB64));
    return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["decrypt"]);
  }
  async function decryptFramedToBlob(body, enc, privateKey, mime, onPlainBytes) {
    if (enc.alg !== ALG) throw new Error(`unsupported encryption alg: ${String(enc.alg)}`);
    const aesKey = await unwrapAesKey(privateKey, enc.wrappedKey);
    const salt = b64ToBytes(enc.salt);
    const declaredFrame = Number.isFinite(enc.frameSize) && enc.frameSize > 0 ? enc.frameSize : HARD_MAX_FRAME;
    const maxFrame = Math.min(declaredFrame, HARD_MAX_FRAME) + 64;
    const reader = body.getReader();
    let buf = new Uint8Array(0);
    const pull = async () => {
      const { value, done } = await reader.read();
      if (done) return false;
      if (value && value.length) {
        const merged = new Uint8Array(buf.length + value.length);
        merged.set(buf, 0);
        merged.set(value, buf.length);
        buf = merged;
      }
      return true;
    };
    const ensure = async (n) => {
      while (buf.length < n) if (!await pull()) return false;
      return true;
    };
    const take = (n) => {
      const out = buf.slice(0, n);
      buf = buf.subarray(n);
      return out;
    };
    const parts = [];
    let index = 0;
    let plainTotal = 0;
    for (; ; ) {
      if (!await ensure(4)) throw new Error("truncated stream (length prefix)");
      const len = new DataView(take(4).buffer).getUint32(0, false);
      if (len === 0) break;
      if (len < 16 || len > maxFrame) throw new Error(`bad frame length ${len}`);
      if (!await ensure(len)) throw new Error("truncated stream (frame body)");
      const payload = take(len);
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: frameIv(salt, index), additionalData: frameAad(index) },
        aesKey,
        payload
      );
      parts.push(plain);
      plainTotal += plain.byteLength;
      onPlainBytes?.(plainTotal);
      index += 1;
    }
    return new Blob(parts, { type: mime });
  }
  var EXT_TO_MIME = {
    mp4: "video/mp4",
    webm: "video/webm",
    mkv: "video/x-matroska",
    mov: "video/quicktime",
    "3gp": "video/3gpp",
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
    aac: "audio/aac",
    ogg: "audio/ogg",
    opus: "audio/opus",
    wav: "audio/wav"
  };
  function mimeForName(name) {
    const ext = name.toLowerCase().split(".").pop() ?? "";
    return EXT_TO_MIME[ext] ?? "application/octet-stream";
  }

  // src/offscreen/offscreen.ts
  async function decrypt(msg) {
    try {
      const res = await fetch(msg.fileUrl);
      if (!res.ok || !res.body) return { ok: false, error: `fetch ${res.status}` };
      const privateKey = await importPrivateKeyJwk(msg.privateJwk);
      const blob = await decryptFramedToBlob(res.body, msg.enc, privateKey, mimeForName(msg.fileName));
      return { ok: true, blobUrl: URL.createObjectURL(blob) };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  }
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.target !== "offscreen") return;
    if (message.type === "SB_DECRYPT") {
      decrypt(message).then(sendResponse);
      return true;
    }
    if (message.type === "SB_REVOKE") {
      try {
        URL.revokeObjectURL(message.blobUrl);
      } catch {
      }
      sendResponse({ ok: true });
      return true;
    }
    return void 0;
  });
})();
//# sourceMappingURL=offscreen.js.map
