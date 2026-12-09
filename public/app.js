import { wedding as c } from './config.js';
import { initMotion } from './motion.js';
import { doodles } from './doodles.js';
import { initRsvp } from './rsvp.js';
import { createIcon } from './icons.js';
import { initMusic } from './music.js';

const $ = (id) => document.getElementById(id);
const text = (id, value) => { $(id).textContent = value; };
const date = (value, options = {}) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(`${value}T12:00:00Z`));
const longDate = value => date(value, { month: 'long', day: 'numeric', year: 'numeric' });
const el = (tag, className, value) => { const node = document.createElement(tag); if (className) node.className = className; if (value) node.textContent = value; return node; };
document.title = `${c.bride} & ${c.groom} · ${longDate(c.date)}`;
text('bride', c.bride); text('groom', c.groom); text('invitation', c.invitation);
text('hero-date', longDate(c.date)); $('hero-date').dateTime = c.date;
text('hero-location', c.shortLocation);
const weddingVenue = c.events.find(event => event.id === 'wedding');
text('hero-venue', [weddingVenue?.venue, weddingVenue?.city].filter(Boolean).join(' · '));
if (weddingVenue?.mapsUrl) $('hero-venue').href = weddingVenue.mapsUrl;
text('blessing', c.blessing); text('story', c.story);
text('artwork-subtitle', c.artworkSubtitle);
text('monogram', `${c.bride[0]} & ${c.groom[0]}`);
text('travel-title', c.travel.title); text('travel-body', c.travel.body); text('travel-note', c.travel.note);
$('city-map').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.location)}`;
text('rsvp-note', c.rsvp.note); text('deadline', longDate(c.rsvp.deadline));
text('footer-names', `${c.bride} & ${c.groom}`); text('footer-date', `${longDate(c.date)} · ${c.shortLocation}`);
text('draft-note', c.sampleNames ? 'Design draft · Sample couple names' : c.hashtag);
document.querySelector('meta[name=description]').content = `Celebrate the wedding of ${c.brideFullName || c.bride} and ${c.groomFullName || c.groom}. ${longDate(c.date)} · ${c.location}.`;
document.querySelector('.event-note').lastChild.textContent = c.events.some(e => !e.address) ? ' Please see each event for its location. Remaining venue details will be shared soon. All times are local to the venues.' : c.events.some(e => !e.startTime) ? ' Please see each event for its address and directions. Celebration timings will be shared soon.' : ' We can’t wait to celebrate with you. All times are local to the venues.';
const art = {
  flower: '<g fill="none" stroke="currentColor" stroke-width="1.3"><path d="M40 68C12 65 5 46 11 31 24 29 33 41 40 55 47 41 56 29 69 31 75 46 68 65 40 68Z"/><path d="M40 65C22 49 23 24 40 9 57 24 58 49 40 65Z"/><path d="M40 68C11 77 0 60 1 47 17 44 29 54 40 68 51 54 63 44 79 47 80 60 69 77 40 68ZM40 68v14M22 83h36"/><circle cx="40" cy="4" r="1.5"/><path d="M5 20h6m-3-3v6M66 15h6m-3-3v6"/></g>',
  sun: '<g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="40" cy="39" r="20"/><circle cx="40" cy="39" r="15"/><path d="M40 9V1m0 76v-8M10 39H2m76 0h-8M19 18l-6-6m54 54-6-6M19 60l-6 6m54-54-6 6M28 11l-3-7m30 70-3-7M12 27l-7-3m70 30-7-3M12 51l-7 3m70-30-7 3M28 67l-3 7M55 4l-3 7M24 84h32"/><path d="M30 43q10 9 20 0"/></g>',
  arch: '<g fill="none" stroke="currentColor" stroke-width="1.3"><path d="M10 79V37Q10 15 40 6 70 15 70 37v42M18 79V40q0-19 22-26 22 7 22 26v39M4 79h72M0 85h80M27 78V46q0-9 13-15 13 6 13 15v32M8 29h64M40 6V0"/><path d="M12 35q28 19 56 0" stroke-dasharray="2 3"/><path d="M36 76v-9h8v9m-4-9q-6-5 0-13 6 8 0 13Z"/></g>',
};
for (const [i, event] of c.events.entries()) {
  const card = el('article', `event-card ${event.color} reveal`);
  card.style.transitionDelay = `${i * 90}ms`;
  card.append(el('span', 'event-number', `0${i + 1}`));
  const doodle = event.image?.startsWith('doodle:') ? doodles[event.image.slice(7)] : null;
  const artwork = el('div', `event-art${doodle ? ' event-art-doodle' : event.image ? ' event-art-illustrated' : ''}`);
  if (doodle) {
    artwork.setAttribute('role', 'img'); artwork.setAttribute('aria-label', event.imageAlt || `${event.name} doodle`); artwork.innerHTML = doodle;
    artwork.querySelector('svg').setAttribute('aria-hidden', 'true');
  } else if (event.image) {
    const image = el('img', 'event-illustration'); image.src = new URL(event.image.replace(/^\//, ''), import.meta.url).href; image.alt = event.imageAlt || `${event.name} illustration`; image.loading = 'lazy'; image.decoding = 'async'; image.width = 720; image.height = 720;
    const frame = el('div', 'event-illustration-float'); frame.append(image); artwork.append(frame);
    const sparkle = el('span', 'illustration-sparkle'); sparkle.append(createIcon('sparkle')); sparkle.setAttribute('aria-hidden', 'true'); artwork.append(sparkle);
  } else {
    artwork.setAttribute('aria-hidden', 'true'); artwork.innerHTML = `<svg viewBox="0 0 80 90">${art[event.icon] || art.flower}</svg>`;
  }
  card.append(artwork);
  const when = el('time', 'event-date', date(event.date, { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()); when.dateTime = event.date; card.append(when);
  card.append(el('h3', '', event.name), el('p', 'event-subtitle', event.subtitle), el('p', 'event-description', event.description), el('div', 'event-rule'));
  const info = (icon, heading, content) => { const row = el('div', 'event-info'); const symbol = el('span'); symbol.append(createIcon(icon)); symbol.setAttribute('aria-hidden', 'true'); const copy = el('div'); copy.append(el('strong', '', heading)); if (content) copy.append(el('span', 'venue-address', content)); row.append(symbol, copy); card.append(row); };
  info('clock', event.time, event.timeNote); info('pin', event.venue, event.address || (event.city ? `${event.city} - Address coming soon` : ''));
  const dress = el('p', 'event-dress'); dress.append(el('span', '', 'THE DRESS NOTE'), document.createTextNode(event.dress)); card.append(dress);
  if (!event.address && !event.mapsUrl) {
    card.append(el('p', 'map-link', 'Address and directions coming soon'));
    $('events').append(card);
    continue;
  }
  const map = el('a', 'map-link', event.address ? 'View venue on Google Maps' : 'Explore Seattle on Google Maps');
  map.href = event.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address ? `${event.venue}, ${event.address}` : event.city)}`; map.target = '_blank'; map.rel = 'noopener noreferrer'; const mapArrow = el('span'); mapArrow.append(createIcon('arrow')); map.append(mapArrow); card.append(map); $('events').append(card);
}
// Midnight in the configured wedding timezone, independent of a visitor's timezone.
function zonedMidnight(value, zone) {
  const base = Date.parse(`${value}T00:00:00Z`);
  let target = base;
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(target);
    const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
    target += base - Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  }
  return target;
}
const target = zonedMidnight(c.date, c.timeZone);
function tick() {
  let n = Math.max(0, Math.floor((target - Date.now()) / 1000));
  for (const [id, divisor] of [['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]]) { text(id, String(Math.floor(n / divisor)).padStart(2, '0')); n %= divisor; }
  if (Date.now() >= target) text('countdown-caption', 'Our forever has begun');
}
tick(); setInterval(tick, 1000);
initRsvp(c);
initMusic(c.music);
initMotion(c);
