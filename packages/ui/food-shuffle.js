/* ==========================================================================
   ECHO ECHO — HERO FOOD SHUFFLE (display only)

   The home hero shows one plate (with a smaller side) at a time and
   crossfades to the next every few seconds, so the page feels like a counter
   full of food rather than a poster.

   How it stays smooth under a page that is re-rendered with innerHTML:
   * The current slide index lives HERE, not in the DOM, and the markup is
     drawn already showing it, so a re-render never jumps back to slide 0.
   * Every slide is stacked in the same fixed-ratio frame; only opacity
     changes, so nothing moves or resizes (no layout shift).
   * Only the current and the next slide carry a real src; the rest load just
     before their turn (the next one is always preloaded).
   * One interval for the whole page, started when a shuffle is on screen and
     cleared as soon as none is. It skips its turn while the tab is hidden or
     the pointer/focus is on the hero, and never starts with reduced motion.

   Controls: the craving thumbnails (data-fs-go), the arrows (data-fs-step)
   and a horizontal swipe on the hero. All are plain buttons with labels.
   ========================================================================== */
import { esc } from './kit.js';

const INTERVAL_MS = 4800;
let index = 0;
let count = 0;
let timer = null;
let bound = false;

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rootEl = () => (typeof document === 'undefined' ? null : document.querySelector('[data-food-shuffle]'));

/* plates: [{ src, alt, side?: { src, alt } }] — real menu/stock dish photos. */
export function FoodShuffle(plates, { label = 'Food from the campus cafés' } = {}) {
  count = plates.length;
  if (!count) return '';
  if (index >= count) index = 0;
  const next = (index + 1) % count;
  const img = (p, cls, i) => {
    const live = i === index || i === next;
    return `<img class="${cls}" ${live ? `src="${esc(p.src)}"` : `data-src="${esc(p.src)}"`} alt="${esc(p.alt || '')}"
      width="192" height="192" decoding="async" ${i === index ? 'fetchpriority="high"' : ''} data-fallback="hide">`;
  };
  return `<div class="fs" data-food-shuffle role="group" aria-roledescription="carousel" aria-label="${esc(label)}">
    ${plates.map((p, i) => `<figure class="fs-slide${i === index ? ' is-on' : ''}" data-i="${i}" ${i === index ? '' : 'aria-hidden="true"'}>
      <span class="fs-plate">${img(p, 'fs-main', i)}</span>
      ${p.side ? `<span class="fs-side">${img(p.side, 'fs-side-img', i)}</span>` : ''}
    </figure>`).join('')}
  </div>`;
}

/* The craving strip under the hero: thumbnails that pick the plate. */
export function CravingStrip(plates, heading = 'A little something for your cravings') {
  if (!plates.length) return '';
  return `<section class="crave" aria-label="${esc(heading)}">
    <h2 class="crave-h">${esc(heading)}</h2>
    <div class="crave-row">
      <button type="button" class="crave-arrow" data-fs-step="-1" aria-label="Previous dish">‹</button>
      <div class="crave-thumbs">${plates.map((p, i) => `<button type="button" class="crave-thumb" data-fs-go="${i}"
          aria-label="Show ${esc(p.name || p.alt || 'dish')}" ${i === index ? 'aria-current="true"' : ''}>
          <img src="${esc(p.src)}" alt="" width="192" height="192" loading="lazy" decoding="async" data-fallback="hide"></button>`).join('')}</div>
      <button type="button" class="crave-arrow" data-fs-step="1" aria-label="Next dish">›</button>
    </div>
  </section>`;
}

function show(i) {
  const root = rootEl();
  if (!root || !count) return;
  index = ((i % count) + count) % count;
  const nxt = (index + 1) % count;
  for (const s of root.querySelectorAll('.fs-slide')) {
    const n = Number(s.dataset.i);
    if (n === index || n === nxt) for (const im of s.querySelectorAll('img[data-src]')) { im.src = im.dataset.src; im.removeAttribute('data-src'); }
    const on = n === index;
    s.classList.toggle('is-on', on);
    if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
  }
  for (const b of document.querySelectorAll('[data-fs-go]')) {
    if (Number(b.dataset.fsGo) === index) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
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
    else if (step) show(index + Number(step.dataset.fsStep));
  });
  let x0 = null;
  document.addEventListener('touchstart', (e) => { x0 = e.target.closest?.('[data-food-shuffle]') ? e.touches[0].clientX : null; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

/* Call after every render: starts, keeps or stops the one timer. */
export function syncFoodShuffle() {
  bind();
  const root = rootEl();
  if (!root || count < 2 || reduced()) { stop(); return; }
  if (!timer) timer = setInterval(tick, INTERVAL_MS);
}
