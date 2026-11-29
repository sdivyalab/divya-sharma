/**
 * Divya Sharma - Website enquiry endpoint
 * 1. Saves every enquiry-form submission into your Google Sheet.
 * 2. Sends the client an instant warm welcome / acknowledgement email.
 * 3. Sends YOU an instant alert with the enquiry details.
 *
 * SETUP (one time, ~3 minutes):
 *  1. Open your Sheet:
 *     https://docs.google.com/spreadsheets/d/1I9hr5Og0-AdXYp-KqYDfhVzbcwtgOYRxc0IjoXVLPuY/edit
 *  2. Menu: Extensions -> Apps Script.
 *  3. Delete whatever code is there, paste THIS whole file, and Save (disk icon).
 *  4. Click Deploy -> New deployment.
 *       - Gear icon -> "Web app"
 *       - Description: Enquiry endpoint
 *       - Execute as: Me
 *       - Who has access: Anyone
 *     Click Deploy, then Authorize access and allow.
 *  5. Copy the "Web app URL" it gives you (ends with /exec).
 *  6. Paste that URL into config.js in your website (the ENDPOINT value).
 *
 *  NOTE: This version also SENDS EMAILS, so the first time you Save/Deploy,
 *  Google will ask for an extra "send email as you" permission - allow it.
 *  If you already deployed the old (sheet-only) version, you must RE-DEPLOY:
 *  Deploy -> Manage deployments -> edit (pencil) -> Version: "New version" -> Deploy,
 *  and approve the new email permission. The Web app URL stays the same.
 *
 *  All email text is kept ASCII-only on purpose, so it can never garble into
 *  mojibake on any mail client. Keep it that way when editing.
 *
 * To test: visit the Web app URL in a browser - it should say the endpoint is live.
 */

var SHEET_ID = '1I9hr5Og0-AdXYp-KqYDfhVzbcwtgOYRxc0IjoXVLPuY';
var HEADERS = ['Timestamp', 'Name', 'Email', 'Service', 'Estimate', 'Budget', 'Message', 'Source'];
var FEEDBACK_HEADERS = ['Timestamp', 'Name', 'Email', 'Rating', 'Message', 'Source'];

// ---- Email settings (edit these if you like; keep them ASCII-only) ----
var FROM_NAME   = 'Divya Sharma';                       // Shows as the sender's name.
var STUDIO      = 'Inner Vision Studio';                // Sub-brand line.
var BRAND       = 'Divya Sharma - Inner Vision Studio'; // Plain-text brand line.
var REPLY_HOURS = '1-2 business days';
var LINKEDIN    = 'https://www.linkedin.com/in/divya-sharma-6850aa22b/';
// Internal alert goes to the account that runs this script. To send it somewhere
// else instead, put an address here, e.g. 'you@example.com'. Leave '' to use the owner.
var ALERT_TO    = '';
// The web app is public ("Anyone"), so cap how many emails it may send in a day.
// This keeps a flood of bogus submissions from exhausting Gmail's ~100/day send
// quota or abusing the endpoint as a spam relay. Each enquiry uses up to 2 sends
// (client welcome + your alert), so 90 ~= 45 enquiries/day.
var MAX_EMAILS_PER_DAY = 90;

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

    // Route review feedback (from review.html) to its own handler + sheet.
    if (String(data.type || '').toLowerCase() === 'feedback') {
      return handleFeedback(ss, data);
    }

    var row = {
      name:     String(data.name || '').trim(),
      email:    String(data.email || '').trim(),
      service:  String(data.service || '').trim(),
      estimate: String(data.estimate || '').trim(),
      budget:   String(data.budget || '').trim(),
      message:  String(data.message || '').trim(),
      source:   String(data.source || 'Website').trim()
    };

    sheet.appendRow([
      new Date(),
      row.name,
      row.email,
      row.service,
      row.estimate,
      row.budget,
      row.message,
      row.source
    ]);

    // Emails are best-effort: a mail hiccup must never fail the saved enquiry.
    try { sendWelcomeEmail(row); }  catch (mailErr) { logMailError('welcome', mailErr); }
    try { sendInternalAlert(row); } catch (mailErr) { logMailError('alert', mailErr); }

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

