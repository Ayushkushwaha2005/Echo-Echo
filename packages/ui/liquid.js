/* ==========================================================================
   ECHO ECHO — LIQUID GLASS behaviour (Mobile + PC; presentation only)

   Restores the exact original buttery-smooth CSS transition + lg-stretch
   glide engine (single continuous cubic-bezier(.26,1.22,.44,1) spring curve
   on transform + width, paired with the independent `scale` keyframe).

   Works identically on:
     · .site .bottomnav     -> .lg-bubble      (mobile)
     · .site .site-nav      -> .lg-nav-bubble  (desktop)
     · .site .ec-seg        -> .lg-seg-bubble  (mobile + desktop)
     · .site .ee-veg-pills  -> .lg-veg-bubble  (mobile + desktop)
     · .cc .oh-tabs         -> .lg-oh-bubble   (admin)
   ========================================================================== */

import { initCursor } from './cursor.js';

const small = () => matchMedia('(max-width: 1023.98px)').matches;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

function pickTier() {
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  const saveData = navigator.connection?.saveData;
  const lessGlass = matchMedia('(prefers-reduced-transparency: reduce)').matches;
  const lite = saveData || lessGlass || mem <= 2 || cores <= 2;
  const chromium = !!(navigator.userAgentData?.brands || []).find((b) => /Chromium|Google Chrome|Microsoft Edge/.test(b.brand));
  const lens = !lite && chromium && mem >= 6 && cores >= 6 && !reduced();
  root.classList.toggle('lg-lite', !!lite);
  root.classList.toggle('lg-lens', !!lens);
  return { lite, lens };
}

const groups = {
  nav: { lastPos: null, moveRaf: 0 },
  top: { lastPos: null, moveRaf: 0 },
  seg: { lastPos: null, moveRaf: 0 },
  veg: { lastPos: null, moveRaf: 0 },
  oh:  { lastPos: null, moveRaf: 0 },
};

function itemKey(container, itemSel, on) {
  const btns = [...container.querySelectorAll(itemSel)];
  const idx = btns.indexOf(on);
  return `${idx}:${on.getAttribute('aria-label') || on.textContent.trim()}`;
}

function syncGroup(state, { containerSel, itemSel, activeSel, bubbleClass, onlySmall = false, trackHeight = false, inset = 0 }, animate) {
  const box = document.querySelector(containerSel);
  if (!box || (onlySmall && !small())) return;
  let b = box.querySelector(`:scope > .${bubbleClass}`);
  if (!b) {
    b = document.createElement('span');
    b.className = bubbleClass;
    b.setAttribute('aria-hidden', 'true');
    box.prepend(b);
  }
  const on = box.querySelector(activeSel);
  if (!on) { b.classList.add('is-hidden'); state.lastPos = null; return; }
  b.classList.remove('is-hidden');

  const key = itemKey(box, itemSel, on);
  const left = on.offsetLeft + inset;
  const top = on.offsetTop;
  const width = Math.max(0, on.offsetWidth - inset * 2);
  const height = on.offsetHeight;
  const changed = !!(state.lastPos && state.lastPos.key !== key);

  if (!animate || !changed || reduced()) {
    if (animate && (state.moveRaf || b.classList.contains('is-moving'))) {
      state.lastPos = { left, top, width, height, key };
      return;
    }
    if (state.moveRaf) { cancelAnimationFrame(state.moveRaf); state.moveRaf = 0; }
    b.style.transition = 'none';
    b.style.width = width + 'px';
    if (trackHeight) b.style.height = height + 'px';
    b.style.transform = `translate3d(${left}px, ${trackHeight ? top : 0}px, 0)`;
    void b.offsetWidth;
    b.style.transition = '';
    state.lastPos = { left, top, width, height, key };
    return;
  }

  if (state.moveRaf) { cancelAnimationFrame(state.moveRaf); state.moveRaf = 0; }

  const prev = state.lastPos;
  b.style.transition = 'none';
  b.style.width = prev.width + 'px';
  if (trackHeight) b.style.height = prev.height + 'px';
  b.style.transform = `translate3d(${prev.left}px, ${trackHeight ? prev.top : 0}px, 0)`;
  void b.offsetWidth;
  b.style.transition = '';

  state.lastPos = { left, top, width, height, key };

  state.moveRaf = requestAnimationFrame(() => {
    state.moveRaf = requestAnimationFrame(() => {
      state.moveRaf = 0;
      const curBox = document.querySelector(containerSel);
      const curOn = curBox?.querySelector(activeSel);
      const curB = curBox?.querySelector(`:scope > .${bubbleClass}`);
      if (!curB || !curOn) return;
      const tLeft = curOn.offsetLeft + inset;
      const tTop = curOn.offsetTop;
      const tWidth = Math.max(0, curOn.offsetWidth - inset * 2);
      const tHeight = curOn.offsetHeight;
      state.lastPos = { left: tLeft, top: tTop, width: tWidth, height: tHeight, key };
      curB.style.width = tWidth + 'px';
      if (trackHeight) curB.style.height = tHeight + 'px';
      curB.style.transform = `translate3d(${tLeft}px, ${trackHeight ? tTop : 0}px, 0)`;
      curB.classList.remove('is-moving');
      void curB.offsetWidth;
      curB.classList.add('is-moving');
      curB.addEventListener('animationend', () => curB.classList.remove('is-moving'), { once: true });
    });
  });
}

