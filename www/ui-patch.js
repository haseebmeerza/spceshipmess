/* Spice Ship - UI update: visible bottom buttons, one-screen Home (no scroll),
   compact bold ayah, logo watermark on Home, auto meal prices, full version footer, one-tap User / Admin login.
   Loaded after the main script (injected by .github/workflows/pages.yml). */
(function () {
  var PATTERN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23b8a56a' stroke-width='.8' opacity='.38'%3E%3Cpath d='M32 5l6 21 21 6-21 6-6 21-6-21-21-6 21-6z'/%3E%3Ccircle cx='32' cy='32' r='9'/%3E%3C/g%3E%3C/svg%3E\")";
  var css = [
    /* smoothness */
    'html,body{overflow-x:hidden}',
    '@keyframes slR{from{opacity:0;transform:translateX(36px)}to{opacity:1;transform:none}}',
    '@keyframes slL{from{opacity:0;transform:translateX(-36px)}to{opacity:1;transform:none}}',
    '#appContent.sl-r{animation:slR .34s cubic-bezier(.22,.8,.25,1)}',
    '#appContent.sl-l{animation:slL .34s cubic-bezier(.22,.8,.25,1)}',
    '@keyframes fadeIn{from{opacity:0}to{opacity:1}}',
    '@keyframes popIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}',
    '.modal.open{animation:fadeIn .2s ease}',
    '.modal.open .modal-content{animation:popIn .28s cubic-bezier(.2,.9,.3,1.15)}',
    'button{-webkit-tap-highlight-color:transparent}',
    '.hf-btn,.btn-sm,.btn-add,.btn-sync,.btn-save{transition:transform .12s ease,filter .12s ease}',
    '.hf-btn:active,.btn-sm:active,.btn-add:active,.btn-sync:active,.btn-save:active{transform:scale(.96)}',
    /* floating bottom bar: SQUARE coloured buttons */
    '.bottom-wrapper{background:linear-gradient(to top,var(--bg) 64%,rgba(243,244,246,0))!important;border-top:none!important;padding:16px 10px calc(2px + env(safe-area-inset-bottom,0px))!important;pointer-events:none}',
    '.bottom-wrapper nav,.bottom-wrapper footer{pointer-events:auto}',
    'nav{height:60px!important;background:transparent!important;padding:0!important;gap:5px!important;overflow:visible}',
    '#tab-home{--c:#b91c1c}#tab-current{--c:#15803d}#tab-renew{--c:#c2410c}#tab-all{--c:#1d4ed8}#tab-pnl{--c:#7e22ce}',
    'nav button{background:var(--c)!important;opacity:.8!important;filter:brightness(.82)!important;border-radius:6px!important;color:#fff!important;font-size:11.5px!important;font-weight:800!important;text-shadow:0 1px 3px rgba(0,0,0,.7);letter-spacing:.2px;box-shadow:0 6px 14px rgba(0,0,0,.28)!important;transition:transform .3s cubic-bezier(.34,1.4,.5,1),opacity .25s ease,filter .25s ease,box-shadow .25s ease}',
    'nav button>span:first-child{transition:transform .3s cubic-bezier(.34,1.4,.5,1)}',
    'nav button.active{opacity:1!important;filter:none!important;transform:translateY(-5px);box-shadow:inset 0 -5px 0 #facc15,0 10px 18px rgba(0,0,0,.35)!important}',
    'nav button.active>span:first-child{transform:scale(1.12)}',
    '.nav-badge{z-index:2;top:5px!important;right:16%!important}',
    '.btn-sync{background:rgba(0,0,0,.28)!important;color:#fff!important;font-weight:700!important;border-color:rgba(255,255,255,.55)!important}',
    /* footer */
    'footer{background:transparent!important;color:#6b7280!important;padding:7px 4px 1px!important;line-height:1.35!important}',
    'footer span,.login-footer span{white-space:normal!important;text-align:left;font-size:10px!important;line-height:1.4}',
    'footer span{color:#6b7280}',
    'footer a{color:#1d4ed8!important}',
    '.login-footer{left:0;right:0;justify-content:center!important;padding:0 12px}',
    '.login-footer a{color:#fde68a;text-decoration:none}',
    /* login: User / Admin switch */
    '.lg-switch{display:flex;gap:8px;margin-bottom:12px}',
    '.lg-switch button{flex:1;padding:10px 4px;border-radius:8px;border:2px solid #d1d5db;background:#f9fafb;font-weight:800;font-size:13px;color:#374151;cursor:pointer}',
    '.lg-switch button.on{background:#b91c1c;border-color:#b91c1c;color:#fff}',
    /* logo: transparent, no white box, no circle (white background is removed in the browser, see cleanLogo) */
    'html:not(.logo-ready) .login-logo,html:not(.logo-ready) .header-logo{visibility:hidden}',
    '.login-logo,.header-logo{background:transparent!important;border:none!important;border-radius:0!important;object-fit:contain!important}',
    '.login-logo{width:130px!important;height:130px!important;margin:-6px auto 4px!important}',
    '.header-logo{width:44px!important;height:44px!important}',
    /* watermark: the restaurant logo on every screen */
    '#homeWm{display:none;position:fixed;top:48px;left:0;right:0;bottom:0;z-index:5;pointer-events:none;background:center center/min(86vw,520px) auto no-repeat;opacity:.07}',
    'html.logo-ready #homeWm{display:block}',
    /* Home */
    'body.home-fit{overflow:hidden}',
    '.hf-wrap{position:relative;z-index:1;display:flex;flex-direction:column;gap:10px;overflow:hidden}',
    '.hf-date{flex-shrink:0;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:6px;padding:2px 4px;color:#1f2937;white-space:nowrap}',
    '.hf-date b{display:block;font-size:12px;font-weight:800;line-height:1.25}',
    '.hf-date small{display:block;font-size:10px;color:#6b7280;font-weight:600;line-height:1.3}',
    '.hd-l,.hd-r{display:flex;align-items:center;gap:6px}',
    '.hd-l svg,.hd-r svg{flex-shrink:0;color:#6b7280}',
    '.hd-c{text-align:center}',
    '.hd-r{justify-content:flex-end}',
    '@media (max-width:392px){.hf-date{gap:4px}.hf-date b{font-size:11px}.hf-date small{font-size:9.5px}.hd-l svg{display:none}.hd-r svg{width:15px;height:15px}.hd-r{gap:3px}}',
    '.hf-ayat{flex:0 0 auto;overflow:hidden;margin:0!important;display:flex;flex-direction:column;background:' + 'var(--pat),linear-gradient(180deg,#fdfbf4,#f7f2e3)!important;border:1.5px solid #d9cfae!important;border-radius:18px!important;padding:9px 14px 8px!important;box-shadow:0 3px 12px rgba(120,95,30,.12)}',
    '.hf-ayat h3{flex-shrink:0;justify-content:center!important;gap:5px;font-size:12px!important;color:#1f2937!important;margin-bottom:2px!important;letter-spacing:.2px}',
    '.hf-ayat h3 svg{color:#374151}',
    '.hf-ayat .hf-ayat-body{flex:0 0 auto;display:flex;flex-direction:column;justify-content:center}',
    '.hf-ayat .ayat-ar{font-size:calc(25px*var(--k,1));font-weight:700;line-height:1.75;text-align:center;color:#111827}',
    '.hf-ayat .ayat-ur{font-size:calc(14.5px*var(--k,1));font-weight:700;line-height:1.9;text-align:center;color:#111827;margin-top:2px;padding-top:2px}',
    '.hf-ayat .ayat-ref{flex-shrink:0;color:#6b7280!important;font-size:10.5px!important;margin-top:2px!important}',
    '.hf-next{flex-shrink:0;background:linear-gradient(180deg,#fffefb,#fbf8ee);border:1.5px solid #d9cfae;border-radius:18px;padding:9px 10px 8px;text-align:center;box-shadow:0 3px 12px rgba(120,95,30,.12)}',
    '.hf-label{font-size:11px;color:#1f2937;font-weight:700}',
    '.hf-name{font-size:21px;font-weight:800;color:#111827;margin-top:1px;line-height:1.25}',
    '.hf-time{font-size:31px;font-weight:900;color:#111827;line-height:1.1}',
    '.hf-cd{font-size:12.5px;color:#4b5563;font-weight:600}',
    '.tl{position:relative;display:flex;margin-top:9px;padding-top:0}',
    '.tl-line{position:absolute;left:8.333%;right:8.333%;top:4px;height:2px;background:#d8d2bd;border-radius:2px}',
    '.tl-fill{height:100%;background:#1f6b45;border-radius:2px;transition:width .6s ease}',
    '.tl-i{position:relative;flex:1;text-align:center}',
    '.tl-dot{display:block;width:10px;height:10px;margin:0 auto 4px;border-radius:3px;background:#fff;border:2px solid #9ca3af;box-sizing:border-box}',
    '.tl-i.done .tl-dot{background:#1f6b45;border-color:#1f6b45}',
    '.tl-i.next .tl-dot{background:#fff;border-color:#1f6b45;box-shadow:0 0 0 3px rgba(31,107,69,.25);transform:scale(1.3)}',
    '.tl-n{font-size:11px;font-weight:800;color:#111827}',
    '.tl-t{font-size:10px;font-weight:600;color:#6b7280;white-space:nowrap}',
    '.tl-i.done .tl-n{color:#6b7280}',
    '.tl-i.next .tl-n,.tl-i.next .tl-t{color:#1f6b45;font-weight:800}',
    '.hf-update{flex-shrink:0;border:none;border-radius:12px;padding:9px 12px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;font-size:13px;font-weight:800;text-align:center;cursor:pointer;box-shadow:0 4px 10px rgba(217,119,6,.35)}',
    '.v-up{color:#d97706;font-weight:800}',
    '.hf-actions{flex-shrink:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}',
    '.hf-btn{border:none;border-radius:999px;height:54px;font-size:16px;font-weight:700;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 6px 14px rgba(0,0,0,.22)}',
    '.hf-add{background:linear-gradient(135deg,#1f6b45,#134e32)}',
    '.hf-out{background:linear-gradient(135deg,#8c1b35,#6b1028)}'
  ].join('\n').replace('var(--pat)', PATTERN);
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var wm = document.createElement('div'); wm.id = 'homeWm'; document.body.appendChild(wm);

  /* ---------- logo: remove the white background (flood-fill from the edges), crop, then use everywhere ---------- */
  function applyLogo(url) {
    document.querySelectorAll('.login-logo,.header-logo').forEach(function (im) { im.src = url; });
    if (url !== 'logo.png') wm.style.backgroundImage = 'url(' + url + ')';
    document.documentElement.classList.add('logo-ready');
  }
  function cleanLogo() {
    var img = new Image();
    img.onerror = function () { document.documentElement.classList.add('logo-ready'); };
    img.onload = function () {
      try {
        var w = img.naturalWidth, h = img.naturalHeight;
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var x = c.getContext('2d'); x.drawImage(img, 0, 0);
        var d = x.getImageData(0, 0, w, h), a = d.data, N = w * h;
        function bg(p) { var i = p * 4; return a[i + 3] < 12 || (a[i] > 226 && a[i + 1] > 226 && a[i + 2] > 226); }
        var seen = new Uint8Array(N), stack = [], p, q, k;
        for (k = 0; k < w; k++) { stack.push(k, (h - 1) * w + k); }
        for (k = 0; k < h; k++) { stack.push(k * w, k * w + w - 1); }
        while (stack.length) {
          p = stack.pop();
          if (seen[p] || !bg(p)) continue;
          seen[p] = 1;
          var px = p % w;
          if (px > 0) stack.push(p - 1);
          if (px < w - 1) stack.push(p + 1);
          if (p >= w) stack.push(p - w);
          if (p < N - w) stack.push(p + w);
        }
        /* soften the edge: pixels touching the removed area that are still pale become half transparent */
        var edge = [];
        for (p = 0; p < N; p++) {
          if (seen[p]) continue;
          var xx = p % w, near = (xx > 0 && seen[p - 1]) || (xx < w - 1 && seen[p + 1]) || (p >= w && seen[p - w]) || (p < N - w && seen[p + w]);
          if (near) edge.push(p);
        }
        for (k = 0; k < edge.length; k++) {
          q = edge[k] * 4;
          var pale = (a[q] + a[q + 1] + a[q + 2]) / 3;
          if (pale > 200) a[q + 3] = Math.max(0, Math.round(a[q + 3] * (255 - pale) / 55));
        }
        var minX = w, minY = h, maxX = 0, maxY = 0;
        for (p = 0; p < N; p++) {
          if (seen[p]) { a[p * 4 + 3] = 0; continue; }
          if (a[p * 4 + 3] > 20) {
            var X = p % w, Y = (p - X) / w;
            if (X < minX) minX = X; if (X > maxX) maxX = X; if (Y < minY) minY = Y; if (Y > maxY) maxY = Y;
          }
        }
        if (maxX <= minX || maxY <= minY) throw new Error('empty');
        x.putImageData(d, 0, 0);
        var cw = maxX - minX + 1, ch = maxY - minY + 1, o = document.createElement('canvas');
        o.width = cw; o.height = ch;
        o.getContext('2d').drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
        applyLogo(o.toDataURL('image/png'));
      } catch (e) { document.documentElement.classList.add('logo-ready'); }
    };
    img.src = 'logo.png';
  }

  /* ---------- versions: installed APK vs latest GitHub release, shown in footer + update notice on Home ---------- */
  var REPO = 'haseebmeerza/spceshipmess';
  var installed = null;   /* {version, build} - the APK installed on this phone (only inside the Android app) */
  var latest = null;      /* {tag, url} - newest APK release on GitHub */
  var webDate = null;     /* ISO date of the last change to the live web files */
  var shownUpd = false;
  function vParts(v) { return String(v || '').replace(/^v/i, '').split('.').map(function (n) { return parseInt(n, 10) || 0; }); }
  function vCmp(a, b) {
    var x = vParts(a), y = vParts(b), n = Math.max(x.length, y.length), i, d;
    for (i = 0; i < n; i++) { d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0 ? -1 : 1; }
    return 0;
  }
  function updateAvailable() { return !!(installed && latest && vCmp(installed.version, latest.tag) < 0); }
  function stamp(iso) {
    var d = new Date(iso); if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function verLine() {
    if (installed) {
      if (updateAvailable()) return 'App v' + installed.version + ' <span class="v-up">\u2192 v' + latest.tag + ' available</span>';
      return 'App v' + installed.version + (latest ? ' \u2713 latest' : '');
    }
    return latest ? 'Web v' + latest.tag : 'Web app';
  }
  function setFooter() {
    var upd = webDate ? 'Updated ' + stamp(webDate) + ' \u00B7 ' : '';
    document.querySelectorAll('footer > span, .login-footer > span').forEach(function (s) {
      s.innerHTML = 'Spice Ship Mess Control \u00B7 ' + verLine() +
        '<br>' + upd + 'Dev: Haseeb Mirza <a href="tel:+971507256801">+971507256801</a>';
    });
  }
  function versionUI() {
    setFooter();
    var u = updateAvailable();
    if (u !== shownUpd) {
      shownUpd = u;
      if (typeof currentTab !== 'undefined' && currentTab === 'home' && typeof loadState !== 'undefined' && loadState === 'ok') window.render();
    }
  }
  window.openUpdate = function () { if (latest && latest.url) window.open(latest.url, '_blank'); };
  function loadVersionInfo() {
    var KEY = 'spice_ver_cache', c = null;
    try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (c) { latest = c.latest || latest; webDate = c.webDate || webDate; versionUI(); }
    if (c && Date.now() - c.t < 10 * 60 * 1000) return;
    function j(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
    Promise.all([
      j('https://api.github.com/repos/' + REPO + '/releases/latest'),
      j('https://api.github.com/repos/' + REPO + '/commits?path=www&per_page=1')
    ]).then(function (r) {
      var rel = r[0], cm = r[1];
      if (rel && rel.tag_name) {
        var apk = (rel.assets || []).filter(function (x) { return /\.apk$/i.test(x.name); })[0];
        latest = { tag: String(rel.tag_name).replace(/^v/i, ''), url: apk ? apk.browser_download_url : rel.html_url };
      }
      if (cm && cm[0] && cm[0].commit && cm[0].commit.committer) webDate = cm[0].commit.committer.date;
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), latest: latest, webDate: webDate })); } catch (e) {}
      versionUI();
    });
  }
  function fixFooter() {
    setFooter();
    try {
      var cap = window.Capacitor, A = cap && cap.Plugins && cap.Plugins.App;
      if (A && A.getInfo) {
        A.getInfo().then(function (i) { if (i && i.version) { installed = { version: String(i.version), build: i.build }; versionUI(); } }).catch(function () {});
      }
    } catch (e) {}
    loadVersionInfo();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) loadVersionInfo(); });

  /* ---------- login: User = spiceship / spiceship (saved), Admin = name filled, password typed ---------- */
  function savedMode() { try { return localStorage.getItem('spice_login_mode') === 'admin' ? 'admin' : 'user'; } catch (e) { return 'user'; } }
  function setLoginMode(m, save) {
    var u = document.getElementById('loginUser'), p = document.getElementById('loginPass');
    if (!u || !p) return;
    if (save) { try { localStorage.setItem('spice_login_mode', m); } catch (e) {} }
    document.getElementById('lgUser').classList.toggle('on', m === 'user');
    document.getElementById('lgAdmin').classList.toggle('on', m === 'admin');
    if (m === 'user') { u.value = 'spiceship'; p.value = 'spiceship'; }
    else {
      u.value = 'admin'; p.value = '';
      var ls = document.getElementById('loginScreen');
      if (ls && ls.style.display !== 'none') setTimeout(function () { p.focus(); }, 60);
    }
  }
  function buildLoginSwitch() {
    var form = document.querySelector('#loginScreen form');
    if (!form || document.getElementById('lgUser')) return;
    var sw = document.createElement('div'); sw.className = 'lg-switch';
    sw.innerHTML = '<button type="button" id="lgUser">\uD83D\uDC64 User</button><button type="button" id="lgAdmin">\uD83D\uDD11 Admin</button>';
    form.parentNode.insertBefore(sw, form);
    document.getElementById('lgUser').onclick = function () { setLoginMode('user', true); };
    document.getElementById('lgAdmin').onclick = function () { setLoginMode('admin', true); };
    setLoginMode(savedMode(), false);
  }
  var origLogout = window.logoutApp;
  window.logoutApp = function () { origLogout(); setLoginMode(savedMode(), false); };

  /* ---------- layout helpers ---------- */
  function fixPad() {
    var bw = document.querySelector('.bottom-wrapper');
    if (bw) document.body.style.paddingBottom = (bw.offsetHeight + 10) + 'px';
  }
  function sizeHome() {
    var w = document.querySelector('.hf-wrap'); if (!w) return;
    var bw = document.querySelector('.bottom-wrapper');
    w.style.height = Math.max(240, window.innerHeight - 54 - (bw ? bw.offsetHeight : 90) - 22) + 'px';
  }
  /* the ayah box is only as tall as its text; shrink the text only if it would push the buttons off screen */
  function fitAyat() {
    var box = document.getElementById('ayatBox'); if (!box) return;
    var wrap = box.parentNode, kids = wrap.children, used = 0, i;
    for (i = 0; i < kids.length; i++) { if (kids[i] !== box) used += kids[i].offsetHeight; }
    var room = wrap.clientHeight - used - 10 * (kids.length - 1);
    var k = 1; box.style.setProperty('--k', k);
    while (box.offsetHeight > room && k > 0.55) { k -= 0.05; box.style.setProperty('--k', k.toFixed(2)); }
  }

  /* ---------- smooth screen change between tabs ---------- */
  var TABS = ['home', 'current', 'renew', 'all', 'pnl'];
  var origSwitch = window.switchTab;
  window.switchTab = function (tab) {
    var from = TABS.indexOf(currentTab), to = TABS.indexOf(tab);
    origSwitch(tab);
    var c = document.getElementById('appContent');
    if (c && from !== to) {
      c.classList.remove('sl-r', 'sl-l');
      void c.offsetWidth;
      c.classList.add(to > from ? 'sl-r' : 'sl-l');
    }
  };

  var origRender = window.render;
  window.render = function () {
    document.body.classList.toggle('home-fit', currentTab === 'home' && loadState === 'ok');
    origRender();
    fixPad();
  };

  var IC_CAL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>';
  var IC_PIN = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  var IC_BOOK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5.5c3-1.4 6-1.4 9 .6 3-2 6-2 9-.6V19c-3-1.4-6-1.4-9 .6-3-2-6-2-9-.6z"/><path d="M12 6v13.6"/></svg>';
  var HIJRI_MONTHS = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function hijriText() {
    try {
      var parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(new Date()), o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var m = parseInt(o.month, 10), d = parseInt(o.day, 10), y = parseInt(o.year, 10);
      if (!m || !d || !y || !HIJRI_MONTHS[m - 1]) return null;
      return { top: d + ' ' + HIJRI_MONTHS[m - 1], sub: y + ' AH' };
    } catch (e) { return null; }
  }

  window.renderHome = function (container) {
    document.getElementById('searchInput').style.display = 'none';
    var now = new Date(), hj = hijriText();
    container.innerHTML =
      '<div class="hf-wrap">' +
        '<div class="hf-date">' +
          '<div class="hd-l">' + IC_CAL + '<div><b>' + DAYS[now.getDay()] + ', ' + todayDDMMYYYY() + '</b><small>' + now.getDate() + ' ' + MONTHS[now.getMonth()] + ' ' + now.getFullYear() + '</small></div></div>' +
          '<div class="hd-c">' + (hj ? '<b>' + hj.top + '</b><small>' + hj.sub + '</small>' : '') + '</div>' +
          '<div class="hd-r">' + IC_PIN + '<div><b>Ajman,</b><small>UAE</small></div></div>' +
        '</div>' +
        (updateAvailable() ? '<button class="hf-update" onclick="openUpdate()">\u2B06 New app v' + latest.tag + ' available \u2013 tap to update</button>' : '') +
        '<div class="home-box hf-ayat" id="ayatBox"></div>' +
        '<div class="hf-next" id="prayerBox"></div>' +
        '<div class="hf-actions">' +
          '<button class="hf-btn hf-add" onclick="openModal()"><span style="font-size:22px;line-height:1;font-weight:400">+</span> Add New Client</button>' +
          '<button class="hf-btn hf-out" onclick="logoutApp()">Logout</button>' +
        '</div>' +
      '</div>';
    sizeHome(); drawAyat(); drawPrayer(); fitAyat();
  };

  window.drawAyat = function () {
    var box = document.getElementById('ayatBox'); if (!box) return;
    var head = '<h3>' + IC_BOOK + ' Today\'s Ayat</h3>';
    var ay = homeData && homeData.ayat;
    if (!ay || !ay.length) { box.innerHTML = head + '<div class="ayat-msg">Today\'s ayat is not available yet. Tap Sync to refresh.</div>'; return; }
    var a = ay[0];
    box.innerHTML = head + '<div class="hf-ayat-body">' +
      '<div class="ayat-ar">' + esc(a.ar) + ' \uFD3F' + toUrduDigits(a.n) + '\uFD3E</div>' +
      '<div class="ayat-ur">' + esc(a.ur) + '</div></div>' +
      '<div class="ayat-ref">\u0633\u0648\u0631\u06C1 \u064A\u0670\u0633\u060C 36 : ' + toUrduDigits(a.n) + ' &nbsp;|&nbsp; \u0639\u0631\u0641\u0627\u0646 \u0627\u0644\u0642\u0631\u0622\u0646</div>';
  };

  /* upcoming prayer + timeline of all six times */
  window.drawPrayer = function () {
    var box = document.getElementById('prayerBox'); if (!box) return;
    var now = new Date();
    var pr = homeData && homeData.prayer;
    if (homeData && homeData.date !== localISO(now) && Date.now() - lastTry > 60000) { loadFromSheet(false); }
    var t = pr && timesToDates(now, pr.today);
    if (!t) { box.innerHTML = '<div class="hf-label">Prayer time not available yet</div><div class="hf-cd">Tap Sync to refresh</div>'; return; }
    var six = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    var order = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    var key = order.find(function (k) { return t[k] > now; });
    var when = key ? t[key] : null, label = key;
    if (!key) {
      var tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      var tt = timesToDates(tom, pr.tomorrow);
      key = 'Fajr'; label = 'Fajr (tomorrow)'; when = tt ? tt.Fajr : null;
    }
    var cd = '';
    if (when) {
      var mins = Math.max(0, Math.round((when - now) / 60000));
      cd = (mins >= 60 ? Math.floor(mins / 60) + 'h ' : '') + (mins % 60) + 'm left';
    }
    /* how far along the timeline we are right now */
    var j = -1, i;
    for (i = 0; i < 6; i++) { if (t[six[i]] <= now) j = i; }
    var fill = 0;
    if (j >= 5) fill = 100;
    else if (j >= 0) fill = (j + (now - t[six[j]]) / (t[six[j + 1]] - t[six[j]])) / 5 * 100;
    var items = six.map(function (k, idx) {
      var cls = (k === key) ? 'next' : (t[k] <= now ? 'done' : '');
      return '<div class="tl-i ' + cls + '"><span class="tl-dot"></span><div class="tl-n">' + k + '</div><div class="tl-t">' + fmt12(t[k]) + '</div></div>';
    }).join('');
    box.innerHTML =
      '<div class="hf-label">\uD83D\uDD4C Upcoming prayer \u00B7 Ajman \u00B7 ' + DAYS[now.getDay()] + ' ' + todayDDMMYYYY() + '</div>' +
      '<div class="hf-name">' + label + '</div>' +
      '<div class="hf-time">' + (when ? fmt12(when) : '--') + '</div>' +
      '<div class="hf-cd">' + cd + '</div>' +
      '<div class="tl"><div class="tl-line"><div class="tl-fill" style="width:' + fill.toFixed(1) + '%"></div></div>' + items + '</div>';
  };

  /* ---------- meal prices: filled when the meal plan / service type is chosen, still editable ---------- */
  var PRICES = {
    'Table Service': { '1 Time': 160, '2 Times': 280 },
    'Delivery':      { '1 Time': 180, '2 Times': 320 }
  };
  function autoPrice() {
    var s = document.getElementById('serviceType'), m = document.getElementById('mealTime'), r = document.getElementById('rate');
    if (!s || !m || !r) return;
    var p = (PRICES[s.value] || {})[m.value];
    if (p !== undefined) r.value = p;
  }
  ['mealTime', 'serviceType'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('change', autoPrice);
  });
  var origOpenModal = window.openModal;
  if (typeof origOpenModal === 'function') {
    window.openModal = function (id) {
      origOpenModal.apply(this, arguments);
      if (!id) autoPrice();          /* new client only: an existing client keeps its saved price */
    };
  }

  buildLoginSwitch(); fixFooter(); fixPad(); cleanLogo();
  window.addEventListener('resize', function () { fixPad(); sizeHome(); fitAyat(); });
})();
