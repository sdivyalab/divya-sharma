/**
 * Divya Sharma — Website enquiry endpoint
 * Saves every enquiry-form submission into your Google Sheet.
 *
 * SETUP (one time, ~2 minutes):
 *  1. Open your Sheet:
 *     https://docs.google.com/spreadsheets/d/1I9hr5Og0-AdXYp-KqYDfhVzbcwtgOYRxc0IjoXVLPuY/edit
 *  2. Menu: Extensions → Apps Script.
 *  3. Delete whatever code is there, paste THIS whole file, and Save (disk icon).
 *  4. Click Deploy → New deployment.
 *       - Gear icon → "Web app"
 *       - Description: Enquiry endpoint
 *       - Execute as: Me
 *       - Who has access: Anyone
 *     Click Deploy, then Authorize access and allow.
 *  5. Copy the "Web app URL" it gives you (ends with /exec).
 *  6. Paste that URL into config.js in your website (the ENDPOINT value).
 *
 * To test: visit the Web app URL in a browser — it should say the endpoint is live.
 */

var SHEET_ID = '1I9hr5Og0-AdXYp-KqYDfhVzbcwtgOYRxc0IjoXVLPuY';
var HEADERS = ['Timestamp', 'Name', 'Email', 'Service', 'Estimate', 'Budget', 'Message', 'Source'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheets()[0];

    // Add the header row once, if the sheet is empty.
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = (e && e.parameter) || {};
      }
    } else {
      data = (e && e.parameter) || {};
    }

    sheet.appendRow([
      new Date(),
      data.name || '',
      data.email || '',
      data.service || '',
      data.estimate || '',
      data.budget || '',
      data.message || '',
      data.source || 'Website'
    ]);

    return json({ result: 'success' });
  } catch (err) {
    return json({ result: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService
    .createTextOutput('Divya Sharma enquiry endpoint is live.')
    .setMimeType(ContentService.MimeType.TEXT);
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
