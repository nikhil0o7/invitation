import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { wedding } from '../public/config.js';
import { readLocalEnv, validScriptUrl } from '../lib/google-rsvp.mjs';
const envFile = new URL('../.env', import.meta.url);
const existing = readLocalEnv(envFile);
const secret = existing.RSVP_SHARED_SECRET || randomBytes(32).toString('hex');
if (secret.length < 32 || !/^[A-Za-z0-9_-]+$/.test(secret)) throw new Error('The existing RSVP secret must be 32+ URL-safe characters.');
let scriptUrl = existing.GOOGLE_APPS_SCRIPT_URL || '';
const supplied = process.argv.indexOf('--url');
if (supplied >= 0) scriptUrl = process.argv[supplied + 1] || '';
else if (!process.argv.includes('--prepare')) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try { const answer = await rl.question('Deployed Apps Script /exec URL (Enter to prepare Google setup first): '); if (answer.trim()) scriptUrl = answer.trim(); } finally { rl.close(); }
}
if (scriptUrl && !validScriptUrl(scriptUrl)) throw new Error('Use https://script.google.com/macros/s/DEPLOYMENT_ID/exec');
const settings = { secret, title: `${wedding.groom} & ${wedding.bride} — Wedding RSVPs`, timeZone: wedding.timeZone, maxGuests: wedding.rsvp.maxGuests, events: wedding.events.map(({ id, name }) => ({ id, name })) };
const source = (await readFile(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8')).replace('/*SETTINGS*/ null', JSON.stringify(settings));
await writeFile(envFile, `# Private RSVP settings. Do not commit or share.\nGOOGLE_APPS_SCRIPT_URL=${scriptUrl}\nRSVP_SHARED_SECRET=${secret}\n`, { mode: 0o600 });
await writeFile(new URL('../google-apps-script/Code.private.gs', import.meta.url), source, { mode: 0o600 });
console.log('Prepared Google Apps Script: google-apps-script/Code.private.gs');
console.log('Private server settings saved to .env. Your secret has not been printed.');
console.log(scriptUrl ? 'Restart npm run dev, then run npm run check:rsvp.' : 'Create a project at https://script.google.com/home/start, paste Code.private.gs, and run setup(). Authorize it, then deploy as a web app (Execute as Me / Access Anyone). Run this command again with the /exec URL.');