/* ---------- Review feedback (private, from review.html) ---------- */
function handleFeedback(ss, data) {
  var fb = {
    name:    String(data.name || '').trim(),
    email:   String(data.email || '').trim(),
    rating:  parseInt(data.rating, 10) || 0,
    message: String(data.message || '').trim(),
    source:  String(data.source || 'Review page').trim()
  };

  var sheet = ss.getSheetByName('Feedback');
  if (!sheet) sheet = ss.insertSheet('Feedback');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(FEEDBACK_HEADERS);
    sheet.getRange(1, 1, 1, FEEDBACK_HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([new Date(), fb.name, fb.email, fb.rating, fb.message, fb.source]);

  // A low rating (1-3) gets the client an instant, safe acknowledgement.
  try { if (fb.rating > 0 && fb.rating <= 3) sendSafeReply(fb); } catch (e) { logMailError('safe-reply', e); }
  try { alertFeedback(fb); } catch (e) { logMailError('feedback-alert', e); }

  return json({ result: 'success' });
}

/* ---------- Email: safe reply to a client who left low feedback ---------- */
/* NOTE: wording is a first draft for Divya to approve/tweak. ASCII-only. */
function sendSafeReply(fb) {
  if (!isValidEmail(fb.email)) return;  // No address -> nothing to send.
  if (!reserveDailySend()) return;      // Respect the daily send cap.

  var name = titleCase(fb.name) || 'there';
  var subject = 'Thank you for your feedback - let us make this right';

  var plain =
    'Hi ' + name + ',\n\n' +
    'Thank you for taking the time to share your honest feedback. I am sorry your ' +
    'experience did not live up to what I aim for, and I genuinely appreciate you ' +
    'telling me.\n\n' +
    'Your input matters, and I would like to understand what happened and put it right. ' +
    'I will personally reach out to you shortly - and you are always welcome to reply ' +
    'directly to this email.\n\n' +
    'Warmly,\n' + FROM_NAME + '\n' + BRAND;

  var html =
    '<div style="font-family:Georgia,\'Times New Roman\',serif;max-width:560px;margin:0 auto;' +
    'color:#2b2b33;line-height:1.6;">' +
      '<div style="padding:26px 28px 18px;background:#faf6f1;border-radius:14px 14px 0 0;' +
      'border:1px solid #efe7dd;border-bottom:none;">' +
        '<p style="margin:0;font-size:13px;letter-spacing:.14em;text-transform:uppercase;' +
        'color:#b08968;">' + esc(FROM_NAME) + ' &middot; ' + esc(STUDIO) + '</p>' +
        '<h1 style="margin:10px 0 0;font-size:23px;font-weight:500;color:#2b2b33;">' +
          'Thank you, ' + esc(name) +
        '</h1>' +
      '</div>' +
      '<div style="padding:22px 28px 28px;background:#ffffff;border:1px solid #efe7dd;' +
      'border-top:none;border-radius:0 0 14px 14px;font-size:15px;">' +
        '<p style="margin:0 0 14px;">Thank you for taking the time to share your honest ' +
        'feedback. I am sorry your experience did not live up to what I aim for, and I ' +
        'genuinely appreciate you telling me.</p>' +
        '<p style="margin:0 0 14px;">Your input matters, and I would like to understand ' +
        'what happened and put it right. I will personally reach out to you shortly - and ' +
        'you are always welcome to reply directly to this email.</p>' +
        '<p style="margin:0;color:#6b6b73;">Warmly,<br><strong style="color:#2b2b33;">' +
        esc(FROM_NAME) + '</strong><br>' + esc(FROM_NAME) + ' &middot; ' + esc(STUDIO) + '</p>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: fb.email,
    subject: subject,
    name: FROM_NAME,
    body: plain,
    htmlBody: html
  });
}

