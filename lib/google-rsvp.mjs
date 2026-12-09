import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';

export function readLocalEnv(filename = new URL('../.env', import.meta.url)) {
  try {
    const entries = {};
    for (const line of readFileSync(filename, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z_][A-Z_0-9]*)\s*=\s*(.*?)\s*$/);
      if (match) entries[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
    }
    return entries;
  } catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
}
export function validScriptUrl(value) {
  try { const url = new URL(value); return url.origin === 'https://script.google.com' && /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) && !url.search && !url.hash && !url.username && !url.password; } catch { return false; }
}
export function signedEnvelope(payload, secret) {
  const body = JSON.stringify(payload);
  const timestamp = String(Date.now());
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  return { timestamp, body, signature };
}
export async function sendToGoogle(scriptUrl, secret, payload, fetchImpl = fetch) {
  const response = await fetchImpl(scriptUrl, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(signedEnvelope(payload, secret)), signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error('Google did not acknowledge the request');
  const result = await response.json();
  if (result.ok !== true || result.confirmationId !== payload.id) throw new Error('Google did not confirm the response');
  return result;
}
