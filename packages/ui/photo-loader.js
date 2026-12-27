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
/* Photos asked for and not one byte in for this long: the connection has frozen.
   Over HTTP/2 every photo shares it, so all of them would wait until the browser
   notices (10-20 s). They are asked for again on another connection instead.
   A slow network still brings bytes, so it is never mistaken for a frozen one. */
export const QUIET_MS = 2000;
/* Off-screen photos wait for the scroll to pause this long. */
const SETTLE_MS = 120;
/* A photo a fling carries across the screen faster than this is not asked for. */
const GLANCE_MS = 100;
/* A failed photo is asked for again after 1.5, 3, 6, 12 and 24 s; then its
   preview stays until the connection returns or the page is opened again. */
const RETRY_MS = 1500;
const TRIES = 6;

/* src -> { img, url }: the photo as downloaded, drawn from memory. Asking the
   browser for it again by its address could wait on the frozen connection. */
const loaded = new Map();
export const photoLoaded = (src) => loaded.get(src)?.url || null;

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

/* The file of a srcset a browser would pick: the smallest that fills the frame.
   Picked here so that what is fetched is exactly what is then drawn. */
export function pickFile(srcset, sizes, { density = 1, matches = () => false } = {}) {
  const frame = (sizes || '').split(',').map((s) => s.trim().match(/^(\(.*\))?\s*(\d+)px$/))
    .find((m) => m && (!m[1] || matches(m[1])));
  const all = (srcset || '').split(',').map((c) => c.trim().split(/\s+/))
    .map(([url, w]) => ({ url, w: parseInt(w, 10) })).sort((a, b) => a.w - b.w);
  const need = frame ? frame[2] * density : Infinity;
  return (all.find((f) => f.w >= need) || all[all.length - 1]).url;
}

export function startPhotoLoader(root) {
  if (!root || typeof MutationObserver !== 'function') return;
  const since = new WeakMap();  /* tile -> when it came on screen */
  const near = new Set();       /* tiles within a few screens of the viewport */
  const active = new Map();     /* src -> the AbortController of its download */
  const tries = new Map();
  const resting = new Set();    /* failed, waiting to be tried again */
  let queued = false;
  let scrolling = false;
  let settle = 0;
  let spare = false;            /* fetching on the second connection */
  let quiet = QUIET_MS;
  let watch = 0;

  /* Restarted by every byte that arrives. */
  const listen = () => {
    clearTimeout(watch);
    watch = active.size ? setTimeout(() => {
      [...active.keys()].forEach(stop);
      spare = !spare;
      quiet *= 2;
      pump();
    }, quiet) : 0;
  };
  const heard = () => { quiet = QUIET_MS; listen(); };

  const show = (el, file) => {
    el.src = file;
    delete el.dataset.photo;
    near.delete(el);
    io?.unobserve(el);
  };
  const tilesOf = (src) => [...root.querySelectorAll('img[data-photo]')].filter((el) => el.dataset.photo === src);

  const fileOf = (el) => (el.dataset.srcset
    ? pickFile(el.dataset.srcset, el.dataset.sizes, { density: window.devicePixelRatio || 1, matches: (q) => window.matchMedia(q).matches })
    : el.dataset.photo);

  const stop = (src) => {
    const ctl = active.get(src);
    active.delete(src);
    ctl?.abort();
  };

  const fetchPhoto = async (src, el) => {
    const ctl = new AbortController();
    const file = fileOf(el);
    active.set(src, ctl);
    if (active.size === 1) listen();
    let img = null;
    let url = null;
    try {
      /* Without cookies a request travels on a connection of its own: the spare. */
      const r = await fetch(file, { credentials: spare ? 'omit' : 'same-origin', signal: ctl.signal });
      if (!r.ok) throw new Error(String(r.status));
      const bytes = [];
      for (const body = r.body.getReader(); ;) {
        const { done, value } = await body.read();
        if (active.get(src) !== ctl) return;
        heard();
        if (done) break;
        bytes.push(value);
      }
      url = URL.createObjectURL(new Blob(bytes, { type: r.headers.get('content-type') || 'image/webp' }));
      img = new Image();
      await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    } catch { img = null; }
    if (!img && url) URL.revokeObjectURL(url);
    if (active.get(src) !== ctl) { if (img) URL.revokeObjectURL(url); return; }
    active.delete(src);
    listen();
    if (img) {
      loaded.set(src, { img, url });
      tilesOf(src).forEach((t) => show(t, url));
    } else {
      const n = (tries.get(src) || 0) + 1;
      tries.set(src, n);
      resting.add(src);
      if (n < TRIES) setTimeout(() => { resting.delete(src); pump(); }, RETRY_MS * 2 ** (n - 1));
    }
    pump();
  };

  const run = () => {
    queued = false;
    const tiles = [];
    for (const el of near) {
      if (!el.isConnected || !el.dataset.photo) { near.delete(el); continue; }
      const src = el.dataset.photo;
      if (loaded.has(src)) { show(el, photoLoaded(src)); continue; }
      if (resting.has(src)) continue;
      const r = el.getBoundingClientRect();
      tiles.push({ src, el, top: r.top, bottom: r.bottom });
    }
    /* A photo on screen that is waiting takes the connection from any that is not.
       Otherwise what has begun is left to finish, a redraw of the screen included. */
    const height = window.innerHeight;
    const onScreen = (t) => t.bottom > 0 && t.top < height;
    const now = performance.now();
    for (const t of tiles) {
      if (!onScreen(t)) since.delete(t.el);
      else if (!since.has(t.el)) since.set(t.el, now);
    }
    const passing = (t) => scrolling && now - since.get(t.el) < GLANCE_MS;
    if (tiles.some((t) => onScreen(t) && !active.has(t.src) && !passing(t))) {
      for (const src of [...active.keys()]) if (!tiles.some((t) => t.src === src && onScreen(t))) stop(src);
    }
    const busy = active.size;
    const waiting = tiles.filter((t) => !active.has(t.src) && !passing(t));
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
    for (const el of found) { if (io) io.observe(el); else show(el, fileOf(el)); }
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
