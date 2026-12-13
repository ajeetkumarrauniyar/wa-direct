/**
 * WA Direct: saves customers and every visit to this Google Sheet.
 *
 * Paste this into the sheet's own script (Extensions > Apps Script) and deploy
 * it as a web app. See README.md in this folder for the steps.
 *
 * Two tabs:
 *   Visits     one row each time WhatsApp was opened for a customer (full history)
 *   Customers  one row per phone number: total visits, first and last visit
 *
 * Opening the same number again within a few minutes counts as the same visit
 * (a second tap, or a retry after WhatsApp did not open). A retry from the app
 * is never counted twice.
 *
 * Wrong visit? Delete its row in Visits. The customer's count is corrected the
 * next time that customer visits.
 *
 * The web app link is the only key to this script. It can add visits but
 * never shows any. Do not post the link publicly.
 *
 * @OnlyCurrentDoc
 */

var CUSTOMERS = 'Customers';
var CUSTOMER_HEADERS = ['Name', 'Phone', 'Total Visits', 'First Visit', 'Last Visit'];
var C = { name: 1, phone: 2, count: 3, first: 4, last: 5 };

var VISITS = 'Visits';
var VISIT_HEADERS = ['Date & Time', 'Name', 'Phone', 'ID'];
var V = { at: 1, name: 2, phone: 3, id: 4 };

var DATE_FORMAT = 'dd/MM/yyyy, h:mm AM/PM';
var SAME_VISIT_MS = 5 * 60 * 1000;
var MAX_PER_REQUEST = 50;
var MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

/** The app calls this to check that the link works. Returns no customer data. */
function doGet() {
  return json_({ ok: true, service: 'wa-direct-sheet' });
}

function doPost(e) {
  var contacts;
  try {
    contacts = JSON.parse(e.postData.contents).contacts;
    if (!Array.isArray(contacts) || contacts.length > MAX_PER_REQUEST) throw new Error('bad list');
  } catch (err) {
    return json_({ ok: false, code: 'bad_request' });
  }

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return json_({ ok: false, code: 'busy' });
  }
  try {
    var saved = save_(contacts.map(clean_).filter(Boolean));
    SpreadsheetApp.flush();
    return json_({ ok: true, saved: saved });
  } catch (err) {
    console.error(String(err && err.message || err));
    return json_({ ok: false, code: 'server_error' });
  } finally {
    lock.releaseLock();
  }
}

function save_(contacts) {
  if (!contacts.length) return 0;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var customers = getTab_(ss, CUSTOMERS, CUSTOMER_HEADERS, 0);
  var visits = getTab_(ss, VISITS, VISIT_HEADERS, 1);

  // Everything already in Visits: ids seen, and visit times per phone number.
  var seen = {};
  var timesOf = {};
  var rowsOf = {};
  var lastVisit = visits.getLastRow();
  if (lastVisit > 1) {
    var values = visits.getRange(2, 1, lastVisit - 1, VISIT_HEADERS.length).getValues();
    var phones = visits.getRange(2, V.phone, lastVisit - 1, 1).getDisplayValues();
    values.forEach(function (r, i) {
      String(r[V.id - 1]).split(' ').forEach(function (id) { if (id) seen[id] = true; });
      var digits = phones[i][0].replace(/\D/g, '');
      if (!digits || !isDate_(r[V.at - 1])) return;
      (timesOf[digits] = timesOf[digits] || []).push(r[V.at - 1].getTime());
      (rowsOf[digits] = rowsOf[digits] || []).push(i + 2);
    });
  }

  var customerRow = {};
  var lastCustomer = customers.getLastRow();
  if (lastCustomer > 1) {
    customers.getRange(2, C.phone, lastCustomer - 1, 1).getDisplayValues().forEach(function (r, i) {
      var digits = r[0].replace(/\D/g, '');
      if (digits && !(digits in customerRow)) customerRow[digits] = i + 2;
    });
  }

  contacts.sort(function (a, b) { return a.at - b.at; }).forEach(function (c) {
    if (seen[c.id]) return;                       // the app sent this one before
    seen[c.id] = true;
    var t = c.at.getTime();
    var times = timesOf[c.num] = timesOf[c.num] || [];
    var rows = rowsOf[c.num] = rowsOf[c.num] || [];

    var near = -1;
    times.forEach(function (x, i) { if (Math.abs(x - t) < SAME_VISIT_MS) near = i; });
    if (near >= 0) {
      // Same visit: only remember the id so a retry is not counted later.
      var idCell = visits.getRange(rows[near], V.id);
      idCell.setValue("'" + (idCell.getDisplayValue() + ' ' + c.id).trim());
    } else {
      visits.appendRow([c.at, safeText_(c.name), "'+" + c.num, "'" + c.id]);
      var row = visits.getLastRow();
      visits.getRange(row, V.at).setNumberFormat(DATE_FORMAT);
      times.push(t);
      rows.push(row);
    }

    var first = new Date(Math.min.apply(null, times));
    var last = new Date(Math.max.apply(null, times));
    var cr = customerRow[c.num];
    if (!cr) {
      customers.appendRow([safeText_(c.name), "'+" + c.num, times.length, first, last]);
      cr = customerRow[c.num] = customers.getLastRow();
    } else {
      customers.getRange(cr, C.count, 1, 3).setValues([[times.length, first, last]]);
      // A name typed in the app wins. A tap on "Recent" only fills an empty name,
      // so a name corrected by hand in the sheet stays corrected.
      var nameCell = customers.getRange(cr, C.name);
      if (c.name && (c.typed || !nameCell.getDisplayValue())) nameCell.setValue(safeText_(c.name));
    }
    customers.getRange(cr, C.first, 1, 2).setNumberFormat(DATE_FORMAT);
  });
  return contacts.length;
}

function getTab_(ss, name, headers, position) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name, position);
    ss.setSpreadsheetTimeZone('Asia/Kolkata');
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, headers.length, 170);
    if (name === VISITS) sheet.hideColumns(V.id);
  }
  return sheet;
}

/** Returns a checked contact, or null if the number is not usable. */
function clean_(c) {
  if (!c || typeof c !== 'object') return null;
  var num = String(c.num || '');
  if (!/^\d{8,15}$/.test(num)) return null;
  var id = String(c.id || '');
  if (!/^[\w-]{1,40}$/.test(id)) return null;
  var now = Date.now();
  var at = Number(c.at);
  if (!(at > now - MAX_AGE_MS && at <= now)) at = now;   // phone clock is wrong
  var name = String(c.name || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  return { id: id, num: num, name: name, at: new Date(at), typed: c.typed === true };
}

function isDate_(v) {
  return Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v.getTime());
}

/** Stops a name such as "=SUM(A1)" from running as a formula. */
function safeText_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