const NAV_CFG = { containerSel: '.site .bottomnav', itemSel: '.navbtn', activeSel: '.navbtn[aria-current="page"]', bubbleClass: 'lg-bubble', onlySmall: true, inset: 2 };
const TOP_CFG = { containerSel: '.site .site-nav', itemSel: 'button', activeSel: 'button[aria-current="page"]', bubbleClass: 'lg-nav-bubble', trackHeight: true };
const SEG_CFG = { containerSel: '.site .ec-seg', itemSel: '[role="tab"]', activeSel: '[role="tab"][aria-selected="true"]', bubbleClass: 'lg-seg-bubble', trackHeight: true };
const VEG_CFG = { containerSel: '.site .ee-veg-pills', itemSel: '[data-veg]', activeSel: '[data-veg][aria-pressed="true"]', bubbleClass: 'lg-veg-bubble', trackHeight: true };
const OH_CFG  = { containerSel: '.cc .oh-tabs', itemSel: '.oh-tab', activeSel: '.oh-tab[aria-current="page"]', bubbleClass: 'lg-oh-bubble', trackHeight: true };

function watchNavSize() {
  const nav = document.querySelector('.site .bottomnav');
  if (nav && navRo && nav !== navRo._el) {
    navRo.disconnect();
    navRo.observe(nav);
    navRo._el = nav;
  }
}

function placeBubble(animate) {
  watchNavSize();
  syncGroup(groups.nav, NAV_CFG, animate);
  syncGroup(groups.top, TOP_CFG, animate);
  syncGroup(groups.seg, SEG_CFG, animate);
  syncGroup(groups.veg, VEG_CFG, animate);
  syncGroup(groups.oh,  OH_CFG,  animate);
}

/* ---- scroll states ------------------------------------------------------ */
let lastY = 0, ticking = false;
function applyScroll() {
  const y = window.scrollY;
  document.querySelector('.site .site-head')?.classList.toggle('lg-on', y > 8);
  if (small()) {
    const down = y > lastY + 6, up = y < lastY - 6;
    if (down && y > 120) root.classList.add('lg-compact');
    else if (up || y < 60) root.classList.remove('lg-compact');
  } else {
    root.classList.remove('lg-compact');
  }
  if (Math.abs(y - lastY) > 6) lastY = y;
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    applyScroll();
  });
}

/* Called explicitly by web/src/app.js after every render. */
export function liquidSync() {
  if (window.scrollY < 60 || !small()) root.classList.remove('lg-compact');
  document.querySelector('.site .site-head')?.classList.toggle('lg-on', window.scrollY > 8);
  placeBubble(true);
}

let started = false;
let navRo = null;
export function initLiquid() {
  if (started) return;
  /* Decorative only: skip quietly where the browser APIs it needs are absent. */
  if (typeof window === 'undefined' || typeof matchMedia !== 'function'
      || typeof MutationObserver !== 'function' || typeof requestAnimationFrame !== 'function') return;
  started = true;
  pickTier();
  initCursor();
  window.__liquidSync = liquidSync;
  window.addEventListener?.('scroll', onScroll, { passive: true });
  window.addEventListener?.('resize', () => placeBubble(false), { passive: true });

  /* Keep the bottom-nav bubble pixel-locked while .bottomnav compacts/expands on scroll */
  if (typeof ResizeObserver !== 'undefined') {
    navRo = new ResizeObserver(() => {
      if (!groups.nav.moveRaf && !document.querySelector('.site .bottomnav > .lg-bubble.is-moving')) {
        syncGroup(groups.nav, NAV_CFG, false);
      }
    });
  }
  document.addEventListener('transitionend', (e) => {
    if (e.target?.classList?.contains('bottomnav') && (e.propertyName === 'height' || e.propertyName === 'left')) {
      requestAnimationFrame(() => syncGroup(groups.nav, NAV_CFG, false));
    }
  });

  /* Watch ONLY controls that do not call liquidSync() explicitly (veg pills & admin order tabs)
     so /web/ tab transitions are NEVER double-fired or interrupted mid-flight. */
  document.addEventListener('click', (e) => {
    if (e.target?.closest?.('.ee-veg-pills [data-veg], [data-act="menuClear"]')) {
      queueMicrotask(() => syncGroup(groups.veg, VEG_CFG, true));
    } else if (e.target?.closest?.('.cc .oh-tabs .oh-tab')) {
      queueMicrotask(() => syncGroup(groups.oh, OH_CFG, true));
    }
  });
  const app = document.getElementById('app') || document.body;
  let adminQueued = false;
  new MutationObserver(() => {
    if (adminQueued || !document.querySelector('.cc .oh-tabs')) return;
    adminQueued = true;
    queueMicrotask(() => { adminQueued = false; syncGroup(groups.oh, OH_CFG, true); });
  }).observe(app, { childList: true, subtree: true });

  placeBubble(false);
}
