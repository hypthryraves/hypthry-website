/**
 * HYPTHRY — website control panel (Google Sheet + Apps Script)
 *
 * What this script does
 *  - Saves fan sign-ups  → "Sign-ups" tab
 *  - Saves partner enquiries → "Partners" tab
 *  - Serves the "Events" and "Tiers" tabs to the website, so editing those tabs updates the site
 *
 * One-time setup (if you already deployed an older version, do steps 2–4 again)
 *  1. In the sheet: Extensions → Apps Script. Replace everything in Code.gs with this file. Save (Ctrl+S).
 *  2. In the toolbar, pick the function "setupEvents" from the dropdown and click Run (allow access if asked).
 *     This creates the Events and Tiers tabs with headers, dropdowns and the current events filled in.
 *  3. Deploy → Manage deployments → ✏️ edit → Version: New version → Deploy.  (Keeps the same /exec URL.)
 *  4. Open your /exec URL with ?events=1 at the end — you should see your events as text. Done.
 */

var EVENT_HEADERS = ['id', 'status', 'featured', 'drop', 'name', 'format', 'date', 'time', 'venue', 'area', 'lineup', 'tagline', 'info', 'ticket_url'];
var TIER_HEADERS = ['event_id', 'tier', 'price', 'status'];

function tab_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(headers);
  return sh;
}
function clean_(v) { return String(v || '').slice(0, 1000).replace(/^[=+\-@]/, "'"); }

/* ---------------- forms → sheet ---------------- */
function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.form === 'partner') {
    tab_('Partners', ['Time', 'Name', 'Venue / company', 'Type', 'Email', 'Phone / WhatsApp', 'Area & capacity', 'Message'])
      .appendRow([new Date(), clean_(p.name), clean_(p.org), clean_(p.kind), clean_(p.email), clean_(p.whatsapp), clean_(p.area), clean_(p.message)]);
  } else {
    tab_('Sign-ups', ['Time', 'Name', 'Email', 'WhatsApp', 'Interests', 'Page'])
      .appendRow([new Date(), clean_(p.name), clean_(p.email), clean_(p.whatsapp), clean_(p.interests), clean_(p.page)]);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- sheet → website ---------------- */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!p.events) return ContentService.createTextOutput('HYPTHRY forms are running ✔');
  var cache = CacheService.getScriptCache();
  var hit = cache.get('events-json');
  if (hit) return json_(hit);
  var out = JSON.stringify(readEvents_());
  cache.put('events-json', out, 30); // edits show on the site within ~30 seconds
  return json_(out);
}
function json_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON); }

function rows_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  var vals = sh.getDataRange().getDisplayValues();
  var head = vals[0].map(function (h) { return String(h).trim().toLowerCase(); });
  return vals.slice(1).map(function (r) {
    var o = {}; head.forEach(function (h, i) { o[h] = String(r[i] || '').trim(); }); return o;
  });
}
function readEvents_() {
  var tiers = rows_('Tiers');
  var events = rows_('Events').filter(function (ev) { return ev.id && ev.name; }).map(function (ev) {
    ev.tiers = tiers.filter(function (t) { return t.event_id === ev.id && t.tier; })
      .map(function (t) { return { tier: t.tier, price: t.price, status: (t.status || 'available').toLowerCase() }; });
    ev.status = (ev.status || 'announced').toLowerCase();
    ev.featured = (ev.featured || '').toLowerCase();
    return ev;
  });
  return { updated: new Date().toISOString(), events: events };
}

/* ---------------- one-time setup ---------------- */
function setupEvents() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ev = ss.getSheetByName('Events');
  if (!ev) {
    ev = ss.insertSheet('Events', 0);
    ev.getRange(1, 1, 1, EVENT_HEADERS.length).setValues([EVENT_HEADERS]);
    ev.getRange(2, 1, 2, EVENT_HEADERS.length).setValues([
      ['coffee-rave', 'announced', 'yes', 'Drop 001', 'Coffee Rave — Vol. 01', 'Coffee Rave', 'Date dropping soon', '', 'Venue dropping soon', 'Bangalore', '', 'Beats · Brews · Daylight', 'One coffee included · Food available', ''],
      ['rave-01', 'announced', 'no', 'Drop 002', 'Rave — Night One', 'Rave', 'Date dropping soon', '', 'Secret location', 'Bangalore', '', 'Location revealed 24h before', 'Ticket holders get the location 24 hours before', '']
    ]);
  }
  var ti = ss.getSheetByName('Tiers');
  if (!ti) {
    ti = ss.insertSheet('Tiers', 1);
    ti.getRange(1, 1, 1, TIER_HEADERS.length).setValues([TIER_HEADERS]);
    ti.getRange(2, 1, 6, 4).setValues([
      ['coffee-rave', 'Early Bird', '₹—', 'available'],
      ['coffee-rave', 'General', '₹—', 'available'],
      ['coffee-rave', 'Table (4)', '₹—', 'available'],
      ['rave-01', 'Early Bird', '₹—', 'available'],
      ['rave-01', 'General', '₹—', 'available'],
      ['rave-01', 'Table (4)', '₹—', 'available']
    ]);
  }
  // look & dropdowns
  [ev, ti].forEach(function (sh) {
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold').setBackground('#151515').setFontColor('#ede8de');
  });
  var dd = function (list) { return SpreadsheetApp.newDataValidation().requireValueInList(list, true).setAllowInvalid(false).build(); };
  ev.getRange('B2:B200').setDataValidation(dd(['announced', 'on sale', 'sold out', 'past', 'hidden']));
  ev.getRange('C2:C200').setDataValidation(dd(['yes', 'no']));
  ev.getRange('F2:F200').setDataValidation(dd(['Coffee Rave', 'Rave', 'Boiler Room', 'Movement']));
  ti.getRange('D2:D500').setDataValidation(dd(['available', 'sold out', 'hidden']));
  ev.setColumnWidths(1, EVENT_HEADERS.length, 160);
  ti.setColumnWidths(1, 4, 160);
  var notes = {
    A1: 'Short id used in the link, lowercase-with-dashes, never change it once shared. e.g. coffee-rave',
    B1: 'announced = shown, button says Get early access · on sale = Get tickets (uses ticket_url) · sold out = shows Sold out · past = hidden from lists · hidden = not shown',
    C1: 'yes = shown big on the homepage. Only one event should be yes.',
    D1: 'Small label, e.g. Drop 003',
    F1: 'Picks the artwork and look: Coffee Rave (light, cup) · Rave (dark, mascot) · Boiler Room (dark, tunnel) · Movement (light)',
    K1: 'Artists separated by commas',
    N1: 'Ticket link from District / Skillbox etc. Used when status is on sale.'
  };
  Object.keys(notes).forEach(function (a) { ev.getRange(a).setNote(notes[a]); });
  ti.getRange('A1').setNote('Must match an id in the Events tab');
  ti.getRange('D1').setNote('available · sold out (shown crossed out) · hidden (not shown)');
  CacheService.getScriptCache().remove('events-json');
}
