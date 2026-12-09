// SVG geometry uses currentColor and cannot switch to an iPhone emoji font.
const shapes = {
  arrow: '<path d="M5 19 19 5M5 5h14v14"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  star: '<path d="M12 1c1.3 7.2 3.8 9.7 11 11-7.2 1.3-9.7 3.8-11 11C10.7 15.8 8.2 13.3 1 12 8.2 10.7 10.7 8.2 12 1Z"/>',
  sparkle: '<path d="m12 1 3.5 7.5L23 12l-7.5 3.5L12 23l-3.5-7.5L1 12l7.5-3.5Z"/>',
  diamond: '<path d="m12 3 9 9-9 9-9-9Z" fill="currentColor" stroke="none"/>',
  flower: Array.from({ length: 8 }, (_, i) => `<ellipse cx="12" cy="6.5" rx="2.5" ry="5" transform="rotate(${i * 45} 12 12)"/>`).join('') + '<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>',
  sprig: '<path d="M3 19q12 0 17-14M8 18Q3 13 4 9q7 1 7 7M13 13q-2-7 1-10 5 4 3 8M10 17q6 4 10 0-5-4-10 0"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
};
export function iconMarkup(name) {
  return `<svg class="ui-icon ui-icon--${name}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[name] || shapes.star}</svg>`;
}
export function createIcon(name) {
  const template = document.createElement('template');
  template.innerHTML = iconMarkup(name);
  return template.content.firstElementChild;
}
