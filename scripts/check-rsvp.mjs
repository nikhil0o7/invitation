import { randomUUID } from 'node:crypto';
import { readLocalEnv, validScriptUrl, sendToGoogle } from '../lib/google-rsvp.mjs';
const env = readLocalEnv();
const url = process.env.GOOGLE_APPS_SCRIPT_URL || env.GOOGLE_APPS_SCRIPT_URL;
const secret = process.env.RSVP_SHARED_SECRET || env.RSVP_SHARED_SECRET || '';
if (!validScriptUrl(url) || secret.length < 32) {
  console.error('Google Sheets is not connected yet. Run npm run setup:rsvp and complete the Google deployment.');
  process.exitCode = 1;
} else {
  try {
    const result = await sendToGoogle(url, secret, { id: randomUUID(), action: 'health' });
    if (!result.ready) throw new Error('Spreadsheet not ready.');
    console.log('Connected: Google accepted the signature and confirmed the private RSVP spreadsheet. No guest data was written.');
  } catch {
    console.error('Connection failed. Check that setup() ran, deployment access is Anyone, and the deployed code matches Code.private.gs. Redeploy as a new version after changing code.');
    process.exitCode = 1;
  }
}
