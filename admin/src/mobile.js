/* ==========================================================================
   CAMPUS CONTROL — small-screen helpers (presentation only, Dec 2026)

   1. Tables: copies each column heading onto its cells as data-label, so on
      phones admin.css can show every row as a card with labelled
      fields instead of a cramped sideways-scrolling table.
   2. Navigation: keeps the current page's tab scrolled into view in the
      swipeable tab strip.
   Reads the DOM only; never changes data, handlers or behaviour.
   ========================================================================== */
const label = (root) => {
  for (const table of root.querySelectorAll('table.dtable')) {
    const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.trim());
    if (!heads.length) continue;
    for (const tr of table.querySelectorAll('tbody tr')) {
      [...tr.children].forEach((td, i) => {
        if (heads[i] && td.getAttribute('data-label') !== heads[i]) td.setAttribute('data-label', heads[i]);
      });
    }
  }
};

let lastActive = null;
const showActiveTab = () => {
  if (!matchMedia('(max-width: 1023px)').matches) return;
  const a = document.querySelector('.cc-nav .cc-navbtn[aria-current="page"]');
  if (!a || a === lastActive) return;
  lastActive = a;
  /* Centre the tab in the strip directly; no page scroll, no smooth-scroll stall. */
  const strip = a.closest('.cc-nav');
  if (!strip) return;
  const target = a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2;
  strip.scrollTo({ left: Math.max(0, target), behavior: 'auto' });
};

let queued = false;
const run = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; label(document); });
};

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const cc = document.querySelector('.cc.cc-drawer-open');
  if (cc) {
    cc.classList.remove('cc-drawer-open');
    document.querySelector('.cc-menu-trigger')?.setAttribute('aria-expanded', 'false');
  }
});

const start = () => {
  const app = document.getElementById('app');
  if (!app || typeof MutationObserver !== 'function') return;
  new MutationObserver(run).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  run();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
