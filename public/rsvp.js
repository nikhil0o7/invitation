export function googleFormLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const short = url.hostname === 'forms.gle' && /^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    const full = url.hostname === 'docs.google.com' && /^\/forms\/d\/(?:e\/)?[A-Za-z0-9_-]+\/viewform\/?$/.test(url.pathname);
    return short || full ? url.href : null;
  } catch { return null; }
}

export function initRsvp(config) {
  const link = document.getElementById('google-rsvp-link');
  const status = document.getElementById('form-status');
  const help = document.getElementById('rsvp-google-help');
  const href = googleFormLink(config.rsvp.googleFormUrl);
  link.hidden = !href;
  help.hidden = !href;
  if (href) {
    link.href = href;
    status.textContent = '';
  } else {
    link.removeAttribute('href');
    status.textContent = 'Our RSVP form will be available soon.';
  }
}
