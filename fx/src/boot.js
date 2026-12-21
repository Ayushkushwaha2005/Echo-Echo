/* ==========================================================================
   ECHO ECHO — MOTION LAYER  (GSAP + Motion; depth is CSS 3D, no WebGL)

   One boot() for every surface. It never touches the app's data, handlers or
   markup: it only reads the DOM the app has drawn and animates it.

   The app redraws #app wholesale on every state change, so nothing here holds
   on to an element. A MutationObserver calls sync() after each draw, and
   sync() works out what is new:

     route change   -> new page: headline split, cards rise in on scroll
     same route     -> a tap or a data update: cards already shown are left
                       alone, so nothing flickers when you add to the cart

   Everything is switched off by prefers-reduced-motion (live, not a snapshot),
   and every effect degrades to "the page just appears".
   ========================================================================== */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { animate } from 'motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
const mqHover = matchMedia('(hover: hover) and (pointer: fine)');

/* Shared with the stage module (a separate entry), so it is a plain object on
   window rather than an import. */
const fx = (window.__echoFx = {
  reduced: mqReduce.matches,
  hero: false,          // a hero slot is on screen right now
  intro: 0,             // 0 -> 1 when the hero scene first arrives
  scroll: 0,            // 0 -> 1 while the hero scrolls out
  px: 0, py: 0,         // pointer, -1..1
  dark: false,
});

/* What each surface reveals as it scrolls into view. Selectors are the
   app's own classes; one that matches nothing costs nothing. */
const REVEAL = {
  web: '.ee-pick, .ee-cafcard, .cafcard, .ec-card, .ec-tile, .ec-step, .featured-dish, .role-card, .ee-band, .item, .tile, .card, .livegrid > *, .ee-pagehead',
  admin: '.cc-stat, .oh-stat, .oh-graph, .od-card, .pf-card, .wz-section, .card, .tile',
  shop: '.card, .tile, .kpi',
};
/* Only the welcome hero gets a headline entrance: it is the one moment meant
   to feel staged. Every other page simply arrives (see elevate.css). */
const HEADLINE = '.ee-hero .ee-display';
const HERO_FOLLOW = '.ee-hero .ee-eyebrow, .ee-hero .ee-lede, .ee-hero .ee-facts, .ee-hero-copy > p';
/* One easing for every JavaScript-driven move, matching --ease-ios in CSS. */
const EASE = 'power3.out';

let surface = 'web';
let triggers = [];
let lastRoute = null;
let seen = new Set();
const counted = new Set();
let lastCart = '';
let scrollWatched = false;

const routeKey = () => `${location.pathname}${location.hash}`;
const sig = (el) => `${el.className}|${(el.textContent || '').trim().slice(0, 48)}`;
const topLevel = (els, sel) => els.filter((el) => !el.parentElement?.closest(sel));

function killTriggers() {
  for (const t of triggers) t.kill();
  triggers = [];
}

/* ---- reveal -----------------------------------------------------------------
   Three cases, so nothing ever moves twice:
     on screen, new page, customer site   -> nothing: the page itself arrives
     on screen, anywhere else             -> a short, small stagger (admin and
                                             counter have no page transition),
                                             or, if it is data arriving late on
                                             a page already shown, a plain fade
     below the fold                       -> rises gently when scrolled to   */
const done = (els) => { for (const el of els) { el.classList.remove('fx-rv'); gsap.set(el, { clearProps: 'transform,opacity,visibility' }); } };
function reveal(isNewRoute) {
  const sel = REVEAL[surface];
  if (!sel || fx.reduced) return;
  const all = topLevel([...document.querySelectorAll(sel)], sel).filter((el) => !seen.has(sig(el))).slice(0, 80);
  if (!all.length) return;
  for (const el of all) seen.add(sig(el));
  const fold = innerHeight * 0.95;
  const inView = [], below = [];
  for (const el of all) (el.getBoundingClientRect().top < fold ? inView : below).push(el);

  if (inView.length && !(isNewRoute && surface === 'web')) {
    for (const el of inView) el.classList.add('fx-rv');
    if (isNewRoute) gsap.fromTo(inView, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: EASE, stagger: 0.03, onComplete: () => done(inView) });
    else gsap.fromTo(inView, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28, ease: 'power1.out', onComplete: () => done(inView) });
  }
  if (!below.length || innerWidth < 768) return;
  /* The class switches the element's own CSS transitions off while GSAP drives
     its transform, or the two would fight frame by frame. */
  for (const el of below) el.classList.add('fx-rv');
  gsap.set(below, { autoAlpha: 0, y: 16 });
  triggers.push(...ScrollTrigger.batch(below, {
    start: 'top 96%',
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE, stagger: 0.05, overwrite: true, onComplete: () => done(els) }),
  }));
  /* Never leave something hidden if ScrollTrigger cannot place it. */
  setTimeout(() => {
    const stuck = below.filter((el) => el.isConnected && el.classList.contains('fx-rv') && el.getBoundingClientRect().top < innerHeight);
    if (stuck.length) gsap.to(stuck, { autoAlpha: 1, y: 0, duration: 0.4, ease: EASE, onComplete: () => done(stuck) });
  }, 2500);
  if (isNewRoute) ScrollTrigger.refresh();
}

