/**
 * Spice Ship Mess Control - Google Sheet backend
 *
 * SETUP (once):
 * 1. Google Sheet > Extensions > Apps Script > paste this whole file > Save.
 * 2. Run the function  setup  once (Run button) and allow permissions.
 * 3. Deploy > New deployment > Web app > Execute as: Me | Who has access: Anyone > Deploy.
 * 4. Copy the /exec link into  www/config.js  (SHEET_URL) in GitHub.
 *
 * Tabs created automatically: Clients, Prayer, Ayat, Settings, Backup.
 * Everything the app shows (clients, prayer times, daily ayah) lives in this Sheet.
 */
var TZ = 'Asia/Dubai';
var CLIENT_HEADERS = ['id','name','phone','location','mealTime','serviceType','startDate','endDate','rate','paid','paymentMode','status','photo'];
var PRAYER_HEADERS = ['date','Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha','source'];
var PRAYER_KEYS = ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
var KT_URL = 'https://www.khaleejtimes.com/prayer-time-uae/ajman';
var YASIN_URL = 'https://www.irfan-ul-quran.com/urdu/Surah-Yasin-with-urdu-translation/';
var YASIN_TOTAL = 83;

/* ---------- one-time setup + daily trigger ---------- */
function setup() {
  ['Clients','Prayer','Ayat','Settings','Backup'].forEach(function (n) { sheet_(n); });
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dailyRefresh').timeBased().everyDays(1).atHour(1).inTimezone(TZ).create();
  dailyRefresh();
}
function dailyRefresh() {
  refreshPrayer_();
  if (ayatCount_() < YASIN_TOTAL) refreshAyat_();
  cleanOldPrayer_();
}

/* ---------- sheet helpers ---------- */
function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  var heads = name === 'Clients' ? CLIENT_HEADERS : name === 'Prayer' ? PRAYER_HEADERS : name === 'Ayat' ? ['n','arabic','urdu'] : name === 'Settings' ? ['key','value'] : name === 'Backup' ? ['deletedAt'].concat(CLIENT_HEADERS.slice(0, CLIENT_HEADERS.length - 1)) : null;
  if (!sh) sh = ss.insertSheet(name);
  if (heads && sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function todayISO_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function addDaysISO_(iso, n) {
  var p = iso.split('-'); var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}
function dayNumber_(iso) {
  var p = iso.split('-');
  return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
}
function cellText_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  return v === null || v === undefined ? '' : String(v);
}

/* ---------- web app ---------- */
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'clients';
    if (action === 'home') return json_({ ok: true, home: home_() });
    return json_({ ok: true, clients: readClients_() });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.action === 'upsert') return json_({ ok: true, row: upsertClient_(d.client) });
    if (d.action === 'delete') return json_({ ok: true, deleted: deleteClient_(String(d.id)) });
    if (d.action === 'saveOffsets') { setSetting_('prayerOffsets', JSON.stringify(d.offsets || {})); return json_({ ok: true }); }
    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally { lock.releaseLock(); }
}

/* ---------- clients ---------- */
function readClients_() {
  var sh = sheet_('Clients');
  var rows = sh.getDataRange().getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 1; i--) {            // newest first
    if (rows[i][0] === '') continue;
    var o = {};
    for (var j = 0; j < CLIENT_HEADERS.length; j++) o[CLIENT_HEADERS[j]] = cellText_(rows[i][j]);
    o.rate = Number(o.rate) || 0;
    o.paid = Number(o.paid) || 0;
    out.push(o);
  }
  return out;
}
function findRow_(sh, id) {
  var last = sh.getLastRow();
  if (last < 2) return -1;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return i + 2;
  return -1;
}
function upsertClient_(c) {
  if (!c || !c.id) throw new Error('missing client');
  var sh = sheet_('Clients');
  var vals = CLIENT_HEADERS.map(function (h) { return c[h] === undefined || c[h] === null ? '' : c[h]; });
  vals[0] = String(c.id);
  var row = findRow_(sh, vals[0]);
  if (row < 0) { row = sh.getLastRow() + 1; }
  sh.getRange(row, 1, 1, CLIENT_HEADERS.length).setNumberFormat('@');   // keep phone/date text as typed
  sh.getRange(row, 1, 1, CLIENT_HEADERS.length).setValues([vals]);
  return row;
}
function deleteClient_(id) {
  var sh = sheet_('Clients');
  var row = findRow_(sh, id);
  if (row < 0) return false;
  var bk = sheet_('Backup');                                 // keep a copy of deleted clients
  bk.appendRow([Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm')].concat(sh.getRange(row, 1, 1, CLIENT_HEADERS.length - 1).getValues()[0]));
  sh.deleteRow(row);
  return true;
}

/* ---------- settings ---------- */
function getSetting_(key) {
  var sh = sheet_('Settings'); var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) if (rows[i][0] === key) return cellText_(rows[i][1]);
  return '';
}
function setSetting_(key, value) {
  var sh = sheet_('Settings'); var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) if (rows[i][0] === key) { sh.getRange(i + 1, 2).setNumberFormat('@').setValue(value); return; }
  var r = sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, 2).setNumberFormat('@').setValues([[key, value]]);
}

