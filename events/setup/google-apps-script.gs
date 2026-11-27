/**
 * HYPTHRY sign-ups + partner enquiries → Google Sheet
 *
 * 1. Create a Google Sheet called "HYPTHRY".
 * 2. Extensions → Apps Script. Delete what's there and paste this whole file. Save.
 * 3. Deploy → New deployment → type "Web app".
 *      Execute as: Me
 *      Who has access: Anyone
 *    Click Deploy, allow the permissions, and copy the Web app URL.
 * 4. Paste that URL into assets/js/config.js as SIGNUP_ENDPOINT and redeploy the site.
 *
 * Fan sign-ups go to a tab called "Sign-ups"; venue/brand enquiries go to "Partners".
 * The tabs are created automatically the first time each form is used.
 * (If you edit this script later: Deploy → Manage deployments → edit → New version.)
 */
function tab_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(headers);
  return sh;
}
function clean_(v) { return String(v || '').slice(0, 1000).replace(/^[=+\-@]/, "'"); }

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

function doGet() {
  return ContentService.createTextOutput('HYPTHRY forms are running \u2714');
}