/* ---- page transition: one clock per page, carried across redraws ----------
   The app replaces the whole screen element on every redraw, including the
   one that follows a moment after a page opens. So the arrival is timed from
   the route change, and each new screen element joins the same animation at
   the point it has reached: it plays once, start to finish, however many
   redraws happen during it. */
const PAGE_MS = 460;
let pageT0 = 0;
function pageEnter(isNew) {
  if (surface !== 'web' || fx.reduced) return;
  const now = performance.now();
  if (isNew) pageT0 = now;
  const t = now - pageT0;
  const scr = document.querySelector('.site-main > .screen');
  if (!scr || scr.dataset.fxPage || t >= PAGE_MS) return;
  scr.dataset.fxPage = '1';
  const a = scr.animate(
    [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
    { duration: PAGE_MS, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'backwards' },
  );
  a.currentTime = t;
}

/* ---- Campus Control: the headline numbers count up ------------------------ */
function countUp() {
  if (fx.reduced) return;
  for (const el of document.querySelectorAll('.cc-stat-value, .oh-stat-value, .kpi-value')) {
    if (el.dataset.fx || el.children.length) continue;
    el.dataset.fx = '1';
    const m = el.textContent.trim().match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)(\D*)$/);
    if (!m) continue;
    const end = parseFloat(m[2].replace(/,/g, ''));
    /* The app redraws on a timer; a number that has already counted up (same
       label, same value) is not counted again. */
    const key = `${el.closest('.cc-stat, .oh-stat, .kpi')?.querySelector('[class*="label"]')?.textContent || ''}|${el.textContent.trim()}`;
    if (!isFinite(end) || end === 0 || counted.has(key)) continue;
    counted.add(key);
    const dec = (m[2].split('.')[1] || '').length;
    const grouped = m[2].includes(',');
    const o = { v: 0 };
    const fmt = (v) => (grouped ? v.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec));
    gsap.to(o, {
      v: end, duration: 0.65, ease: 'power3.out', delay: 0.08,
      onUpdate() { if (el.isConnected) el.textContent = `${m[1]}${fmt(o.v)}${m[3]}`; },
      onComplete() { if (el.isConnected) el.textContent = `${m[1]}${fmt(end)}${m[3]}`; },
    });
  }
}

/* ---- page headline + hero copy ------------------------------------------- */
function headline() {
  if (fx.reduced) return;
  const h = document.querySelector(HEADLINE);
  if (h && !h.dataset.fx) {
    h.dataset.fx = '1';
    try {
      const split = new SplitText(h, { type: 'words', wordsClass: 'fx-w' });
      gsap.from(split.words, { yPercent: 35, opacity: 0, duration: 0.8, ease: EASE, stagger: 0.045, delay: 0.08 });
    } catch { /* plain text stays plain */ }
  }
  const follow = [...document.querySelectorAll(HERO_FOLLOW)].filter((el) => !el.dataset.fx);
  if (follow.length) {
    for (const el of follow) el.dataset.fx = '1';
    gsap.from(follow, { y: 12, opacity: 0, duration: 0.6, ease: EASE, stagger: 0.06, delay: 0.28, clearProps: 'transform,opacity' });
  }
}

/* ---- hero: the plates settle into place; scrolling pushes them back ------- */
function hero() {
  const slot = document.querySelector('.ee-hero-art');
  fx.hero = !!slot;
  root.classList.toggle('fx-hero', fx.hero);
  if (!slot) { root.style.setProperty('--hero-p', '0'); return; }
  if (!slot.dataset.fx && !fx.reduced) {
    slot.dataset.fx = '1';
    const big = slot.querySelector('.ee-plate'), small = slot.querySelector('.ee-plate-sm');
    if (big) gsap.from(big, { y: 24, scale: 0.96, opacity: 0, duration: 1, ease: EASE, delay: 0.15, clearProps: 'transform,opacity' });
    if (small) gsap.from(small, { y: 32, scale: 0.94, opacity: 0, duration: 1, ease: EASE, delay: 0.27, clearProps: 'transform,opacity' });
  }
  triggers.push(ScrollTrigger.create({
    trigger: slot, start: 'top top', end: 'bottom top',
    onUpdate: (s) => root.style.setProperty('--hero-p', s.progress.toFixed(3)),
  }));
}

/* ---- Motion: the cart badge pops when the count changes ------------------ */
function cartPop() {
  const c = document.querySelector('.site-cartbtn .count');
  const now = c ? c.textContent.trim() : '';
  if (now && now !== lastCart && lastCart !== '' && !fx.reduced) {
    animate(c, { scale: [1, 1.28, 1] }, { duration: 0.42, ease: [0.32, 0.72, 0, 1] });
  }
  lastCart = now;
}

/* ---- Motion: sheets and dialogs spring in (the CSS keyframes are off while
        this layer is running, see elevate.css) -------------------------------- */
