/**
 * AbStreak data API. Lives inside the AbStreak sheet (Extensions > Apps Script).
 * It only returns JSON, never deletes rows, and keeps one row per level and day.
 * The key is made by setup() and kept in Script properties, never in this file.
 *
 * @OnlyCurrentDoc
 */
var TAB = 'Progress';
var HEADERS = ['Level', 'Day', 'Done', 'Done on', 'Updated at'];
var LEVELS = { b: 'Beginner', i: 'Intermediate', a: 'Advanced' };

/* Run once from the editor. Running it again shows the same key. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('API_TOKEN');
  if (!key) {
    key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40);
    props.setProperty('API_TOKEN', key);
  }
  table_();
  Logger.log('YOUR APP KEY (copy this into the app): ' + key);
}

function doGet() { return json_({ ok: false, error: 'AbStreak data API. Use the app.' }); }

function doPost(e) {
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var key = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
    if (!key) return json_({ ok: false, error: 'Run setup() in Apps Script first.' });
    if (String(req.token || '') !== key) return json_({ ok: false, code: 'AUTH', error: 'Wrong key' });
    if (req.action !== 'sync') return json_({ ok: false, error: 'Unknown action' });
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var t = table_();
      (req.ops || []).slice(0, 500).forEach(function (op) { apply_(t, op); });
      SpreadsheetApp.flush();
      return json_({ ok: true, done: read_(t) });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* The tab as {sh, col, rows}. Columns are found by header name. */
function table_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  var values = sh.getRange(1, 1, sh.getLastRow(), sh.getLastColumn()).getValues();
  var col = {};
  values[0].forEach(function (h, i) { col[String(h).trim()] = i; });
  HEADERS.forEach(function (h) { if (!(h in col)) throw new Error('Missing column "' + h + '" in the sheet'); });
  return { sh: sh, col: col, rows: values };
}

function levelOf_(v) {
  v = String(v).trim().toLowerCase();
  for (var k in LEVELS) if (LEVELS[k].toLowerCase() === v) return k;
  return '';
}
function isDone_(v) { return v === true || /^(true|yes|1)$/i.test(String(v).trim()); }

function find_(t, level, day) {
  for (var r = 1; r < t.rows.length; r++)
    if (levelOf_(t.rows[r][t.col.Level]) === level && Number(t.rows[r][t.col.Day]) === day) return r;
  return 0;
}

function apply_(t, op) {
  var day = Number(op.day);
  if (!Object.prototype.hasOwnProperty.call(LEVELS, op.level) || !(day >= 1 && day <= 30) || day % 1) return;
  var at = /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(op.at) ? op.at : new Date().toISOString();
  var on = op.done && /^\d{4}-\d\d-\d\d$/.test(op.on) ? op.on : '';
  var r = find_(t, op.level, day);
  if (r) {
    if (op.first) return;                                         // the sheet already knows this day
    if (String(t.rows[r][t.col['Updated at']]) > at) return;      // a newer change is already saved
  } else {
    if (!op.done) return;
    r = t.rows.length;
    t.rows.push(t.rows[0].map(function () { return ''; }));
    put_(t, r, 'Level', LEVELS[op.level]);
    put_(t, r, 'Day', day);
  }
  put_(t, r, 'Done', !!op.done);
  put_(t, r, 'Done on', on, 'yyyy-mm-dd');
  put_(t, r, 'Updated at', at, '@');
}

function put_(t, r, name, v, format) {
  var cell = t.sh.getRange(r + 1, t.col[name] + 1);
  if (format) cell.setNumberFormat(format);
  cell.setValue(v);
  t.rows[r][t.col[name]] = v;
}

function read_(t) {
  var out = { b: [], i: [], a: [] };
  for (var r = 1; r < t.rows.length; r++) {
    var k = levelOf_(t.rows[r][t.col.Level]), d = Number(t.rows[r][t.col.Day]);
    if (k && d >= 1 && d <= 30 && d % 1 === 0 && isDone_(t.rows[r][t.col.Done]) && out[k].indexOf(d) < 0) out[k].push(d);
  }
  return out;
}
