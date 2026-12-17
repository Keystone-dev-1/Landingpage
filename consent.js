/* Fairwall AI · Cookie consent manager
   Plain JavaScript, no framework, loaded on every page so the banner is in place before anything
   optional runs. Stores the choice in localStorage under the same key as the old React banner, so
   visitors who already chose are not asked again.
   Categories: "necessary" (always on, stores only this choice) and "statistics" (Google Analytics 4).
   analytics.js only loads Google's script once window.fwConsent.statistics is true.
   Re-open from any page with window.openCookieSettings(). */
(function () {
  var KEY = 'fairwall.cookie.consent.v1';
  var VERSION = 1;

  function read() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      return s && s.version === VERSION ? s : null;
    } catch (e) { return null; }
  }
  function write(statistics) {
    var rec = { version: VERSION, necessary: true, analytics: !!statistics, date: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
    return rec;
  }
  function apply(rec) {
    window.fwConsent = { decided: !!rec, statistics: !!(rec && rec.analytics) };
    if (window.setAnalyticsConsent) window.setAnalyticsConsent(window.fwConsent.statistics);
    try { document.dispatchEvent(new CustomEvent('fw:consent', { detail: window.fwConsent })); } catch (e) {}
  }

  var saved = read();
  window.fwConsent = { decided: !!saved, statistics: !!(saved && saved.analytics) };

  var TXT = {
    en: {
      title: 'Cookies & privacy',
      body: 'We use strictly necessary storage to remember this choice. With your consent we also use Google Analytics to understand how the site is used. You can change your choice at any time under “Cookie settings” in the footer. Details in our ',
      privacy: 'privacy policy', end: '.',
      acceptAll: 'Accept all', rejectAll: 'Only necessary', manage: 'Settings', save: 'Save choice',
      necessary: 'Strictly necessary', necessaryD: 'Stores your cookie choice in this browser. No tracking.', always: 'Always on',
      stats: 'Statistics', statsD: 'Google Analytics 4 (Google Ireland Ltd.). Page views and visit duration; IP addresses are not stored. Loaded only after consent.',
      privacyUrl: '/privacy#en'
    },
    de: {
      title: 'Cookies & Datenschutz',
      body: 'Wir verwenden technisch notwendige Speicherung, um diese Auswahl zu merken. Mit Ihrer Einwilligung nutzen wir zusätzlich Google Analytics, um zu verstehen, wie die Website genutzt wird. Sie können Ihre Auswahl jederzeit unter „Cookie-Einstellungen“ im Footer ändern. Details in unserer ',
      privacy: 'Datenschutzerklärung', end: '.',
      acceptAll: 'Alle akzeptieren', rejectAll: 'Nur notwendige', manage: 'Einstellungen', save: 'Auswahl speichern',
      necessary: 'Technisch notwendig', necessaryD: 'Speichert Ihre Cookie-Auswahl in diesem Browser. Kein Tracking.', always: 'Immer aktiv',
      stats: 'Statistik', statsD: 'Google Analytics 4 (Google Ireland Ltd.). Seitenaufrufe und Verweildauer; IP-Adressen werden nicht gespeichert. Wird erst nach Einwilligung geladen.',
      privacyUrl: '/privacy#de'
    }
  };
  function lang() {
    var l = (document.body && document.body.dataset.active) || window.SITE_LANG || document.documentElement.lang || 'en';
    return String(l).toLowerCase().indexOf('de') === 0 ? 'de' : 'en';
  }

  var CSS =
    '#fw-cc [hidden]{display:none!important}' +
    '#fw-cc{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;justify-content:center;padding:0 16px 16px;pointer-events:none;font-family:var(--font-body,system-ui,sans-serif)}' +
    '#fw-cc .box{pointer-events:auto;width:100%;max-width:760px;background:#080e19;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.38);padding:22px 24px}' +
    '#fw-cc h2{font-family:var(--font-display,system-ui,sans-serif);font-weight:800;font-size:17px;margin:0 0 8px;letter-spacing:-.01em;color:#fff}' +
    '#fw-cc p{margin:0 0 16px;font-size:14px;line-height:1.6;color:#aab6c4}' +
    '#fw-cc a{color:#4fe3ba;text-decoration:underline}' +
    '#fw-cc .cats{display:flex;flex-direction:column;gap:10px;margin:0 0 18px}' +
    '#fw-cc .cat{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;background:rgba(255,255,255,.05);border-radius:10px;padding:12px 14px}' +
    '#fw-cc .cat b{display:block;font-size:13px;margin-bottom:2px}#fw-cc .cat span{display:block;font-size:12px;line-height:1.5;color:#aab6c4}' +
    '#fw-cc .on{font-size:12px;font-weight:700;color:#20c992;white-space:nowrap;padding-top:2px}' +
    '#fw-cc input{width:18px;height:18px;accent-color:#1fd8a4;margin-top:2px;flex:none}' +
    '#fw-cc .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}' +
    '#fw-cc button{font:inherit;font-weight:700;font-size:14px;padding:11px 20px;border-radius:10px;cursor:pointer;border:0;white-space:nowrap}' +
    '#fw-cc .b1{background:#1fd8a4;color:#080e19}#fw-cc .b1:hover{background:#4fe3ba}' +
    '#fw-cc .b2{background:transparent;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}#fw-cc .b2:hover{box-shadow:inset 0 0 0 1px #fff}' +
    '#fw-cc .b3{background:transparent;color:#4fe3ba;padding:11px 8px}' +
    '#fw-cc button:focus-visible,#fw-cc a:focus-visible,#fw-cc input:focus-visible{outline:2px solid #6aa4f8;outline-offset:2px}' +
    '@media (max-width:560px){#fw-cc .box{padding:18px}#fw-cc .row button{flex:1 1 auto}}';

  var root = null;
  function close() { if (root) { root.remove(); root = null; } }

  function open(showPanel) {
    close();
    var T = TXT[lang()];
    var cur = read();
    if (!document.getElementById('fw-cc-css')) {
      var st = document.createElement('style'); st.id = 'fw-cc-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    root = document.createElement('div');
    root.id = 'fw-cc';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'false');
    root.setAttribute('aria-labelledby', 'fw-cc-t');
    root.innerHTML =
      '<div class="box">' +
      '<h2 id="fw-cc-t"></h2><p><span class="tx"></span><a class="pl"></a><span class="end"></span></p>' +
      '<div class="cats"' + (showPanel ? '' : ' hidden') + '>' +
        '<div class="cat"><div><b class="n1"></b><span class="d1"></span></div><span class="on"></span></div>' +
        '<label class="cat"><div><b class="n2"></b><span class="d2"></span></div><input type="checkbox" class="cb"></label>' +
      '</div>' +
      '<div class="row"><button type="button" class="b1 all"></button><button type="button" class="b2 none"></button><button type="button" class="b3 more"></button></div>' +
      '</div>';
    var q = function (s) { return root.querySelector(s); };
    q('#fw-cc-t').textContent = T.title;
    q('.tx').textContent = T.body;
    q('.pl').textContent = T.privacy; q('.pl').href = T.privacyUrl;
    q('.end').textContent = T.end;
    q('.n1').textContent = T.necessary; q('.d1').textContent = T.necessaryD; q('.on').textContent = T.always;
    q('.n2').textContent = T.stats; q('.d2').textContent = T.statsD;
    q('.cb').checked = !!(cur && cur.analytics);
    q('.all').textContent = T.acceptAll;
    q('.none').textContent = T.rejectAll;
    var more = q('.more');
    var panel = q('.cats');
    function setMore() { more.textContent = panel.hidden ? T.manage : T.save; }
    setMore();
    q('.all').onclick = function () { apply(write(true)); close(); };
    q('.none').onclick = function () { apply(write(false)); close(); };
    more.onclick = function () {
      if (panel.hidden) { panel.hidden = false; setMore(); q('.cb').focus(); }
      else { apply(write(q('.cb').checked)); close(); }
    };
    document.body.appendChild(root);
  }

  window.openCookieSettings = function () { open(true); return false; };

  // Any element with data-cookie-settings opens the panel (footer links on every page).
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (t) { e.preventDefault(); open(true); }
  });

  function boot() { if (!saved) open(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
