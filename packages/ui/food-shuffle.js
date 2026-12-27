/* ==========================================================================
   ECHO ECHO — HERO FOOD + CRAVING STRIP (display only)

   The home hero shows ONE fixed food photograph (no rotation, at the owner's
   direction, 27 Dec 2026). The craving strip under it is a row of dish
   thumbnails; its arrows scroll the row and never change the hero.
   ========================================================================== */
import { esc } from './kit.js';

/* photo: { src, srcset?, alt, position? } */
export function HeroFood(photo) {
  if (!photo) return '';
  return `<div class="fs">
    <img class="fs-img is-on" ${photo.srcset ? `srcset="${esc(photo.srcset)}"` : ''} src="${esc(photo.src)}"
      sizes="(max-width: 759px) 100vw, 50vw" alt="${esc(photo.alt || '')}"
      style="object-position:${esc(photo.position || '50% 50%')}" decoding="async" fetchpriority="high" data-fallback="hide">
  </div>`;
}

/* "A little something for your cravings": arrows and three-up thumbnails. */
export function CravingStrip(photos, heading = 'A little something for your cravings') {
  if (!photos.length) return '';
  const arrow = (dir, d, label) => `<button type="button" class="crave-arrow" data-crave-step="${dir}" aria-label="${label}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></button>`;
  return `<section class="crave" aria-label="${esc(heading)}">
    <h2 class="crave-h">${esc(heading)}</h2>
    <div class="crave-row">
      ${arrow(-1, 'M15 5l-7 7 7 7', 'Scroll dishes left')}
      <div class="crave-thumbs">${photos.map((p, i) => `<span class="crave-thumb"${i === 0 ? ' aria-current="true"' : ''}>
          <img src="${esc(p.thumb || p.src)}" alt="${esc(p.name || p.alt || '')}" loading="lazy" decoding="async" style="object-position:${esc(p.position || '50% 50%')}" data-fallback="hide"></span>`).join('')}</div>
      ${arrow(1, 'M9 5l7 7-7 7', 'Scroll dishes right')}
    </div>
  </section>`;
}

let bound = false;
/* Call after every render: wires the strip's arrows once (event delegation). */
export function bindCravingStrip() {
  if (bound || typeof document === 'undefined') return;
  bound = true;
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-crave-step]');
    if (!b) return;
    const row = b.parentElement?.querySelector('.crave-thumbs');
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    row?.scrollBy({ left: Number(b.dataset.craveStep) * row.clientWidth * 0.9, behavior: reduce ? 'auto' : 'smooth' });
  });
}
