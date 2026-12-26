/* ==========================================================================
   ECHO ECHO — HERO FOOD SHUFFLE (display only)

   The home hero's food photograph crossfades to the next dish every few
   seconds; the craving thumbnails under the hero pick a dish directly.

   Smooth under a page that is re-rendered with innerHTML:
   * The current index lives HERE, and the markup is drawn already showing
     it, so a re-render never jumps back to the first photo.
   * All photos are stacked in one fixed frame; only opacity changes, so
     nothing moves or resizes (no layout shift).
   * Only the current and the next photo carry a real src; each later one is
     loaded one turn ahead (the next photo is always preloaded).
   * One interval for the whole page, started when a hero is on screen and
     cleared as soon as none is. It skips its turn while the tab is hidden or
     the pointer/focus is on the hero, and never runs with reduced motion.
   ========================================================================== */
import { esc } from './kit.js';

const INTERVAL_MS = 4800;
let index = 0;
let count = 0;
let timer = null;
let bound = false;

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rootEl = () => (typeof document === 'undefined' ? null : document.querySelector('[data-food-shuffle]'));

/* photos: [{ src, srcset?, alt, position? }] */
export function FoodShuffle(photos, { label = 'Food from the campus cafés' } = {}) {
  count = photos.length;
  if (!count) return '';
  if (index >= count) index = 0;
  const next = (index + 1) % count;
  return `<div class="fs" data-food-shuffle role="group" aria-roledescription="carousel" aria-label="${esc(label)}">
    ${photos.map((p, i) => {
      const live = i === index || i === next;
      const a = (n, v) => (v ? (live ? `${n}="${esc(v)}"` : `data-${n}="${esc(v)}"`) : '');
      return `<img class="fs-img${i === index ? ' is-on' : ''}" data-i="${i}" ${a('srcset', p.srcset)} ${a('src', p.src)}
        sizes="(max-width: 759px) 100vw, 50vw" alt="${i === index ? esc(p.alt || '') : ''}" ${i === index ? '' : 'aria-hidden="true"'}
        style="object-position:${esc(p.position || '50% 50%')}" decoding="async" ${i === index ? 'fetchpriority="high"' : ''} data-fallback="hide">`;
    }).join('')}
  </div>`;
}

/* "A little something for your cravings": arrows and three-up thumbnails. */
export function CravingStrip(photos, heading = 'A little something for your cravings') {
  if (!photos.length) return '';
  return `<section class="crave" aria-label="${esc(heading)}">
    <h2 class="crave-h">${esc(heading)}</h2>
    <div class="crave-row">
      <button type="button" class="crave-arrow" data-fs-step="-1" aria-label="Previous dish"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>
      <div class="crave-thumbs">${photos.map((p, i) => `<button type="button" class="crave-thumb" data-fs-go="${i}"
          aria-label="Show ${esc(p.name || p.alt || 'dish')}" ${i === index ? 'aria-current="true"' : ''}>
          <img src="${esc(p.thumb || p.src)}" alt="" loading="lazy" decoding="async" style="object-position:${esc(p.position || '50% 50%')}" data-fallback="hide"></button>`).join('')}</div>
      <button type="button" class="crave-arrow" data-fs-step="1" aria-label="Next dish"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
  </section>`;
}

function load(im) {
  for (const n of ['srcset', 'src']) {
    const v = im.getAttribute(`data-${n}`);
    if (v) { im.setAttribute(n, v); im.removeAttribute(`data-${n}`); }
  }
}

function show(i, { scroll = false } = {}) {
  const root = rootEl();
  if (!root || !count) return;
  index = ((i % count) + count) % count;
  const nxt = (index + 1) % count;
  for (const im of root.querySelectorAll('.fs-img')) {
    const n = Number(im.dataset.i);
    if (n === index || n === nxt) load(im);
    const on = n === index;
    im.classList.toggle('is-on', on);
    if (on) im.removeAttribute('aria-hidden'); else im.setAttribute('aria-hidden', 'true');
  }
  for (const b of document.querySelectorAll('[data-fs-go]')) {
    const on = Number(b.dataset.fsGo) === index;
    if (on) {
      b.setAttribute('aria-current', 'true');
      if (scroll) b.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
    } else b.removeAttribute('aria-current');
  }
}

function tick() {
  const root = rootEl();
  if (!root) { stop(); return; }
  if (document.hidden || root.closest('.fs-host')?.matches(':hover, :focus-within')) return;
  show(index + 1);
}
function stop() { if (timer) clearInterval(timer); timer = null; }

function bind() {
  if (bound || typeof document === 'undefined') return;
  bound = true;
  document.addEventListener('click', (e) => {
    const go = e.target.closest?.('[data-fs-go]');
    const step = e.target.closest?.('[data-fs-step]');
    if (go) show(Number(go.dataset.fsGo));
    else if (step) show(index + Number(step.dataset.fsStep), { scroll: true });
  });
  let x0 = null;
  document.addEventListener('touchstart', (e) => { x0 = e.target.closest?.('[data-food-shuffle]') ? e.touches[0].clientX : null; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1), { scroll: true });
  }, { passive: true });
}

/* Call after every render: starts, keeps or stops the one timer. */
export function syncFoodShuffle() {
  bind();
  const root = rootEl();
  if (!root || count < 2 || reduced()) { stop(); return; }
  if (!timer) timer = setInterval(tick, INTERVAL_MS);
}
