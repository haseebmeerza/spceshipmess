/* Spice Ship - UI update: visible bottom buttons, one-screen Home (no scroll),
   compact bold ayah, logo watermark on Home, auto meal prices, full version footer, one-tap User / Admin login.
   Loaded after the main script (injected by .github/workflows/pages.yml). */
(function () {
  var css = [
    /* bottom buttons */
    'nav button{opacity:1!important;font-size:12.5px!important;font-weight:800!important;color:#fff!important;text-shadow:0 1px 3px rgba(0,0,0,.75);letter-spacing:.2px;filter:brightness(.8)!important}',
    'nav button.active{filter:none!important;box-shadow:inset 0 -5px 0 #facc15!important}',
    '#tab-home{--c:#b91c1c}#tab-current{--c:#15803d}#tab-renew{--c:#c2410c}#tab-all{--c:#1d4ed8}#tab-pnl{--c:#7e22ce}',
    '.btn-sync{background:rgba(0,0,0,.28)!important;color:#fff!important;font-weight:700!important;border-color:rgba(255,255,255,.55)!important}',
    /* footer */
    'footer{padding:5px 8px!important;line-height:1.35!important}',
    'footer span,.login-footer span{white-space:normal!important;text-align:left;font-size:11px!important;line-height:1.4}',
    'footer span{color:#e5e7eb}',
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
    /* Home watermark: the restaurant logo behind the whole Home screen */
    '#homeWm{display:none;position:fixed;top:48px;left:0;right:0;bottom:0;z-index:0;pointer-events:none;background:center center/min(86vw,520px) auto no-repeat;opacity:.2}',
    'body.on-home #homeWm{display:block}',
    /* Home */
    'body.home-fit{overflow:hidden}',
    '.hf-wrap{position:relative;z-index:1;display:flex;flex-direction:column;gap:10px;overflow:hidden}',
    '.hf-ayat{flex:0 0 auto;overflow:hidden;margin:0!important;display:flex;flex-direction:column;background:rgba(255,253,244,.88)!important;border:1.5px solid #e9d8a6!important;border-radius:14px!important;padding:8px 12px!important}',
    '.hf-ayat h3{flex-shrink:0;justify-content:center!important;font-size:12px!important;color:#7f1d1d!important;margin-bottom:2px!important;letter-spacing:.3px}',
    '.hf-ayat .hf-ayat-body{flex:0 0 auto;display:flex;flex-direction:column;justify-content:center}',
    '.hf-ayat .ayat-ar{font-size:calc(24px*var(--k,1));font-weight:700;line-height:1.75;text-align:center;color:#0f3d22}',
    '.hf-ayat .ayat-ur{font-size:calc(13px*var(--k,1));line-height:1.9;text-align:center;color:#4b5563;border-top:1px dashed #e5d9a8;margin-top:2px;padding-top:3px}',
    '.hf-ayat .ayat-ref{flex-shrink:0;color:#a16207!important;font-size:10.5px!important;margin-top:2px!important}',
    '.hf-next{flex-shrink:0;background:rgba(254,242,242,.9);border:2px solid #fecaca;border-radius:12px;padding:8px 10px;text-align:center}',
    '.hf-label{font-size:11px;color:#6b7280;font-weight:700}',
    '.hf-name{font-size:19px;font-weight:800;color:#b91c1c;margin-top:2px}',
    '.hf-time{font-size:28px;font-weight:800;color:#1f2937;line-height:1.15}',
    '.hf-cd{font-size:13px;color:#6b7280;font-weight:600}',
    '.hf-actions{flex-shrink:0;display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.hf-btn{border:none;border-radius:12px;padding:20px 6px;font-size:16px;font-weight:800;color:#fff;cursor:pointer}',
    '.hf-add{background:#15803d}.hf-out{background:#b91c1c}'
  ].join('\n');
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

  /* ---------- footer: FULL real version (read from the installed APK) ---------- */
  function setFooter(ver) {
    document.querySelectorAll('footer > span, .login-footer > span').forEach(function (s) {
      s.innerHTML = 'Spice Ship Mess Control &nbsp;|&nbsp; App v' + ver +
        '<br>Dev: Haseeb Mirza &nbsp;<a href="tel:+971507256801">+971507256801</a>';
    });
  }
  function fixFooter() {
    setFooter((typeof APP_VERSION !== 'undefined') ? APP_VERSION : '1.0');
    try {
      var cap = window.Capacitor, A = cap && cap.Plugins && cap.Plugins.App;
      if (A && A.getInfo) A.getInfo().then(function (i) { if (i && i.version) setFooter(i.version); }).catch(function () {});
    } catch (e) {}
  }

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
    var wrap = box.parentNode, nx = document.getElementById('prayerBox'), ac = wrap.querySelector('.hf-actions');
    var room = wrap.clientHeight - (nx ? nx.offsetHeight : 0) - (ac ? ac.offsetHeight : 0) - 20;
    var k = 1; box.style.setProperty('--k', k);
    while (box.offsetHeight > room && k > 0.55) { k -= 0.05; box.style.setProperty('--k', k.toFixed(2)); }
  }

  var origRender = window.render;
  window.render = function () {
    document.body.classList.toggle('home-fit', currentTab === 'home' && loadState === 'ok');
    document.body.classList.toggle('on-home', currentTab === 'home');
    origRender();
    fixPad();
  };

  window.renderHome = function (container) {
    document.getElementById('searchInput').style.display = 'none';
    container.innerHTML =
      '<div class="hf-wrap">' +
        '<div class="home-box hf-ayat" id="ayatBox"></div>' +
        '<div class="hf-next" id="prayerBox"></div>' +
        '<div class="hf-actions">' +
          '<button class="hf-btn hf-add" onclick="openModal()">&#10133; Add New Client</button>' +
          '<button class="hf-btn hf-out" onclick="logoutApp()">Logout</button>' +
        '</div>' +
      '</div>';
    sizeHome(); drawAyat(); drawPrayer(); fitAyat();
  };

  window.drawAyat = function () {
    var box = document.getElementById('ayatBox'); if (!box) return;
    var ay = homeData && homeData.ayat;
    if (!ay || !ay.length) { box.innerHTML = '<h3>\uD83D\uDCD6 Today\'s Ayat</h3><div class="ayat-msg">Today\'s ayat is not available yet. Tap Sync to refresh.</div>'; return; }
    var a = ay[0];
    box.innerHTML = '<h3>\uD83D\uDCD6 Today\'s Ayat</h3><div class="hf-ayat-body">' +
      '<div class="ayat-ar">' + esc(a.ar) + ' \uFD3F' + toUrduDigits(a.n) + '\uFD3E</div>' +
      '<div class="ayat-ur">' + esc(a.ur) + '</div></div>' +
      '<div class="ayat-ref">\u0633\u0648\u0631\u06C1 \u064A\u0670\u0633\u060C 36 : ' + toUrduDigits(a.n) + ' &nbsp;|&nbsp; \u0639\u0631\u0641\u0627\u0646 \u0627\u0644\u0642\u0631\u0622\u0646</div>';
  };

  /* only the UPCOMING prayer is shown */
  window.drawPrayer = function () {
    var box = document.getElementById('prayerBox'); if (!box) return;
    var now = new Date();
    var pr = homeData && homeData.prayer;
    if (homeData && homeData.date !== localISO(now) && Date.now() - lastTry > 60000) { loadFromSheet(false); }
    var t = pr && timesToDates(now, pr.today);
    if (!t) { box.innerHTML = '<div class="hf-label">Prayer time not available yet</div><div class="hf-cd">Tap Sync to refresh</div>'; return; }
    var order = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    var key = order.find(function (k) { return t[k] > now; });
    var when = key ? t[key] : null, label = key;
    if (!key) {
      var tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      var tt = timesToDates(tom, pr.tomorrow);
      label = 'Fajr (tomorrow)'; when = tt ? tt.Fajr : null;
    }
    var cd = '';
    if (when) {
      var mins = Math.max(0, Math.round((when - now) / 60000));
      cd = (mins >= 60 ? Math.floor(mins / 60) + 'h ' : '') + (mins % 60) + 'm left';
    }
    var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    box.innerHTML =
      '<div class="hf-label">\uD83D\uDD4C Upcoming prayer \u00B7 Ajman \u00B7 ' + days[now.getDay()] + ' ' + todayDDMMYYYY() + '</div>' +
      '<div class="hf-name">' + label + '</div>' +
      '<div class="hf-time">' + (when ? fmt12(when) : '--') + '</div>' +
      '<div class="hf-cd">' + cd + '</div>';
  };

  /* ---------- meal prices: filled when the meal plan / service type is chosen, still editable ---------- */
  var PRICES = {
    'Table Service': { '1 Time': 160, '2 Times': 280 },
    'Delivery':      { '1 Time': 180, '2 Times': 340 }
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
