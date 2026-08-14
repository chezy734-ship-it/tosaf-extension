// ExtSync auto-injected update bridge — do not edit. https://extsync.com
// Connects to the local ExtSync Agent and reloads this extension in place when an
// update has been staged. No remote code is ever fetched or executed.
(function () {
  var PROTOCOL = 1;
  var HOST = "com.extsync.agent";
  var PROJECT_ID = "ext_tqL4UDkwxWL7TNEQCWmVINtK";
  var CHANNEL = "stable";
  var MATCHES = ["https://www.youtube.com/*"];   // content-script match patterns ([] if none)
  var port = null;
  var retried = false;

  function send(type, payload, reqId) {
    if (!port) return;
    try {
      port.postMessage({
        protocolVersion: PROTOCOL,
        requestId: reqId || ("req_" + Date.now()),
        timestamp: Date.now(),
        projectId: PROJECT_ID,
        extensionId: chrome.runtime.id,
        type: type,
        payload: payload || {},
      });
    } catch (e) { port = null; }
  }

  // Injected into the page (MAIN world) so it survives the extension reload and
  // its click handler keeps working. Self-contained: uses only its argument + DOM.
  function extsyncToast(version) {
    try {
      if (document.getElementById("__extsync_toast")) return;
      var wrap = document.createElement("div");
      wrap.id = "__extsync_toast";
      wrap.dir = "rtl";
      wrap.style.cssText = "position:fixed;bottom:24px;inset-inline-start:24px;z-index:2147483647;" +
        "font-family:'Segoe UI',system-ui,sans-serif;";
      var card = document.createElement("div");
      card.style.cssText = "display:flex;align-items:center;gap:12px;background:#111827;color:#fff;" +
        "padding:12px 16px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.28);max-width:340px;" +
        "transform:translateY(16px);opacity:0;transition:transform .25s ease,opacity .25s ease;";
      var dot = document.createElement("span");
      dot.style.cssText = "width:8px;height:8px;border-radius:50%;background:#34d399;flex:none;";
      var txt = document.createElement("div");
      txt.style.cssText = "font-size:13px;line-height:1.45;flex:1;";
      txt.textContent = (version ? ("גרסה " + version + " של התוסף הותקנה.") :
        "גרסה חדשה של התוסף הותקנה.") + " רענן כדי להחיל בדף.";
      var btn = document.createElement("button");
      btn.textContent = "רענן עכשיו";
      btn.style.cssText = "background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:7px 12px;" +
        "font-size:13px;font-weight:600;cursor:pointer;flex:none;";
      btn.onclick = function () { location.reload(); };
      var x = document.createElement("button");
      x.textContent = "✕";
      x.setAttribute("aria-label", "סגור");
      x.style.cssText = "background:transparent;color:#9ca3af;border:0;font-size:14px;cursor:pointer;flex:none;";
      x.onclick = function () { wrap.remove(); };
      card.appendChild(dot); card.appendChild(txt); card.appendChild(btn); card.appendChild(x);
      wrap.appendChild(card);
      (document.body || document.documentElement).appendChild(wrap);
      requestAnimationFrame(function () { card.style.transform = "translateY(0)"; card.style.opacity = "1"; });
    } catch (e) { /* never break the page */ }
  }

  // Show the "refresh to apply" toast in every matching open tab, then resolve.
  function showRefreshToasts(version) {
    return new Promise(function (resolve) {
      try {
        if (!MATCHES.length || !chrome.scripting || !chrome.tabs) { resolve(); return; }
        chrome.tabs.query({ url: MATCHES }, function (tabs) {
          var list = (tabs || []).filter(function (t) { return t.id != null; });
          if (!list.length) { resolve(); return; }
          var left = list.length;
          var done = function () { if (--left <= 0) resolve(); };
          list.forEach(function (t) {
            try {
              chrome.scripting.executeScript({
                target: { tabId: t.id }, world: "MAIN", func: extsyncToast, args: [version || ""],
              }, function () { void chrome.runtime.lastError; done(); });
            } catch (e) { done(); }
          });
        });
      } catch (e) { resolve(); }
    });
  }

  function onMessage(m) {
    if (!m || m.protocolVersion !== PROTOCOL) return;
    if (m.projectId && m.projectId !== PROJECT_ID) return;
    if (m.type === "update.reload_ready") {
      var nonce = (m.payload || {}).nonce;
      if (!nonce) return;
      send("update.reload_ack", { nonce: nonce }, m.requestId);
      var go = function () { chrome.runtime.reload(); };
      // Prompt open tabs to refresh first, then reload the extension itself.
      showRefreshToasts((m.payload || {}).version).then(go, go);
    }
  }

  function connect() {
    if (port) return;
    try { port = chrome.runtime.connectNative(HOST); }
    catch (e) { port = null; return; }
    port.onMessage.addListener(onMessage);
    port.onDisconnect.addListener(function () {
      void chrome.runtime.lastError; // <--- The fix for the annoying error
      port = null;
      if (!retried) { retried = true; setTimeout(connect, 5000); }
    });
    send("extension.register", {
      version: chrome.runtime.getManifest().version,
      channel: CHANNEL,
    });
  }

  try { if (chrome.runtime.onStartup) chrome.runtime.onStartup.addListener(connect); } catch (e) {}
  try { connect(); } catch (e) {}
})();