/* ---------- home data (prayer + ayat) ---------- */
function home_() {
  var today = todayISO_(), tomorrow = addDaysISO_(today, 1);
  var p = prayerRow_(today);
  if (!p) { refreshPrayer_(); p = prayerRow_(today); }
  var t = prayerRow_(tomorrow);
  if (!t && today.slice(8) >= '25') { refreshPrayer_(); t = prayerRow_(tomorrow); }
  if (ayatCount_() < YASIN_TOTAL) refreshAyat_();
  var off = {}; try { off = JSON.parse(getSetting_('prayerOffsets') || '{}'); } catch (e) {}
  return {
    date: today,
    prayer: { today: p, tomorrow: t, source: p ? p.source : '' },
    ayat: todaysAyat_(today),
    offsets: off
  };
}
function prayerRow_(iso) {
  var sh = sheet_('Prayer'); var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (cellText_(rows[i][0]) === iso) {
      var o = {}; for (var j = 1; j < PRAYER_HEADERS.length; j++) o[PRAYER_HEADERS[j]] = cellText_(rows[i][j]);
      return o;
    }
  }
  return null;
}
function ayatCount_() { return Math.max(sheet_('Ayat').getLastRow() - 1, 0); }
/** ONE ayah per day: verse 1 on the start day, then the next verse every day, then it repeats. */
function todaysAyat_(iso) {
  var sh = sheet_('Ayat'); var n = ayatCount_();
  if (!n) return [];
  var start = getSetting_('ayatStart');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) { start = iso; setSetting_('ayatStart', start); }
  var total = Math.min(n, YASIN_TOTAL);
  var diff = dayNumber_(iso) - dayNumber_(start);
  var num = (((diff % total) + total) % total) + 1;
  var rows = sh.getRange(2, 1, n, 3).getValues();
  for (var i = 0; i < rows.length; i++) {
    if (Number(rows[i][0]) === num) return [{ n: num, ar: String(rows[i][1]), ur: String(rows[i][2]) }];
  }
  return [];
}

