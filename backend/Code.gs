/**
 * Gjuliano & Amal: replies and guest book, stored in a Google Sheet.
 * Setup steps are in backend/README.md.
 */
const SHEET_RSVP = 'RSVP';
const SHEET_WISHES = 'Wishes';
const RSVP_HEAD = ['Time', 'Name', 'Attending', 'Guests', 'Note', 'Language'];
const WISH_HEAD = ['Time', 'Name', 'Message', 'Language', 'Hide (type anything to hide)', 'Drawing (do not edit)'];

function doPost(e) {
  try {
    const d = JSON.parse((e.postData && e.postData.contents) || '{}');
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (d.type === 'rsvp') {
        if (!clean(d.name, 80)) return json({ ok: false, error: 'Name missing' });
        sheet(ss, SHEET_RSVP, RSVP_HEAD).appendRow([
          new Date(), clean(d.name, 80), d.attending === 'yes' ? 'Yes' : 'No',
          Math.max(0, Math.min(20, Number(d.guests) || 0)), clean(d.note, 500), clean(d.lang, 5),
        ]);
      } else if (d.type === 'wish') {
        const drawing = validDrawing(d.drawing) ? d.drawing : '';
        if (!clean(d.message, 400) && !drawing) return json({ ok: false, error: 'Message missing' });
        sheet(ss, SHEET_WISHES, WISH_HEAD).appendRow([
          new Date(), clean(d.name, 60), clean(d.message, 400), clean(d.lang, 5), '', drawing,
        ]);
      } else {
        return json({ ok: false, error: 'Unknown type' });
      }
    } finally {
      lock.releaseLock();
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'wishes') {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_WISHES);
    const rows = sh ? sh.getDataRange().getValues().slice(1) : [];
    const wishes = rows
      .filter(function (r) { return (r[2] || r[5]) && !r[4]; })   // skip rows marked in the Hide column
      .map(function (r) {
        return { name: String(r[1]).replace(/^'/, ''), message: String(r[2]).replace(/^'/, ''), drawing: validDrawing(r[5]) ? String(r[5]) : '' };
      })
      .reverse()
      .slice(0, 300);
    return json({ ok: true, wishes: wishes });
  }
  return json({ ok: true });
}

function sheet(ss, name, head) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(head);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Trim, cap the length, and stop a guest's text from being read as a spreadsheet formula.
function clean(v, max) {
  v = String(v == null ? '' : v).trim().slice(0, max);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

// A drawing is a list of pen strokes: "M120 300L126 304...". Anything else is refused.
function validDrawing(d) {
  return typeof d === 'string' && d.length <= 45000 && /^(?:[ML]\d{1,4} \d{1,4})+$/.test(d);
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
