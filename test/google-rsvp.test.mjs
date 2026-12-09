import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHmac, createHash, randomUUID } from 'node:crypto';
import vm from 'node:vm';
import { signedEnvelope } from '../lib/google-rsvp.mjs';
import { createApp } from '../server.mjs';

const secret = 'test-only-secret-that-is-long-enough-for-validation';
const events = [{ id: 'mehendi', name: 'Mehendi' }, { id: 'pellikuthuru', name: 'Pellikuthuru' }, { id: 'wedding', name: 'The Wedding' }];
const guest = () => ({ id: randomUUID(), name: 'Test Guest', email: 'guest@example.com', attendance: 'yes', guests: 2, events: ['wedding'], dietary: 'Vegetarian', message: '', website: '' });
async function googleHarness() {
  const sheets = new Map();
  function sheet(name) {
    const data = [];
    const api = { data, setFrozenRows() {}, getLastRow: () => data.length, appendRow: row => data.push([...row]) };
    api.getRange = (row, column, height = 1, width = 1) => {
      const range = {
        setValues(values) { values.forEach((valuesRow, i) => { data[row - 1 + i] ||= []; valuesRow.forEach((value, j) => { data[row - 1 + i][column - 1 + j] = value; }); }); return range; },
        getValues() { return Array.from({ length: height }, (_, i) => Array.from({ length: width }, (_, j) => data[row - 1 + i]?.[column - 1 + j] ?? '')); },
        getValue: () => data[row - 1]?.[column - 1],
        clearContent() { for (let i = 0; i < height; i++) for (let j = 0; j < width; j++) if (data[row - 1 + i]) data[row - 1 + i][column - 1 + j] = ''; },
        setFontWeight: () => range, setBackground: () => range,
        createTextFinder(value) { return { matchEntireCell() { return this; }, findNext() { const index = data.findIndex((r, i) => i >= row - 1 && i < row - 1 + height && r[column - 1] === value); return index < 0 ? null : { getRow: () => index + 1 }; } }; },
      };
      return range;
    };
    sheets.set(name, api); return api;
  }
  const spreadsheet = { getId: () => 'test-sheet', getUrl: () => 'https://docs.google.com/spreadsheets/d/test-sheet', setSpreadsheetTimeZone() {}, getSheetByName: name => sheets.get(name), insertSheet: sheet };
  const props = new Map(); let locked = false;
  const context = vm.createContext({
    SpreadsheetApp: { create: () => spreadsheet, openById: () => spreadsheet, flush() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => props.get(key), setProperty: (key, value) => props.set(key, value) }) },
    LockService: { getScriptLock: () => ({ waitLock() { locked = true; }, hasLock: () => locked, releaseLock() { locked = false; } }) },
    Logger: { log() {} },
    Utilities: { Charset: { UTF_8: 'utf8' }, DigestAlgorithm: { SHA_256: 'sha256' }, computeDigest: (_, value) => [...createHash('sha256').update(value).digest()], computeHmacSha256Signature: (value, key) => [...createHmac('sha256', key).update(value).digest()] },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: value => ({ setMimeType: () => JSON.parse(value) }) },
  });
  const source = (await readFile(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8')).replace('/*SETTINGS*/ null', JSON.stringify({ secret, events, maxGuests: 6, title: 'Test RSVPs', timeZone: 'America/Los_Angeles' }));
  vm.runInContext(source, context); context.setup();
  return { sheets, post: p => context.doPost({ postData: { contents: JSON.stringify(signedEnvelope(p, secret)) } }), raw: envelope => context.doPost({ postData: { contents: JSON.stringify(envelope) } }) };
}
test('Google script writes the guest, selected events, history and summary', async () => {
  const h = await googleHarness(); const p = guest();
  assert.equal(h.post(p).ok, true);
  assert.equal(h.sheets.get('History').data.length, 2);
  assert.equal(h.sheets.get('RSVPs').data[1][2], p.name);
  assert.equal(h.sheets.get('RSVPs').data[1][8], 'Yes');
  assert.equal(h.sheets.get('Summary').data[1][2], 2);
  assert.equal(h.sheets.get('Summary').data[4][2], 2);
});
test('retries do not duplicate guests; revised household RSVP updates totals', async () => {
  const h = await googleHarness(); const p = guest();
  h.post(p); h.post(p);
  assert.equal(h.sheets.get('History').data.length, 2);
  const revised = { ...p, id: randomUUID(), guests: 4, events: ['mehendi', 'wedding'] };
  h.post(revised); h.post(p); // Retrying the older response must not revert the update.
  assert.equal(h.sheets.get('History').data.length, 3);
  assert.equal(h.sheets.get('RSVPs').data[1][5], 4);
  assert.equal(h.sheets.get('Summary').data[1][2], 4);
  h.post({ ...p, id: randomUUID(), attendance: 'no', guests: 0, events: [], dietary: '' });
  assert.equal(h.sheets.get('Summary').data[1][2], 0);
  assert.equal(h.sheets.get('Summary').data[1][3], 1);
});
test('invalid signatures, expired requests and changed payloads cannot alter a response', async () => {
  const h = await googleHarness(); const p = guest();
  assert.equal(h.raw({ ...signedEnvelope(p, secret), signature: '0'.repeat(64) }).ok, false);
  assert.equal(h.raw({ ...signedEnvelope(p, secret), timestamp: '1000000000000' }).ok, false);
  assert.equal(h.sheets.get('History').data.length, 1);
  h.post(p);
  assert.equal(h.post({ ...p, guests: 5 }).ok, false);
  assert.equal(h.sheets.get('RSVPs').data[1][5], 2);
});
test('formula-like guest text is escaped in the history and current guest list', async () => {
  const h = await googleHarness(); const p = { ...guest(), name: '=HYPERLINK("bad")', message: '  =1+1' };
  h.post(p);
  for (const name of ['History', 'RSVPs']) { assert.equal(h.sheets.get(name).data[1][2][0], "'"); assert.equal(h.sheets.get(name).data[1][10][0], "'"); }
});
test('authenticated health check confirms readiness without writing a guest', async () => {
  const h = await googleHarness(); assert.equal(h.post({ id: randomUUID(), action: 'health' }).ready, true); assert.equal(h.sheets.get('History').data.length, 1);
});
test('HTTP API to signed Google script to sheet and confirmed response', async () => {
  const h = await googleHarness();
  const app = createApp({ scriptUrl: 'https://script.google.com/macros/s/test-deployment/exec', secret, fetchImpl: async (_, options) => ({ ok: true, json: async () => h.raw(JSON.parse(options.body)) }) });
  await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
  try {
    const p = guest(); const response = await fetch(`http://127.0.0.1:${app.address().port}/api/rsvp`, { method: 'POST', body: JSON.stringify(p) });
    assert.equal(response.status, 200); assert.equal((await response.json()).confirmationId, p.id); assert.equal(h.sheets.get('RSVPs').data[1][5], 2);
  } finally { await new Promise(resolve => app.close(resolve)); }
});
