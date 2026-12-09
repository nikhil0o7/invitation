import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.mjs';

const valid = { id: '12345678-1234-1234-1234-123456789abc', name: 'Test Guest', email: 'guest@example.com', guests: 2, website: '' };
const expected = { ...valid, attendance: 'yes', events: ['wedding'], dietary: '', message: '' };
const scriptUrl = 'https://script.google.com/macros/s/test-deployment/exec';
const secret = 'test-only-secret-that-is-long-enough-for-validation';
async function run(options, fn) {
  const server = createApp(options); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try { await fn(`http://127.0.0.1:${server.address().port}`); } finally { await new Promise(resolve => server.close(resolve)); }
}
const post = (url, payload) => fetch(`${url}/api/rsvp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
test('unconfigured Google destination cannot accept a response', async () => run({ scriptUrl: '', secret: '' }, async url => {
  assert.deepEqual(await (await fetch(`${url}/api/status`)).json(), { rsvpConfigured: false });
  assert.equal((await post(url, valid)).status, 503);
  assert.equal((await fetch(url)).status, 200);
}));
test('validated RSVP is forwarded and acknowledged', async () => {
  let received;
  await run({ scriptUrl, secret, fetchImpl: async (url, options) => { received = JSON.parse(JSON.parse(options.body).body); return { ok: true, json: async () => ({ ok: true, confirmationId: received.id }) }; } }, async url => {
    assert.equal((await post(url, valid)).status, 200); assert.deepEqual(received, expected);
  });
});
test('invalid party sizes, contact details, and malformed data cannot reach Google', async () => run({ scriptUrl, secret, fetchImpl: () => { assert.fail('Invalid RSVP forwarded'); } }, async url => {
  for (const change of [{ guests: 99 }, { guests: 0 }, { guests: -1 }, { guests: 1.5 }, { email: 'wrong' }, { name: ' ' }, { website: 'spam' }]) assert.equal((await post(url, { ...valid, ...change })).status, 400);
  assert.equal((await fetch(`${url}/api/rsvp`, { method: 'POST', body: 'oops' })).status, 400);
}));
test('removed form fields cannot override attendance or add data to the Sheet', async () => {
  let received;
  await run({ scriptUrl, secret, fetchImpl: async (_, options) => {
    received = JSON.parse(JSON.parse(options.body).body);
    return { ok: true, json: async () => ({ ok: true, confirmationId: received.id }) };
  } }, async url => {
    assert.equal((await post(url, { ...valid, attendance: 'no', events: ['mehendi'], dietary: 'Vegan', message: 'Old field' })).status, 200);
    assert.deepEqual(received, expected);
  });
});
test('unconfirmed Google response produces an error, never a success', async () => run({ scriptUrl, secret, fetchImpl: async () => ({ ok: true, json: async () => ({ ok: false }) }) }, async url => {
  const response = await post(url, valid); assert.equal(response.status, 502); assert.equal((await response.json()).ok, undefined);
}));
test('cross-site browser submissions are refused', async () => run({ scriptUrl, secret, fetchImpl: () => assert.fail('Cross-site submission forwarded') }, async url => {
  assert.equal((await fetch(`${url}/api/rsvp`, { method: 'POST', headers: { 'Sec-Fetch-Site': 'cross-site' }, body: JSON.stringify(valid) })).status, 403);
}));
test('private server configuration and response data are not publicly served', async () => run({ scriptUrl, secret }, async url => {
  for (const file of ['/.env', '/google-apps-script/Code.private.gs', '/api/rsvps']) assert.equal((await fetch(`${url}${file}`)).status, 404);
  const status = await (await fetch(`${url}/api/status`)).json();
  assert.deepEqual(status, { rsvpConfigured: true });
}));
test('configuration refuses arbitrary webhook destinations', async () => run({ scriptUrl: 'https://example.com/exec', secret }, async url => {
  assert.equal((await post(url, valid)).status, 503);
}));
