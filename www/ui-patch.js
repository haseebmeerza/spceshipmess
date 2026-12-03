/* Spice Ship - UI update: visible bottom buttons + one-screen Home (no scroll).
   Loaded after the main script (injected by .github/workflows/pages.yml). */
(function () {
  var css = [
    'nav button{opacity:1!important;font-size:12.5px!important;font-weight:800!important;color:#fff!important;text-shadow:0 1px 3px rgba(0,0,0,.75);letter-spacing:.2px;filter:brightness(.8)!important}',
    'nav button.active{filter:none!important;box-shadow:inset 0 -5px 0 #facc15!important}',
    '#tab-home{--c:#b91c1c}#tab-current{--c:#15803d}#tab-renew{--c:#c2410c}#tab-all{--c:#1d4ed8}#tab-pnl{--c:#7e22ce}',
    '.btn-sync{background:rgba(0,0,0,.28)!important;color:#fff!important;font-weight:700!important;border-color:rgba(255,255,255,.55)!important}',
    'body.home-fit{overflow:hidden}',
    '.hf-wrap{display:flex;flex-direction:column;gap:10px;overflow:hidden}',
    '.hf-ayat{flex:1;min-height:0;overflow:hidden;margin:0!important;display:flex;flex-direction:column}',
    '.hf-ayat h3{flex-shrink:0}',
    '.hf-ayat .hf-ayat-body{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center}',
    '.hf-ayat .ayat-ar{font-size:calc(21px*var(--k,1));line-height:1.9}',
    '.hf-ayat .ayat-ur{font-size:calc(15px*var(--k,1));line-height:2.1}',
    '.hf-ayat .ayat-ref{flex-shrink:0}',
    '.hf-next{flex-shrink:0;background:#fef2f2;border:2px solid #fecaca;border-radius:12px;padding:8px 10px;text-align:center}',
    '.hf-label{font-size:11px;color:#6b7280;font-weight:700}',
    '.hf-name{font-size:19px;font-weight:800;color:#b91c1c;margin-top:2px}',
    '.hf-time{font-size:28px;font-weight:800;color:#1f2937;line-height:1.15}',
    '.hf-cd{font-size:13px;color:#6b7280;font-weight:600}',
    '.hf-actions{flex-shrink:0;display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.hf-btn{border:none;border-radius:12px;padding:16px 6px;font-size:15px;font-weight:800;color:#fff;cursor:pointer}',
    '.hf-add{background:#15803d}.hf-out{background:#b91c1c}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function sizeHome() {
    var w = document.querySelector('.hf-wrap'); if (!w) return;
    var bw = document.querySelector('.bottom-wrapper');
    w.style.height = Math.max(240, window.innerHeight - 54 - (bw ? bw.offsetHeight : 90) - 22) + 'px';
  }
  function fitAyat() {
    var box = document.getElementById('ayatBox'); if (!box) return;
    var k = 1.3; box.style.setProperty('--k', k);
    while (box.scrollHeight > box.clientHeight + 1 && k > 0.4) { k -= 0.05; box.style.setProperty('--k', k.toFixed(2)); }
  }

  var origRender = window.render;
  window.render = function () {
    document.body.classList.toggle('home-fit', currentTab === 'home' && loadState === 'ok');
    origRender();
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
    var when = key ? t[key] : null, label = key, tomorrow = false;
    if (!key) {
      var tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      var tt = timesToDates(tom, pr.tomorrow);
      key = 'Fajr'; label = 'Fajr (tomorrow)'; when = tt ? tt.Fajr : null; tomorrow = true;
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

  window.addEventListener('resize', function () { sizeHome(); fitAyat(); });
})();
