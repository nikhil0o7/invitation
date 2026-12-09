import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { wedding } from './public/config.js';
import { readLocalEnv, validScriptUrl, sendToGoogle } from './lib/google-rsvp.mjs';

const root = path.resolve(fileURLToPath(new URL('./public/', import.meta.url)));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };
export function validateRsvp(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return 'Invalid response.';
  if (typeof p.website !== 'string' || p.website) return 'Unable to accept this response.';
  if (typeof p.id !== 'string' || !/^[a-f0-9-]{36}$/i.test(p.id)) return 'Invalid submission ID.';
  if (typeof p.name !== 'string' || !p.name.trim() || p.name.length > 100) return 'Please enter your name.';
  if (typeof p.email !== 'string' || p.email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) return 'Please enter a valid email.';
  if (!Number.isInteger(p.guests) || p.guests < 1 || p.guests > wedding.rsvp.maxGuests) return 'Please check your party size.';
  return null;
}
export function createApp(options = {}) {
  const local = readLocalEnv();
  const scriptUrl = options.scriptUrl ?? process.env.GOOGLE_APPS_SCRIPT_URL ?? local.GOOGLE_APPS_SCRIPT_URL ?? wedding.rsvp.googleScriptUrl;
  const secret = options.secret ?? process.env.RSVP_SHARED_SECRET ?? local.RSVP_SHARED_SECRET ?? '';
  const fetchImpl = options.fetchImpl || fetch;
  const configured = validScriptUrl(scriptUrl) && secret.length >= 32;
  const rates = new Map();
  return http.createServer(async (req, res) => {
    const json = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cache-Control', 'no-store');
    let url;
    try { url = new URL(req.url, 'http://localhost'); } catch { return json(400, { error: 'Invalid URL' }); }
    if (url.pathname === '/api/status' && req.method === 'GET') {
      return json(200, { rsvpConfigured: configured });
    }
    if (url.pathname === '/api/rsvp' && req.method === 'POST') {
      if (!configured) return json(503, { error: 'RSVP delivery is not connected yet. Please try again later.' });
      // Reject cross-site browser submissions. No credentials or guest data reach a public Sheet.
      if (req.headers['sec-fetch-site'] === 'cross-site') return json(403, { error: 'Please submit from the invitation page.' });
      const ip = req.socket.remoteAddress;
      const now = Date.now();
      for (const [key, value] of rates) if (value.expires < now) rates.delete(key);
      const rate = rates.get(ip) || { count: 0, expires: now + 60000 };
      if (++rate.count > 10) return json(429, { error: 'Please wait a minute before trying again.' });
      rates.set(ip, rate);
      try {
        const chunks = []; let size = 0;
        for await (const chunk of req) { size += chunk.length; if (size > 12000) return json(413, { error: 'Your response is too large.' }); chunks.push(chunk); }
        const body = Buffer.concat(chunks).toString('utf8');
        let payload;
        try { payload = JSON.parse(body); } catch { return json(400, { error: 'Invalid response format.' }); }
        const error = validateRsvp(payload);
        if (error) return json(400, { error });
        // Keep the deployed Google script's schema while collecting only name,
        // email and party size. Removed choices cannot be supplied by the client.
        const response = { id: payload.id, name: payload.name.trim(), email: payload.email.trim().toLowerCase(), attendance: 'yes', guests: payload.guests, events: [wedding.rsvp.confirmationEvent || 'wedding'], dietary: '', message: '', website: '' };
        await sendToGoogle(scriptUrl, secret, response, fetchImpl);
        return json(200, { ok: true, confirmationId: payload.id });
      } catch (error) { return json(error.status || 502, { error: error.status === 409 ? error.message : 'We couldn’t confirm delivery to the hosts. Please try again; retries won’t create duplicates.' }); }
    }
    if (url.pathname.startsWith('/api/')) return json(404, { error: 'Not found' });
    if (!['GET', 'HEAD'].includes(req.method)) return json(405, { error: 'Method not allowed' });
    try {
      const relative = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const filename = path.resolve(root, `.${relative}`);
      if (!filename.startsWith(root + path.sep)) return json(403, { error: 'Forbidden' });
      const data = await readFile(filename);
      res.writeHead(200, { 'Content-Type': types[path.extname(filename)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch { json(404, { error: 'Not found' }); }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('PORT must be an integer between 1 and 65535.');
    process.exitCode = 1;
  } else {
    const server = createApp();
    const allowFallback = process.argv.includes('--dev') && !process.env.PORT;
    let retries = 0;
    server.on('error', error => {
      if (error.code === 'EADDRINUSE' && allowFallback && retries < 10) {
        console.log(`Port ${port} is in use; trying ${port + 1}…`);
        port++; retries++;
        server.listen(port, '0.0.0.0');
      } else {
        console.error(error.code === 'EADDRINUSE'
          ? `Port ${port} is already in use. Stop the other server or choose another PORT.`
          : `Unable to start the invitation server: ${error.message}`);
        process.exitCode = 1;
      }
    });
    server.on('listening', () => {
      console.log(`Wedding invitation ready: http://localhost:${port}`);
      console.log('RSVP uses Google Forms. Set its responder link in public/config.js.');
    });
    server.listen(port, '0.0.0.0');
  }
}