/* ---------- Email: internal alert for new feedback ---------- */
function alertFeedback(fb) {
  var to = ALERT_TO || Session.getEffectiveUser().getEmail();
  if (!to) return;
  if (!reserveDailySend()) return;

  var who = titleCase(fb.name) || 'Someone';
  var stars = fb.rating ? fb.rating + '-star' : 'new';
  var low = (fb.rating > 0 && fb.rating <= 3);
  var subject = 'New ' + stars + ' review feedback' + (low ? ' - needs attention' : '') + ' - ' + who;

  var plain =
    'New feedback from your review page:\n\n' +
    bullet('Name', fb.name) +
    bullet('Email', fb.email) +
    bullet('Rating', fb.rating ? fb.rating + ' / 5' : '') +
    bullet('Source', fb.source) +
    '\nMessage:\n' + (fb.message || '-') + '\n' +
    (low ? '\nA safe reply was sent to the client automatically.\n' : '');

  var html =
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;color:#222;line-height:1.55;">' +
      '<h2 style="margin:0 0 4px;font-size:18px;">New review feedback' +
      (low ? ' <span style="color:#c0392b;">(needs attention)</span>' : '') + '</h2>' +
      '<p style="margin:0 0 14px;color:#666;font-size:13px;">Rating: <strong>' +
      (fb.rating ? esc(fb.rating + ' / 5') : 'not given') + '</strong></p>' +
      '<p style="margin:0 0 6px;font-weight:bold;">Message</p>' +
      '<p style="margin:0;padding:12px 14px;background:#f6f6f8;border-radius:8px;white-space:pre-wrap;">' +
        esc(fb.message || '-') +
      '</p>' +
      (low ? '<p style="margin:14px 0 0;color:#2e7d32;font-size:13px;">A safe reply was ' +
        'sent to the client automatically.</p>' : '') +
      (isValidEmail(fb.email)
        ? '<p style="margin:16px 0 0;"><a href="mailto:' + esc(fb.email) +
          '?subject=' + encodeURIComponent('About your feedback') +
          '" style="display:inline-block;padding:10px 18px;background:#b08968;color:#fff;' +
          'text-decoration:none;border-radius:8px;font-size:14px;">Reply to ' + esc(who) + '</a></p>'
        : '') +
    '</div>';

  var options = { name: FROM_NAME + ' - Reviews', body: plain, htmlBody: html };
  if (isValidEmail(fb.email)) options.replyTo = fb.email;

  MailApp.sendEmail(to, subject, plain, options);
}

/* ---------- Email: warm welcome to the client ---------- */
function sendWelcomeEmail(row) {
  if (!isValidEmail(row.email)) return;     // No valid address -> nothing to send.
  if (welcomeThrottled(row.email)) return;  // Already welcomed this address very recently.
  if (!reserveDailySend()) return;          // Daily send cap reached.

  var name = titleCase(row.name) || 'there';
  var subject = 'Thanks for reaching out, ' + name + ' - I have your enquiry';

  var plain =
    'Hi ' + name + ',\n\n' +
    'Thank you for reaching out through my website - your enquiry has landed with me, ' +
    'and I read every one personally.\n\n' +
    'Here is a quick summary of what you sent:\n' +
    bullet('Service', row.service) +
    bullet('Estimate', row.estimate) +
    bullet('Budget', row.budget) +
    '\nWhat you shared:\n"' + (row.message || '-') + '"\n\n' +
    'I will get back to you with next steps within ' + REPLY_HOURS + '. In the meantime, ' +
    'feel free to connect with me on LinkedIn: ' + LINKEDIN + '\n\n' +
    'Warmly,\n' + FROM_NAME + '\n' + BRAND;

  var html =
    '<div style="font-family:Georgia,\'Times New Roman\',serif;max-width:560px;margin:0 auto;' +
    'color:#2b2b33;line-height:1.6;">' +
      '<div style="padding:28px 28px 20px;background:#faf6f1;border-radius:14px 14px 0 0;' +
      'border:1px solid #efe7dd;border-bottom:none;">' +
        '<p style="margin:0;font-size:13px;letter-spacing:.14em;text-transform:uppercase;' +
        'color:#b08968;">' + esc(FROM_NAME) + ' &middot; ' + esc(STUDIO) + '</p>' +
        '<h1 style="margin:10px 0 0;font-size:24px;font-weight:500;color:#2b2b33;">' +
          'Thank you, ' + esc(name) +
        '</h1>' +
      '</div>' +
      '<div style="padding:24px 28px 30px;background:#ffffff;border:1px solid #efe7dd;' +
      'border-top:none;border-radius:0 0 14px 14px;font-size:15px;">' +
        '<p style="margin:0 0 14px;">Your enquiry has landed with me, and I read every ' +
        'one personally. Here is what you sent:</p>' +
        summaryTable(row) +
        '<p style="margin:18px 0 14px;">I will get back to you with next steps within ' +
        '<strong>' + esc(REPLY_HOURS) + '</strong>.</p>' +
        '<p style="margin:0 0 22px;">In the meantime, you are welcome to ' +
        '<a href="' + esc(LINKEDIN) + '" style="color:#b08968;">connect on LinkedIn</a>.</p>' +
        '<p style="margin:0;color:#6b6b73;">Warmly,<br><strong style="color:#2b2b33;">' +
        esc(FROM_NAME) + '</strong><br>' + esc(FROM_NAME) + ' &middot; ' + esc(STUDIO) + '</p>' +
      '</div>' +
      '<p style="margin:16px 0 0;font-family:Arial,sans-serif;font-size:11px;color:#a7a7ad;' +
      'text-align:center;">You received this because you submitted an enquiry on the ' +
      esc(FROM_NAME) + ' website. No further emails unless we are in touch.</p>' +
    '</div>';

  MailApp.sendEmail({
    to: row.email,
    subject: subject,
    name: FROM_NAME,
    body: plain,
    htmlBody: html
  });
}

