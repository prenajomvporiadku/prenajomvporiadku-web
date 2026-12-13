/* Prenájom v poriadku — lišta súhlasu s cookies a Meta Pixel.
   Pixel sa načíta až po kliknutí na „Prijať“. Bez súhlasu sa nič neposiela. */
(function () {
  var PIXEL_ID = '2724349351414973';
  var KEY = 'pvp_suhlas_v1';
  var queue = [];
  var loaded = false;

  function getChoice() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function setChoice(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  function loadPixel() {
    if (loaded || !/^\d{6,20}$/.test(PIXEL_ID)) return;
    loaded = true;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    queue.forEach(function (q) { window.fbq('track', q[0], q[1] || {}); });
    queue = [];
  }

  /* udalosti zo stránky: pvpTrack('Lead'), pvpTrack('InitiateCheckout', {...}) */
  window.pvpTrack = function (name, params) {
    var c = getChoice();
    if (c === 'nie') return false;            /* odmietol: nič */
    if (c === 'ano' && loaded && window.fbq) { window.fbq('track', name, params || {}); return true; }
    queue.push([name, params]);               /* čaká na súhlas alebo na načítanie */
    return c === 'ano';
  };

  function css() {
    var s = document.createElement('style');
    s.textContent =
      '.pvp-cb{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:620px;margin:0 auto;' +
      'background:#FBF8F2;color:#2A2A26;border:1px solid #E4D9C5;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.14);' +
      'padding:18px 20px;font:400 15px/1.5 "DM Sans",system-ui,sans-serif}' +
      '.pvp-cb p{margin:0 0 14px}.pvp-cb a{color:#1F4E4A}' +
      '.pvp-cb .pvp-row{display:flex;gap:10px;flex-wrap:wrap}' +
      '.pvp-cb button{font:700 15px "DM Sans",system-ui,sans-serif;border-radius:6px;padding:11px 20px;cursor:pointer;border:2px solid #1F4E4A}' +
      '.pvp-cb .pvp-yes{background:#1F4E4A;color:#F5EFE3}.pvp-cb .pvp-no{background:transparent;color:#1F4E4A}' +
      '@media (max-width:700px){.pvp-cb{bottom:84px}}';
    document.head.appendChild(s);
  }

  function showBar() {
    if (document.querySelector('.pvp-cb')) return;
    var d = document.createElement('div');
    d.className = 'pvp-cb';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Súhlas s cookies');
    d.innerHTML =
      '<p>Na meranie výkonu reklamy na Facebooku a Instagrame používame cookies (Meta Pixel). ' +
      'Spustíme ich, len ak súhlasíte. <a href="/ochrana-osobnych-udajov#cookies">Viac o cookies</a></p>' +
      '<div class="pvp-row"><button type="button" class="pvp-yes">Prijať</button>' +
      '<button type="button" class="pvp-no">Odmietnuť</button></div>';
    document.body.appendChild(d);
    d.querySelector('.pvp-yes').onclick = function () { setChoice('ano'); d.remove(); loadPixel(); };
    d.querySelector('.pvp-no').onclick = function () { setChoice('nie'); queue = []; d.remove(); };
  }

  window.pvpCookieSettings = function () {
    var was = getChoice();
    try { localStorage.removeItem(KEY); } catch (e) {}
    if (was === 'ano' && loaded) { location.reload(); return; }
    showBar();
  };

  function init() {
    css();
    var c = getChoice();
    if (c === 'ano') loadPixel();
    else if (c !== 'nie') showBar();
    document.querySelectorAll('[data-cookie-settings]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); window.pvpCookieSettings(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
