// Run npm run setup:rsvp. Paste the GENERATED Code.private.gs into a NEW
// standalone Apps Script. Run setup(), then deploy: Execute as Me / Anyone.
const RSVP_SETTINGS = /*SETTINGS*/ null;

function setup() {
  if (!RSVP_SETTINGS || RSVP_SETTINGS.secret.length < 32) throw new Error('Use Code.private.gs from npm run setup:rsvp.');
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SPREADSHEET_ID');
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create(RSVP_SETTINGS.title);
  props.setProperty('SPREADSHEET_ID', ss.getId());
  ss.setSpreadsheetTimeZone(RSVP_SETTINGS.timeZone);
  ['History', 'RSVPs', 'Summary'].forEach(function(name) {
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    sheet.setFrozenRows(1);
    if (name !== 'Summary') {
      const headers = name === 'History' ? headers_() : headers_().slice(0, -1);
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#eee8db');
    }
  });
  refreshGuestList_(ss);
  Logger.log('Private RSVP spreadsheet: ' + ss.getUrl());
}
function headers_() {
  return ['Confirmation ID', 'Received at', 'Name', 'Email', 'Attending', 'Party size'].concat(RSVP_SETTINGS.events.map(function(e) { return e.name; }), ['Dietary preferences', 'Note', 'Payload hash']);
}
function spreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Run setup() first.');
  return SpreadsheetApp.openById(id);
}
function hex_(bytes) { return bytes.map(function(b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join(''); }
function safe_(value) { const text = String(value || ''); return /^[\s]*[=+@\-]/.test(text) || /^[\t\r\n]/.test(text) ? "'" + text : text; }
function hash_(payload) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(payload), Utilities.Charset.UTF_8)); }
function output_(data) { return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return output_({ service: 'Wedding RSVP', accepts: 'Signed POST requests only' }); }
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!RSVP_SETTINGS || !e || !e.postData || e.postData.contents.length > 20000) throw new Error('Invalid request');
    const envelope = JSON.parse(e.postData.contents);
    if (typeof envelope.timestamp !== 'string' || !/^\d{13}$/.test(envelope.timestamp) || Math.abs(Date.now() - Number(envelope.timestamp)) > 300000 || typeof envelope.body !== 'string' || typeof envelope.signature !== 'string' || !/^[a-f0-9]{64}$/.test(envelope.signature)) throw new Error('Invalid signature');
    const signature = hex_(Utilities.computeHmacSha256Signature(envelope.timestamp + '.' + envelope.body, RSVP_SETTINGS.secret, Utilities.Charset.UTF_8));
    let difference = 0;
    for (let i = 0; i < signature.length; i++) difference |= signature.charCodeAt(i) ^ envelope.signature.charCodeAt(i);
    if (difference) throw new Error('Invalid signature');
    const p = JSON.parse(envelope.body);
    if (!p || !/^[a-f0-9-]{36}$/i.test(p.id)) throw new Error('Invalid response');
    if (p.action === 'health') {
      const ss = spreadsheet_();
      if (!ss.getSheetByName('History') || !ss.getSheetByName('RSVPs') || !ss.getSheetByName('Summary')) throw new Error('Run setup');
      return output_({ ok: true, confirmationId: p.id, ready: true });
    }
    const ids = RSVP_SETTINGS.events.map(function(e) { return e.id; });
    if (typeof p.name !== 'string' || !p.name.trim() || p.name.length > 100 || typeof p.email !== 'string' || p.email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email) || ['yes', 'no'].indexOf(p.attendance) < 0 || !Number.isInteger(p.guests) || (p.attendance === 'yes' ? p.guests < 1 || p.guests > RSVP_SETTINGS.maxGuests : p.guests !== 0) || !Array.isArray(p.events) || p.events.length > ids.length || new Set(p.events).size !== p.events.length || p.events.some(function(id) { return ids.indexOf(id) < 0; }) || (p.attendance === 'yes' ? !p.events.length : p.events.length !== 0) || typeof p.message !== 'string' || p.message.length > 1000 || typeof p.dietary !== 'string' || p.dietary.length > 200 || p.website) throw new Error('Invalid response');
    lock.waitLock(15000);
    const ss = spreadsheet_();
    const history = ss.getSheetByName('History');
    const prior = history.getLastRow() > 1 ? history.getRange(2, 1, history.getLastRow() - 1, 1).createTextFinder(p.id).matchEntireCell(true).findNext() : null;
    const digest = hash_(p);
    if (prior && history.getRange(prior.getRow(), headers_().length).getValue() !== digest) throw new Error('Submission ID reused');
    if (!prior) {
      history.appendRow([p.id, new Date(), safe_(p.name), safe_(p.email.toLowerCase()), p.attendance === 'yes' ? 'Yes' : 'No', p.guests].concat(ids.map(function(id) { return p.events.indexOf(id) >= 0 ? 'Yes' : 'No'; }), [safe_(p.dietary), safe_(p.message), digest]));
      SpreadsheetApp.flush();
    }
    // Rebuild from history so retrying a partial update cannot double-count or
    // revert a more recent response from this household.
    refreshGuestList_(ss);
    SpreadsheetApp.flush();
    return output_({ ok: true, confirmationId: p.id });
  } catch (error) { return output_({ ok: false, error: 'Unable to record RSVP' }); }
  finally { if (lock.hasLock()) lock.releaseLock(); }
}
function refreshGuestList_(ss) {
  const history = ss.getSheetByName('History');
  const rows = history.getLastRow() > 1 ? history.getRange(2, 1, history.getLastRow() - 1, headers_().length).getValues() : [];
  const current = new Map();
  rows.forEach(function(row) {
    const copy = row.slice(0, -1);
    [2, 3, copy.length - 2, copy.length - 1].forEach(function(i) { copy[i] = safe_(copy[i]); });
    current.set(String(row[3]).toLowerCase(), copy);
  });
  const latest = Array.from(current.values());
  const guests = ss.getSheetByName('RSVPs');
  if (guests.getLastRow() > 1) guests.getRange(2, 1, guests.getLastRow() - 1, headers_().length - 1).clearContent();
  if (latest.length) guests.getRange(2, 1, latest.length, headers_().length - 1).setValues(latest);
  const yes = latest.filter(function(row) { return row[4] === 'Yes'; });
  const total = yes.reduce(function(sum, row) { return sum + Number(row[5]); }, 0);
  const summary = [['Celebration', 'Households attending', 'Guests attending', 'Households declining'], ['All responses', yes.length, total, latest.length - yes.length]];
  RSVP_SETTINGS.events.forEach(function(e, i) {
    const attending = yes.filter(function(row) { return row[6 + i] === 'Yes'; });
    summary.push([e.name, attending.length, attending.reduce(function(sum, row) { return sum + Number(row[5]); }, 0), '']);
  });
  ss.getSheetByName('Summary').getRange(1, 1, summary.length, 4).setValues(summary);
  ss.getSheetByName('Summary').getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#eee8db');
}