/* ---------- Email: internal alert to you ---------- */
function sendInternalAlert(row) {
  var to = ALERT_TO || Session.getEffectiveUser().getEmail();
  if (!to) return;
  if (!reserveDailySend()) return;  // Respect the daily send cap.

  var who = titleCase(row.name) || 'Someone';
  var subject = 'New website enquiry - ' + who + (row.service ? ' - ' + row.service : '');

  var plain =
    'New enquiry from your website:\n\n' +
    bullet('Name', row.name) +
    bullet('Email', row.email) +
    bullet('Service', row.service) +
    bullet('Estimate', row.estimate) +
    bullet('Budget', row.budget) +
    bullet('Source', row.source) +
    '\nMessage:\n' + (row.message || '-') + '\n';

  var html =
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;color:#222;line-height:1.55;">' +
      '<h2 style="margin:0 0 4px;font-size:18px;">New website enquiry</h2>' +
      '<p style="margin:0 0 16px;color:#666;font-size:13px;">Just arrived via your enquiry form.</p>' +
      summaryTable(row, true) +
      '<p style="margin:16px 0 6px;font-weight:bold;">Message</p>' +
      '<p style="margin:0;padding:12px 14px;background:#f6f6f8;border-radius:8px;white-space:pre-wrap;">' +
        esc(row.message || '-') +
      '</p>' +
      (isValidEmail(row.email)
        ? '<p style="margin:18px 0 0;"><a href="mailto:' + esc(row.email) +
          '?subject=' + encodeURIComponent('Re: your enquiry') +
          '" style="display:inline-block;padding:10px 18px;background:#b08968;color:#fff;' +
          'text-decoration:none;border-radius:8px;font-size:14px;">Reply to ' + esc(who) + '</a></p>'
        : '') +
    '</div>';

  var options = { name: FROM_NAME + ' - Website', body: plain, htmlBody: html };
  if (isValidEmail(row.email)) options.replyTo = row.email;  // Reply goes straight to the client.

  MailApp.sendEmail(to, subject, plain, options);
}

/* ---------- Helpers ---------- */
// Normalise a submitted name to Title Case: "DIVYA SHARMA" / "divya sharma" -> "Divya Sharma".
function titleCase(s) {
  s = String(s == null ? '' : s).trim().replace(/\s+/g, ' ');
  if (!s) return '';
  return s.toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
}

function summaryTable(row, includeEmail) {
  var rows = [];
  if (includeEmail) rows.push(trow('Email', row.email));
  rows.push(trow('Service', row.service || '-'));
  if (row.estimate) rows.push(trow('Estimate', row.estimate));
  rows.push(trow('Budget', row.budget || 'Not specified'));
  return '<table style="width:100%;border-collapse:collapse;font-size:14px;">' + rows.join('') + '</table>';
}

function trow(label, value) {
  return '<tr>' +
    '<td style="padding:7px 10px;background:#faf6f1;border:1px solid #efe7dd;width:34%;' +
    'color:#6b6b73;">' + esc(label) + '</td>' +
    '<td style="padding:7px 10px;border:1px solid #efe7dd;">' + esc(value) + '</td>' +
    '</tr>';
}

function bullet(label, value) {
  return value ? '  - ' + label + ': ' + value + '\n' : '';
}

function isValidEmail(s) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || ''));
}

// Reserve one send against today's cap. Returns false once the cap is hit, so
// callers skip sending. Runs inside doPost's script lock, so the read-then-write
// is race-free. Any storage hiccup fails open - a real enquiry is never blocked.
function reserveDailySend() {
  try {
    var props = PropertiesService.getScriptProperties();
    var key = 'mailCount:' + Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'UTC', 'yyyy-MM-dd');
    var n = parseInt(props.getProperty(key) || '0', 10) || 0;
    if (n >= MAX_EMAILS_PER_DAY) return false;
    props.setProperty(key, String(n + 1));
    return true;
  } catch (e) {
    return true;
  }
}

// True if this address was already sent a welcome in the last few minutes -
// stops the public endpoint being used to repeatedly email one victim.
function welcomeThrottled(email) {
  try {
    var cache = CacheService.getScriptCache();
    var key = 'welcomed:' + String(email).toLowerCase();
    if (cache.get(key)) return true;
    cache.put(key, '1', 600);  // remember for 10 minutes
    return false;
  } catch (e) {
    return false;
  }
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function logMailError(which, err) {
  try { console.error('Email (' + which + ') failed: ' + err); } catch (ignore) {}
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