/* ---------- prayer times: Khaleej Times (Ajman table), fallback calculated ---------- */
var MONTHS = { jan:1, feb:2, mar:3, apr:4, may:5, jun:6, jul:7, aug:8, sep:9, oct:10, nov:11, dec:12 };
function stripTags_(s) { return decodeEntities_(String(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim(); }
function decodeEntities_(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, function (m, h) { return String.fromCharCode(parseInt(h, 16)); })
    .replace(/&#(\d+);/g, function (m, d) { return String.fromCharCode(parseInt(d, 10)); })
    .replace(/&amp;/g, '&');
}
function to24_(t) {
  var m = String(t).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return '';
  var h = parseInt(m[1], 10), mi = m[2], ap = (m[3] || '').toUpperCase();
  if (ap === 'PM' && h < 12) h += 12;
  if (ap === 'AM' && h === 12) h = 0;
  return (h < 10 ? '0' : '') + h + ':' + mi;
}
/** Returns [{date:'yyyy-MM-dd', Fajr:'HH:mm', ...}] from the Khaleej Times Ajman page. */
function parseKT_(html, todayIso) {
  var out = [], trRe = /<tr[\s\S]*?<\/tr>/gi, m;
  var ty = +todayIso.slice(0, 4), tm = +todayIso.slice(5, 7);
  while ((m = trRe.exec(html))) {
    var cells = [], tdRe = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi, c;
    while ((c = tdRe.exec(m[0]))) cells.push(stripTags_(c[1]));
    if (cells.length < 9) continue;
    var dm = cells[0].match(/^(\d{1,2})\s+([A-Za-z]{3})/);
    if (!dm || !MONTHS[dm[2].toLowerCase()]) continue;
    var mon = MONTHS[dm[2].toLowerCase()], yr = ty;
    if (mon === 1 && tm === 12) yr = ty + 1; else if (mon === 12 && tm === 1) yr = ty - 1;
    var row = { date: yr + '-' + (mon < 10 ? '0' : '') + mon + '-' + (+dm[1] < 10 ? '0' : '') + (+dm[1]) };
    var ok = true;
    PRAYER_KEYS.forEach(function (k, i) { var v = to24_(cells[3 + i]); if (!v) ok = false; row[k] = v; });
    if (ok) { row.source = 'Khaleej Times'; out.push(row); }
  }
  return out;
}
function fetchCalculated_(y, mo) {
  var url = 'https://api.aladhan.com/v1/calendarByCity/' + y + '/' + mo + '?city=Ajman&country=AE&method=16';
  var j = JSON.parse(UrlFetchApp.fetch(url, { muteHttpExceptions: true }).getContentText());
  var out = [];
  (j.data || []).forEach(function (d) {
    var g = d.date.gregorian;
    var row = { date: g.year + '-' + ('0' + g.month.number).slice(-2) + '-' + ('0' + g.day).slice(-2), source: 'Calculated (UAE method)' };
    PRAYER_KEYS.forEach(function (k) { row[k] = String(d.timings[k]).substring(0, 5); });
    out.push(row);
  });
  return out;
}
function refreshPrayer_() {
  var today = todayISO_(), rows = [];
  try {
    var html = UrlFetchApp.fetch(KT_URL, { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } }).getContentText();
    rows = parseKT_(html, today);
  } catch (e) { rows = []; }
  var have = {}; rows.forEach(function (r) { have[r.date] = true; });
  if (!have[today] || !have[addDaysISO_(today, 1)]) {          // fallback so the app is never empty
    try {
      var y = +today.slice(0, 4), mo = +today.slice(5, 7);
      var calc = fetchCalculated_(y, mo).concat(fetchCalculated_(mo === 12 ? y + 1 : y, mo === 12 ? 1 : mo + 1));
      calc.forEach(function (r) { if (!have[r.date]) { rows.push(r); have[r.date] = true; } });
    } catch (e2) {}
  }
  if (!rows.length) return;
  var sh = sheet_('Prayer');
  var existing = sh.getDataRange().getValues(), idx = {};
  for (var i = 1; i < existing.length; i++) idx[cellText_(existing[i][0])] = i + 1;
  rows.forEach(function (r) {
    var vals = PRAYER_HEADERS.map(function (h) { return r[h] === undefined ? '' : r[h]; });
    var row = idx[r.date] || (sh.getLastRow() + 1);
    sh.getRange(row, 1, 1, vals.length).setNumberFormat('@').setValues([vals]);
    if (!idx[r.date]) idx[r.date] = row;
  });
}
/** Keeps the Prayer tab small: removes days older than 7 days. */
function cleanOldPrayer_() {
  var sh = sheet_('Prayer'); var rows = sh.getDataRange().getValues();
  var limit = addDaysISO_(todayISO_(), -7);
  for (var i = rows.length - 1; i >= 1; i--) {
    var d = cellText_(rows[i][0]);
    if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d < limit) sh.deleteRow(i + 1);
  }
}

/* ---------- ayat: Surah Yaseen, Urdu from Irfan-ul-Quran ---------- */
/** Returns {n: {ar, ur}} parsed from the page. */
function parseYasin_(html) {
  var out = {}, re = /<a\b[^>]*href=["'][^"']*Surah-Yasin-with-urdu-translation\/(\d+)\/?["'][^>]*>([\s\S]*?)<\/a>/gi, m;
  while ((m = re.exec(html))) {
    var n = parseInt(m[1], 10);
    if (out[n]) continue;
    var t = stripTags_(m[2]);
    var cut = t.indexOf('\uFD3F'), end = t.indexOf('\uFD3E');
    if (cut < 0 || end < 0 || end < cut) continue;
    var arabic = t.substring(0, cut).trim();
    var rest = t.substring(end + 1);
    var um = rest.match(new RegExp('(?:^|\\s)' + n + '\\.\\s(.*?)\\s' + n + '\\.\\s'));
    if (!um) continue;
    var urdu = um[1].trim().replace(/o$/, '\u06D4');
    if (arabic && urdu) out[n] = { ar: arabic, ur: urdu };
  }
  return out;
}
function refreshAyat_() {
  var html = UrlFetchApp.fetch(YASIN_URL, { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } }).getContentText();
  var parsed = parseYasin_(html);
  var keys = Object.keys(parsed).map(Number).sort(function (a, b) { return a - b; });
  if (!keys.length) return;
  var sh = sheet_('Ayat');
  sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), 3).clearContent();
  var rows = keys.map(function (n) { return [n, parsed[n].ar, parsed[n].ur]; });
  sh.getRange(2, 1, rows.length, 3).setNumberFormat('@').setValues(rows);
}
