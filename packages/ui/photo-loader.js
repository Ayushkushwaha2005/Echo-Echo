/* ==========================================================================
   ECHO ECHO — LOADING A LONG MENU'S PHOTOS, THE ONES ON SCREEN FIRST

   The browser's own loading="lazy" asks for every photo a fast scroll passes.
   Over HTTP/2 they all go out at once and share the connection, so the six on
   screen waited behind forty that had already gone by: 20 seconds on slow 3G.

   A tile drawn with `data-photo` (photo-tiles.js, `defer`) starts as a tiny
   preview held in the page itself, so it is never blank. This then fetches the
   real photos a few at a time, on screen first and then the nearest, and
   gives up on one that has scrolled away when another on screen needs its place. A photo that has
   loaded stays loaded: the next render draws it directly.
   ========================================================================== */
/* At once: every photo on a screenful, but only a few of those further off. */
export const MAX_ON_SCREEN = 12;
export const MAX_AHEAD = 6;
/* A request that has gone quiet stops holding a place in the queue. */
export const SLOW_MS = 6000;
/* Off-screen photos wait for the scroll to pause this long. */
const SETTLE_MS = 120;
/* A failed photo is asked for again after 1.5, 3, 6, 12 and 24 s; then its
   preview stays until the connection returns or the page is opened again. */
const RETRY_MS = 1500;
const TRIES = 6;

/* src -> the loaded Image. Holding it keeps the browser's copy alive. */
const loaded = new Map();
export const photoLoaded = (src) => loaded.has(src);

/* Which photos to fetch next, best first. `tiles` are { src, top, bottom }
   relative to the viewport; ones on screen come before any that are not, and
   while the page is scrolling they are the only ones worth starting. */
export function nextPhotos(tiles, height, busy = 0, scrolling = false) {
  const away = (t) => (t.bottom > 0 && t.top < height ? 0 : t.top >= height ? t.top - height + 1 : 1 - t.bottom);
  const seen = new Set();
  let n = busy;
  return tiles.map((t) => ({ src: t.src, away: away(t), top: t.top }))
    .sort((a, b) => a.away - b.away || a.top - b.top)
    .filter((t) => !seen.has(t.src) && seen.add(t.src))
    .filter((t) => (t.away === 0 ? n < MAX_ON_SCREEN : !scrolling && n < MAX_AHEAD) && ++n)
    .map((t) => t.src);
}

export function startPhotoLoader(root) {
  if (!root || typeof MutationObserver !== 'function') return;
  const near = new Set();       /* tiles within a few screens of the viewport */
  const active = new Map();     /* src -> { img, slow } being fetched */
  const tries = new Map();
  const resting = new Set();    /* failed, waiting to be tried again */
  let queued = false;
  let scrolling = false;
  let settle = 0;

  const show = (el) => {
    el.removeAttribute('loading');
    if (el.dataset.sizes) el.sizes = el.dataset.sizes;
    if (el.dataset.srcset) el.srcset = el.dataset.srcset;
    el.src = el.dataset.photo;
    delete el.dataset.photo;
    near.delete(el);
    io?.unobserve(el);
  };
  const tilesOf = (src) => [...root.querySelectorAll('img[data-photo]')].filter((el) => el.dataset.photo === src);

  const stop = (src) => {
    const a = active.get(src);
    if (!a) return;
    active.delete(src);
    clearTimeout(a.timer);
    a.img.onload = a.img.onerror = null;
    a.img.srcset = ''; a.img.removeAttribute('src');
  };

  const fetchPhoto = (src, el) => {
    const img = new Image();
    const a = { img, slow: false, timer: setTimeout(() => { a.slow = true; pump(); }, SLOW_MS) };
    active.set(src, a);
    const end = () => { active.delete(src); clearTimeout(a.timer); };
    img.onload = () => {
      end(); loaded.set(src, img);
      tilesOf(src).forEach(show);
      pump();
    };
    img.onerror = () => {
      end();
      const n = (tries.get(src) || 0) + 1;
      tries.set(src, n);
      resting.add(src);
      if (n < TRIES) setTimeout(() => { resting.delete(src); pump(); }, RETRY_MS * 2 ** (n - 1));
      pump();
    };
    img.decoding = 'async';
    if (el.dataset.sizes) img.sizes = el.dataset.sizes;
    /* One or the other: Safari starts a download for each as it is set. */
    if (el.dataset.srcset) img.srcset = el.dataset.srcset; else img.src = src;
  };

  const run = () => {
    queued = false;
    const tiles = [];
    for (const el of near) {
      if (!el.isConnected || !el.dataset.photo) { near.delete(el); continue; }
      const src = el.dataset.photo;
      if (loaded.has(src)) { show(el); continue; }
      if (resting.has(src)) continue;
      const r = el.getBoundingClientRect();
      tiles.push({ src, el, top: r.top, bottom: r.bottom });
    }
    /* A photo on screen that is waiting takes the connection from any that is not.
       Otherwise what has begun is left to finish, a redraw of the screen included. */
    const height = window.innerHeight;
    const onScreen = (t) => t.bottom > 0 && t.top < height;
    if (tiles.some((t) => onScreen(t) && !active.has(t.src))) {
      for (const src of [...active.keys()]) if (!tiles.some((t) => t.src === src && onScreen(t))) stop(src);
    }
    const busy = [...active.values()].filter((a) => !a.slow).length;
    const waiting = tiles.filter((t) => !active.has(t.src));
    for (const src of nextPhotos(waiting, height, busy, scrolling)) {
      fetchPhoto(src, waiting.find((t) => t.src === src).el);
    }
  };
  function pump() { if (!queued) { queued = true; requestAnimationFrame(run); } }

  window.addEventListener('scroll', () => {
    scrolling = true;
    clearTimeout(settle);
    settle = setTimeout(() => { scrolling = false; pump(); }, SETTLE_MS);
    pump();
  }, { passive: true, capture: true });

  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries) => {
    for (const e of entries) near[e.isIntersecting ? 'add' : 'delete'](e.target);
    pump();
  }, { rootMargin: '250% 0px' }) : null;

  /* The site redraws whole screens at a time, so new tiles are found as they appear. */
  const adopt = (node) => {
    if (node.nodeType !== 1) return;
    const found = node.matches('img[data-photo]') ? [node] : node.querySelectorAll('img[data-photo]');
    for (const el of found) { if (io) io.observe(el); else show(el); }
  };
  new MutationObserver((list) => {
    for (const m of list) {
      m.removedNodes.forEach((n) => { if (n.nodeType === 1 && io) n.querySelectorAll('img[data-photo]').forEach((el) => { io.unobserve(el); near.delete(el); }); });
      m.addedNodes.forEach(adopt);
    }
    pump();
  }).observe(root, { childList: true, subtree: true });
  adopt(root);
  /* Back online: try again whatever had been given time to fail. */
  window.addEventListener('online', () => { tries.clear(); resting.clear(); pump(); });
}
