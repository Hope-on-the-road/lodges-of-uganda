/* Einwilligung für Google Analytics 4. Auf allen Netzwerk-Websites identisch.
 * Ohne "Erlauben" wird nichts von Google geladen und nichts an Google gesendet.
 * Einbindung: <script src="/consent.js" defer data-ga="G-..." data-privacy="/datenschutz"></script>
 */
(function () {
  var el = document.currentScript;
  if (!el) return;
  var id = el.getAttribute('data-ga');
  var privacy = el.getAttribute('data-privacy');
  var KEY = 'ga-consent';
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000;
  var de = (document.documentElement.lang || '').toLowerCase().indexOf('de') === 0;
  var T = de
    ? { text: 'Dürfen wir Besuche mit Google Analytics messen? Dabei werden Cookies gesetzt und Daten an Google übertragen, auch in die USA.', yes: 'Erlauben', no: 'Ablehnen', more: 'Datenschutz', settings: 'Cookie-Einstellungen', label: 'Einwilligung zur Besuchsmessung' }
    : { text: 'May we measure visits with Google Analytics? This sets cookies and sends data to Google, including to the USA.', yes: 'Allow', no: 'Decline', more: 'Privacy', settings: 'Cookie settings', label: 'Consent for visit measurement' };

  function read() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      return s && Date.now() - s.t < MAX_AGE ? s.v : null;
    } catch (e) { return null; }
  }
  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }

  var loaded = false;
  function load() {
    if (loaded || !id) return;
    loaded = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', id);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  }

  function removeCookies() {
    var parts = location.hostname.split('.');
    var domains = [''];
    for (var i = 0; i < parts.length - 1; i++) domains.push('; domain=.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      domains.forEach(function (d) { document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d; });
    });
  }

  function decide(v) {
    write(v);
    var banner = document.getElementById('ga-consent-banner');
    if (banner) banner.remove();
    if (v === 'yes') return load();
    window['ga-disable-' + id] = true;
    removeCookies();
    if (loaded) location.reload();
  }

  function make(tag, style, text) {
    var n = document.createElement(tag);
    n.style.cssText = style;
    if (text) n.textContent = text;
    return n;
  }
  function privacyLink(style) {
    var a = make('a', style, T.more);
    a.href = privacy;
    return a;
  }

  function showBanner() {
    if (document.getElementById('ga-consent-banner')) return;
    var box = make('div', 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;max-width:560px;margin:0 auto;background:#fff;color:#1a1a1a;border:1px solid #888;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.25);padding:16px;font:14px/1.45 system-ui,sans-serif;text-align:left');
    box.id = 'ga-consent-banner';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T.label);
    var p = make('p', 'margin:0 0 12px', T.text + ' ');
    if (privacy) p.appendChild(privacyLink('color:inherit;text-decoration:underline'));
    var row = make('div', 'display:flex;gap:10px');
    [['no', T.no], ['yes', T.yes]].forEach(function (b) {
      var btn = make('button', 'flex:1;padding:10px;border:1px solid #1a1a1a;border-radius:6px;background:#1a1a1a;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer', b[1]);
      btn.type = 'button';
      btn.setAttribute('data-consent', b[0]);
      btn.addEventListener('click', function () { decide(b[0]); });
      row.appendChild(btn);
    });
    box.appendChild(p);
    box.appendChild(row);
    document.body.appendChild(box);
  }

  function showFooter() {
    var bar = make('div', 'padding:10px;text-align:center;background:#fff;color:#444;font:12px system-ui,sans-serif');
    bar.id = 'ga-consent-footer';
    var btn = make('button', 'background:none;border:0;padding:0;margin:0 8px;color:inherit;font:inherit;text-decoration:underline;cursor:pointer', T.settings);
    btn.type = 'button';
    btn.addEventListener('click', showBanner);
    bar.appendChild(btn);
    if (privacy) bar.appendChild(privacyLink('margin:0 8px;color:inherit;text-decoration:underline'));
    document.body.appendChild(bar);
  }

  if (read() === 'yes') load();
  function start() {
    if (/HeadlessChrome/.test(navigator.userAgent) && !window.__consentTest) return; // Vorrendern beim Build
    showFooter();
    if (read() === null) showBanner();
  }
  // Erst nach "load": React ist dann fertig, die zusätzlichen Elemente stören die Hydration nicht.
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