function surfaces() {
  if (fx.reduced) return;
  for (const el of document.querySelectorAll('.sheet:not(.still), .modal:not(.still)')) {
    if (el.dataset.fx) continue;
    el.dataset.fx = '1';
    const sheet = el.classList.contains('sheet') && innerWidth < 1024;
    /* Critically damped: it arrives quickly and settles without a wobble. */
    animate(el, sheet ? { y: [42, 0], opacity: [0, 1] } : { y: [10, 0], scale: [0.985, 1], opacity: [0, 1] },
      { type: 'spring', stiffness: sheet ? 420 : 520, damping: sheet ? 38 : 42 });
  }
}

/* ---- scroll state: the header firms up once content moves beneath it ----- */
function scrollState() {
  if (scrollWatched) return;
  scrollWatched = true;
  let scrolled = false, raf = 0;
  const upd = () => {
    raf = 0;
    const s = scrollY > 6;
    if (s !== scrolled) { scrolled = s; root.classList.toggle('fx-scrolled', s); }
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  upd();
}

/* ---- pointer: only the hero's plates respond, and only on a real mouse ---- */
function pointers() {
  let raf = 0;
  let ev = null;
  const frame = () => {
    raf = 0;
    if (!ev || !fx.hero || !mqHover.matches || fx.reduced) return;
    fx.px = (ev.clientX / innerWidth) * 2 - 1;
    fx.py = (ev.clientY / innerHeight) * 2 - 1;
    root.style.setProperty('--fx-px', fx.px.toFixed(3));
    root.style.setProperty('--fx-py', fx.py.toFixed(3));
  };
  addEventListener('pointermove', (e) => { ev = e; if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
}

/* ---- press: every pressable sinks a little under the finger, on a spring -----
   Driven through the CSS `scale` property (see elevate.css), which is separate
   from `transform`, so it never fights a hover lift or a tilt. */
const PRESS = '.btn, .chip, .cafcard, .ee-cafcard, .ee-pick, .featured-dish, .ec-card, .item, .tile, .role-card, .bottomnav button, .qty button, .site-cartbtn, .railbtn, .cc-navbtn, .cc-stat';
function presses() {
  let down = null;
  const release = () => {
    if (!down) return;
    if (down.isConnected) animate(down, { '--press': 1 }, { type: 'spring', stiffness: 420, damping: 34 });
    down = null;
  };
  addEventListener('pointerdown', (e) => {
    if (fx.reduced || !(e.target instanceof Element)) return;
    const el = e.target.closest(PRESS);
    if (!el || el.disabled) return;
    down = el;
    animate(el, { '--press': el.matches('.cafcard, .ee-cafcard, .ee-pick, .featured-dish, .ec-card, .cc-stat') ? 0.985 : 0.97 },
      { type: 'spring', stiffness: 620, damping: 38 });
  }, { passive: true });
  addEventListener('pointerup', release, { passive: true });
  addEventListener('pointercancel', release, { passive: true });
  addEventListener('pointerleave', release, { passive: true });
}

/* ---- sync: runs after every draw ----------------------------------------- */
function themeNow() {
  const t = root.dataset.theme;
  fx.dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}
function sync() {
  const key = routeKey();
  const isNew = key !== lastRoute;
  if (isNew) { killTriggers(); seen = new Set(); counted.clear(); lastRoute = key; }
  else {
    /* Same route, new draw: triggers whose element the app has just replaced
       are dead weight. Kill them rather than let them pile up. */
    triggers = triggers.filter((t) => {
      const live = !t.trigger || t.trigger.isConnected;
      if (!live) t.kill();
      return live;
    });
  }
  themeNow();
  pageEnter(isNew);
  hero();
  reveal(isNew);
  if (isNew) headline();
  else if (!document.querySelector(HEADLINE)?.dataset.fx) headline();
  cartPop();
  surfaces();
  countUp();
}

export function boot(which = 'web') {
  if (boot.done) return;
  boot.done = true;
  surface = which;
  root.classList.add('fx', `fx-${which}`);
  root.classList.toggle('fx-calm', fx.reduced);
  mqReduce.addEventListener('change', (e) => {
    fx.reduced = e.matches;
    root.classList.toggle('fx-calm', e.matches);
    if (e.matches) { killTriggers(); gsap.set('.fx-rv', { clearProps: 'all' }); document.querySelectorAll('.fx-rv').forEach((n) => n.classList.remove('fx-rv')); }
  });

  const app = document.getElementById('app') || document.body;
  let queued = false;
  const run = () => { queued = false; try { sync(); } catch (e) { console.warn('[echo-fx]', e); } };
  /* Microtask, not rAF: new cards are hidden before the browser paints them,
     so there is no flash of the finished page. */
  new MutationObserver(() => { if (!queued) { queued = true; queueMicrotask(run); } })
    .observe(app, { childList: true });
  addEventListener('hashchange', () => { if (!queued) { queued = true; queueMicrotask(run); } });

  scrollState();
  pointers();
  presses();
  sync();
}
