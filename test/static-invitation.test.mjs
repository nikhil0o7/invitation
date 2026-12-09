import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { googleFormLink } from '../public/rsvp.js';

test('Google RSVP accepts responder links, not editor pages or unrelated destinations', () => {
  for (const url of ['https://forms.gle/example123', 'https://docs.google.com/forms/d/e/example123/viewform?usp=sharing', 'https://docs.google.com/forms/d/example123/viewform']) assert.equal(googleFormLink(url), url);
  for (const url of ['', 'javascript:alert(1)', 'https://docs.google.com/forms/d/example123/edit', 'https://script.google.com/macros/s/example/exec', 'https://forms.gle.evil.example/example123', 'https://user:password@forms.gle/example123', 'http://forms.gle/example123']) assert.equal(googleFormLink(url), null);
});
test('Google RSVP is a link flow without API calls or fake submission confirmation', async () => {
  const source = await readFile(new URL('../public/rsvp.js', import.meta.url), 'utf8');
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /fetch\(|sessionStorage|\/api\//);
  assert.doesNotMatch(html, /action="\/api\/rsvp"|name="attendance"|name="dietary"|name="message"/);
  assert.match(html, /id="google-rsvp-link"[^>]*hidden/);
});
test('bundled entry assets resolve beneath a GitHub Pages repository path', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const references = [...html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)].map(match => match[1]).filter(value => !/^https?:/.test(value));
  for (const reference of references) {
    const deployed = new URL(reference, 'https://nchalla5.github.io/Invitation/');
    assert.ok(deployed.pathname.startsWith('/Invitation/'), `${reference} escaped the project path`);
    await readFile(new URL(`../public/${reference.replace(/^\.\//, '')}`, import.meta.url));
  }
});
test('Pages deployment uploads only public assets, not private RSVP settings', async () => {
  const workflow = await readFile(new URL('../.github/workflows/pages.yml', import.meta.url), 'utf8');
  assert.match(workflow, /path: public/);
  assert.doesNotMatch(workflow, /path: \.\s|RSVP_SHARED_SECRET|GOOGLE_APPS_SCRIPT_URL/);
});
