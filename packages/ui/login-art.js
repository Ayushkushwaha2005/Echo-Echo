/* ==========================================================================
   ECHO ECHO — CAMPUS CONTROL SIGN-IN: ORBITAL LEFT PANEL
   Restores the ripple + orbiting partner-logo animation on the left half
   while keeping the refined rose/slate sign-in card on the right.
   Logos live in brand/orbit. Respects prefers-reduced-motion.
   ========================================================================== */

const asset = (name) => new URL(`../../brand/orbit/${name}`, import.meta.url).href;

const LOGOS = {
  echo: { src: asset('echoecho-128.webp'), alt: 'ECHO ECHO' },
  edu: { src: asset('edusentinel-128.webp'), alt: 'EduSentinel' },
  sx: { src: asset('sentinel-x.svg'), alt: 'Sentinel X' },
  anygo: { src: asset('anygo-128.webp'), alt: 'AnyGo' },
};

/* [logo, size px, radius px, delay s, reverse] */
const ORBIT = [
  ['echo', 30, 100, 10, false], ['edu', 50, 210, 10, false], ['sx', 50, 210, 20, false],
  ['anygo', 30, 150, 20, true], ['sx', 30, 150, 10, true], ['echo', 50, 270, 10, true],
  ['anygo', 50, 270, 60, true], ['edu', 50, 320, 20, false],
];

let art = null;
/* Built once and reused so moving between sign-in steps never resets the orbit. */
function leftArt() {
  if (art) return art;
  const ripple = Array.from(
    { length: 11 },
    (_, i) => `<span class="al-ring${i === 10 ? ' dashed' : ''}" style="--s:${100 + i * 70}px;--o:${(0.24 - i * 0.02).toFixed(2)};--d:${(i * 0.06).toFixed(2)}s;--b:${(6 + i * 4) / 100}"></span>`,
  ).join('');
  const orbit = ORBIT.map(([k, size, r, delay, rev]) => `
    <span class="al-orbit${rev ? ' rev' : ''}" style="--r:${r};--delay:${-delay};--size:${size}px">
      <img src="${LOGOS[k].src}" alt="" width="${size}" height="${size}" decoding="async"></span>`).join('');
  const t = document.createElement('template');
  t.innerHTML = `<aside class="al-art" aria-hidden="true">
    <div class="al-ripple">${ripple}</div>
    <div class="al-stage">
      <span class="al-title">ECHO ECHO</span>
      ${orbit}
    </div>
    <p class="al-family">ECHO ECHO · EduSentinel · Sentinel X · AnyGo</p>
  </aside>`;
  art = t.content.firstElementChild;
  return art;
}

/* Wraps a sign-in card in the two-column layout with the orbital animation. */
export function animatedShell(node) {
  const card = node.querySelector('.auth-card') || node;
  const screen = document.createElement('div');
  screen.className = 'al-screen';
  const main = document.createElement('main');
  main.className = 'al-main';
  card.classList.add('al-card');
  card.querySelectorAll('input[type=password]').forEach(eye);
  card.querySelectorAll('.auth-btn').forEach((b) => b.classList.add('al-btn'));
  node.classList.add('al-step');
  main.append(node);
  screen.append(leftArt(), main);
  return screen;
}

/* Show / hide password while keeping focus and caret intact. */
function eye(input) {
  const wrap = document.createElement('span');
  wrap.className = 'al-pw-wrap';
  input.replaceWith(wrap);
  wrap.append(input);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'al-eye';
  b.setAttribute('aria-label', 'Show password');
  b.setAttribute('aria-pressed', 'false');
  const ICON_SHOW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const ICON_HIDE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0112 5c6.4 0 10 7 10 7a17.6 17.6 0 01-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a10.4 10.4 0 005.4-1.6"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/></svg>';
  b.innerHTML = ICON_SHOW;
  b.addEventListener('click', () => {
    const show = input.type === 'password';
    const [s, e] = [input.selectionStart, input.selectionEnd];
    input.type = show ? 'text' : 'password';
    b.innerHTML = show ? ICON_HIDE : ICON_SHOW;
    b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    b.setAttribute('aria-pressed', String(show));
    input.focus();
    try { input.setSelectionRange(s, e); } catch { /* unsupported input type */ }
  });
  wrap.append(b);
}
