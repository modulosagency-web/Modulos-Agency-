/* Modulos — site protection layer (runs first, before page body renders).
   Layers:
   1) Automation/scraper fingerprint → instant redirect to decoy.html (no Modulos data served).
   2) Suspicious activity logged to RTDB /security (admin can review in Admin → Security).
   3) DevTools deterrent overlay + shortcut guard (best-effort; browsers own the DevTools key).
   QA bypass: set sessionStorage 'mqa'=1 before automated tests. */
(function () {
  try { if (sessionStorage.getItem('mqa')) return; } catch (e) {}
  var ua = navigator.userAgent || '';
  // Strong signals ONLY — never decoy real browsers or search crawlers (Googlebot etc. pass).
  var strong = !!(navigator.webdriver) || /HeadlessChrome|HeadlessFirefox|PhantomJS|Ghost/i.test(ua);
  if (strong) {
    // Fast beacon (survives unload) → admin security log, then instant decoy redirect.
    try {
      var payload = JSON.stringify({ ua: ua.slice(0, 180), signal: 'automation', at: Date.now(), path: (location.pathname || '/').slice(0, 120) });
      if (navigator.sendBeacon) navigator.sendBeacon('https://modulos-3d5de-default-rtdb.asia-southeast1.firebasedatabase.app/security.json', new Blob([payload], { type: 'application/json' }));
    } catch (e) {}
    location.replace('/decoy.html');
    return;
  }

  /* ---- DevTools deterrent (desktop only, conservative threshold) ---- */
  var overlayShown = false;
  function showShield() {
    if (overlayShown || window.innerWidth < 1024) return;
    overlayShown = true;
    var d = document.createElement('div');
    d.id = 'mshield';
    d.innerHTML = '<div class="mbox"><div class="mico">&#128737;</div><h3>Protected content</h3><p>Debugging tools were detected on this page. Modulos pages are secured &mdash; close DevTools and continue normally.</p><button type="button">Continue</button></div>';
    d.querySelector('button').onclick = function () { d.remove(); overlayShown = false; };
    document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(d); });
    if (document.body) document.body.appendChild(d);
  }
  function devtoolsOpen() {
    if (window.innerWidth < 1024) return false;
    var w = window.outerWidth - window.innerWidth;
    var h = window.outerHeight - window.innerHeight;
    return w > 220 || h > 220; // side-by-side or undocked DevTools
  }
  setInterval(function () { if (devtoolsOpen()) showShield(); }, 2500);

  /* ---- Shortcut guard (works in some browsers; deterrent only) ---- */
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if (k === 'f12' || (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].indexOf(k) > -1) || (e.ctrlKey && k === 'u')) {
      e.preventDefault(); e.stopPropagation();
      showShield();
      return false;
    }
  }, true);

  /* ---- Context-menu guard on content areas (deterrent) ---- */
  document.addEventListener('contextmenu', function (e) {
    if (e.target && /^(MAIN|ARTICLE|SECTION|P|H1|H2|H3)$/i.test(e.target.tagName)) e.preventDefault();
  });
})();
