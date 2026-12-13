/* Modulos — site protection layer v2 (runs first, before page body renders).
   1) Automation/scraper fingerprint → instant redirect to decoy.html (zero Modulos data).
   2) DevTools/inspect detection → FAST kick to decoy (<=600ms scan + debugger-timing + key guard).
   3) Events beaconed to RTDB /security (Admin → Security tab).
   Flags: sessionStorage 'mqa'=1 disables all (QA/tests); window.__MNODEBUG=1 skips debugger probe.
   Note: browsers own DevTools — this is a strong deterrent layer, not an OS-level lock. */
(function () {
  try { if (sessionStorage.getItem('mqa')) return; } catch (e) {}
  var DB = 'https://modulos-3d5de-default-rtdb.asia-southeast1.firebasedatabase.app';
  var ua = navigator.userAgent || '';
  var kicked = false;

  function beacon(signal) {
    try {
      var payload = JSON.stringify({ ua: ua.slice(0, 180), signal: signal, at: Date.now(), path: (location.pathname || '/').slice(0, 120) });
      if (navigator.sendBeacon) navigator.sendBeacon(DB + '/security.json', new Blob([payload], { type: 'application/json' }));
    } catch (e) {}
  }
  function kick(signal) {
    if (kicked) return;
    kicked = true;
    beacon(signal);
    location.replace('/decoy.html');
  }

  /* ---- Layer A: automation fingerprint → instant kick ---- */
  var strong = !!(navigator.webdriver) || /HeadlessChrome|HeadlessFirefox|PhantomJS|Ghost/i.test(ua);
  if (strong) { kick('automation'); return; }

  /* ---- Layer B: DevTools key guard (browsers that allow interception) ---- */
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if (k === 'f12' || (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].indexOf(k) > -1) || (e.ctrlKey && k === 'u')) {
      e.preventDefault(); e.stopPropagation();
      kick('devtools-key');
      return false;
    }
  }, true);

  /* ---- Layer C: fast size-scan (docked DevTools) — zoom-safe via devicePixelRatio baseline ---- */
  var baseDpr = window.devicePixelRatio || 1;
  setInterval(function () {
    if (kicked || window.innerWidth < 1024) return;
    // page zoom changes devicePixelRatio → skip (avoid false kick on zoomed users)
    if (Math.abs((window.devicePixelRatio || 1) - baseDpr) > 0.01) return;
    var w = window.outerWidth - window.innerWidth;
    var h = window.outerHeight - window.innerHeight;
    if (w > 180 || h > 200) kick('devtools-size');   // docked bottom/side
  }, 600);

  /* ---- Layer D: debugger-timing probe (catches undocked DevTools too) ---- */
  if (!window.__MNODEBUG) {
    setInterval(function () {
      if (kicked) return;
      try {
        var t = performance.now();
        (function () { debugger; })();
        if (performance.now() - t > 150) kick('devtools-debugger');
      } catch (e) {}
    }, 1500);
  }

  /* ---- Layer E: right-click menu blocked on content (no menu → nothing to poke) ---- */
  document.addEventListener('contextmenu', function (e) {
    if (e.target && /^(MAIN|ARTICLE|SECTION|P|H1|H2|H3|DIV)$/i.test(e.target.tagName)) e.preventDefault();
  });
})();
