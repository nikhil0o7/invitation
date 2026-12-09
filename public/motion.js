import { gatePortraitMarkup } from './gate-art.js';
// Transform-only motion; natural scrolling remains under the guest's control.
export function initMotion(config) {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const node = (tag, cls, text) => { const n = document.createElement(tag); n.className = cls; if (text) n.textContent = text; return n; };
  const decorative = n => { n.setAttribute('aria-hidden', 'true'); return n; };
  const clamp = n => Math.max(0, Math.min(1, n));
  let paused = reduce.matches;
  let entranceTimer;
  let entranceOpened = false;

  const gates = node('div', 'invitation-gates');
  for (const side of ['left', 'right']) {
    const door = decorative(node('div', `gate gate-${side}`));
    const person = side === 'left' ? 'bride' : 'groom';
    const portrait = node('div', `gate-portrait gate-portrait-${person}`);
    portrait.innerHTML = gatePortraitMarkup(person);
    portrait.append(node('span', 'gate-portrait-name', config[person]));
    door.append(node('div', 'gate-frame'), portrait);
    gates.append(door);
  }
  const seal = decorative(node('div', 'gate-seal'));
  seal.append(node('span', 'gate-seal-initials', `${config.bride[0]} & ${config.groom[0]}`), node('span', 'gate-seal-caption', 'AN INVITATION TO FOREVER'));
  const openButton = node('button', 'gate-open-button');
  openButton.type = 'button';
  openButton.setAttribute('aria-label', `Open ${config.bride} and ${config.groom}'s invitation${config.music?.enabled ? ' with music' : ''}`);
  gates.append(seal, openButton); document.body.append(gates);
  const pageContent = [...document.querySelectorAll('.site-header, main, footer')];
  openButton.addEventListener('click', openEntrance);
  function openEntrance() {
    if (entranceOpened) return;
    entranceOpened = true;
    // Keep play() in this click's activation context for Safari and other phones.
    document.dispatchEvent(new Event('invitation:open'));
    // Freeze the current peek before replacing its animation with the slow swing.
    // A transition cannot reliably start when another animation is removed
    // in the same style update, especially on mobile browsers.
    gates.querySelectorAll('.gate').forEach(door => {
      door.style.setProperty('--gate-start-transform', getComputedStyle(door).transform);
    });
    root.classList.remove('entrance-awaiting');
    openButton.disabled = true;
    pageContent.forEach(element => { element.inert = false; });
    clearTimeout(entranceTimer);
    gates.classList.add('gates-open');
    const finish = () => {
      root.classList.add('entrance-finished');
      gates.hidden = true;
      const heading = document.querySelector('#couple-names');
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    };
    entranceTimer = setTimeout(finish, paused ? 0 : 4300);
  }

  // A different petal layer in each scene, rather than a page-wide overlay over text.
  for (const selector of ['.hero', '.quote-section']) {
    const scene = document.querySelector(selector);
    const petals = decorative(node('div', 'petal-field'));
    for (let i = 0; i < 18; i++) {
      const petal = node('i', 'floating-petal');
      petal.style.cssText = `--x:${(i * 37 + 11) % 100}%;--delay:${-i * 1.17}s;--duration:${11 + i % 7}s;--drift:${(i % 2 ? 1 : -1) * (30 + i * 4)}px;--size:${7 + i % 6}px;--spin:${140 + i * 37}deg`;
      petals.append(petal);
    }
    scene.prepend(petals);
  }

  const rangoli = decorative(node('div', 'scroll-rangoli'));
  const petals = Array.from({ length: 16 }, (_, i) => `<ellipse cx="250" cy="145" rx="34" ry="102" transform="rotate(${i * 22.5} 250 250)"/>`).join('');
  rangoli.innerHTML = `<svg viewBox="0 0 500 500" fill="none" stroke="currentColor" stroke-width=".7"><circle cx="250" cy="250" r="242" stroke-dasharray="1 8"/><circle cx="250" cy="250" r="223"/>${petals}<circle cx="250" cy="250" r="86"/><circle cx="250" cy="250" r="65" stroke-dasharray="2 6"/></svg>`;
  document.querySelector('.invitation-section').prepend(rangoli);

  // Split by words to reveal each phrase without breaking screen-reader reading order.
  document.querySelectorAll('h2').forEach(heading => {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const texts = []; while (walker.nextNode()) texts.push(walker.currentNode);
    let index = 0;
    for (const text of texts) {
      const fragment = document.createDocumentFragment();
      for (const word of text.textContent.split(/(\s+)/)) {
        if (!word.trim()) { fragment.append(document.createTextNode(word)); continue; }
        const mask = node('span', 'word-mask');
        const inner = node('span', 'word-rise', word); inner.style.setProperty('--word-delay', `${index++ * 65}ms`);
        mask.append(inner); fragment.append(mask);
      }
      text.replaceWith(fragment);
    }
  });

  const sections = [...document.querySelectorAll('main>section')];
  const cards = [...document.querySelectorAll('.event-card')];
  cards.forEach((card, i) => card.style.setProperty('--card-index', i));
  const hero = document.querySelector('.hero');
  const palace = document.querySelector('.palace-wrap');
  const quote = document.querySelector('.quote-section');
  const travel = document.querySelector('.travel-art');
  const invitation = document.querySelector('.invitation-section');
  let queued = false;
  function render() {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    document.querySelector('.scroll-progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (paused || document.hidden) return;
    const h = innerHeight;
    const heroRect = hero.getBoundingClientRect();
    if (heroRect.bottom > 0) {
      const p = clamp(-heroRect.top / heroRect.height);
      palace.style.setProperty('--palace-y', `${p * 95}px`);
      palace.style.setProperty('--palace-turn', `${p * -5}deg`);
      hero.style.setProperty('--hero-progress', p);
    }
    const r = invitation.getBoundingClientRect();
    if (r.top < h && r.bottom > 0) rangoli.style.transform = `translate(-50%,-50%) rotate(${(h - r.top) / (h + r.height) * 100 - 50}deg)`;
    const q = quote.getBoundingClientRect();
    if (q.top < h && q.bottom > 0) quote.style.setProperty('--quote-turn', `${(h - q.top) / (h + q.height) * 100 - 50}deg`);
    const t = travel.getBoundingClientRect();
    if (t.top < h && t.bottom > 0) travel.style.setProperty('--postcard-turn', `${(clamp((h - t.top) / (h + t.height)) - .5) * 12}deg`);
    if (innerWidth <= 700) cards.forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const next = cards[i + 1]?.getBoundingClientRect();
      const p = next ? clamp(1 - (next.top - rect.top) / rect.height) : 0;
      card.style.setProperty('--stack-scale', 1 - p * .04);
    });
  }
  function requestRender() { if (!queued) { queued = true; requestAnimationFrame(render); } }
  addEventListener('scroll', requestRender, { passive: true });
  addEventListener('resize', requestRender, { passive: true });
  document.addEventListener('visibilitychange', requestRender);
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
    }), { threshold: .08 });
    document.querySelectorAll('.reveal:not(.hero-date-feature)').forEach(n => revealObserver.observe(n));
    const sceneObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('scene-active', entry.isIntersecting)), { rootMargin: '80px' });
    sections.forEach(n => sceneObserver.observe(n));
  } else document.querySelectorAll('.reveal').forEach(n => n.classList.add('visible'));

  function applyPreference() {
    root.classList.toggle('motion-paused', paused);
    root.classList.toggle('cinematic-motion', !paused);
    root.classList.toggle('js-motion', !paused);
    requestRender();
  }
  reduce.addEventListener('change', () => { paused = reduce.matches; applyPreference(); });
  applyPreference();
  if (scrollY < 50 && !location.hash) {
    root.classList.add('entrance-awaiting');
    pageContent.forEach(element => { element.inert = true; });
    openButton.focus({ preventScroll: true });
  } else {
    root.classList.add('entrance-finished');
    gates.hidden = true;
  }
}
