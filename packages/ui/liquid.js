/* ==========================================================================
   ECHO ECHO — LIQUID GLASS behaviour (phones; presentation only)

   1. Tier: picks how much glass this device gets (html.lg-lite / lg-lens).
   2. Tab bar: a glass bubble slides behind the current tab.
   3. Scroll: header turns to glass once scrolled (html .site-head.lg-on);
      the tab bar shrinks while scrolling down and returns on scroll up.
   4. Lens (capable Chromium phones only): an SVG displacement map, built
      once per tab-bar size, bends the backdrop at the capsule's edges.

   No data, no handlers of the app are touched. Everything is cheap: one
   passive scroll listener, work done at most once per frame, and the lens
   map is computed only when the bar's size changes.
   ========================================================================== */

const small = () => typeof matchMedia === 'function' && matchMedia('(max-width: 1023.98px)').matches;
const root = document.documentElement;

/* ---- 1. tier ----------------------------------------------------------- */
function pickTier() {
  const mem = navigator.deviceMemory || 4;               // GB, Chromium only
  const cores = navigator.hardwareConcurrency || 4;
  const saveData = navigator.connection?.saveData;
  const lessGlass = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-transparency: reduce)').matches;
  const lite = saveData || lessGlass || mem <= 3 || cores <= 4;
  const chromium = !!(navigator.userAgentData?.brands || []).find((b) => /Chromium|Google Chrome|Microsoft Edge/.test(b.brand));
  const lens = !lite && chromium && mem >= 6 && cores >= 6 && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.toggle('lg-lite', !!lite);
  root.classList.toggle('lg-lens', !!lens);
  return { lite, lens };
}

/* ---- 4. lens: displacement map for a capsule of w x h ------------------ */
let lensSize = '';
function buildLens(w, h) {
  const key = `${w}x${h}`;
  if (key === lensSize || !w || !h) return;
  lensSize = key;
  const W = Math.round(w), H = Math.round(h), r = H / 2, edge = Math.min(18, r);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d'); const img = ctx.createImageData(W, H); const d = img.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      /* vector from the capsule's centre line to this pixel */
      const cx = Math.min(Math.max(x, r), W - r), cy = r;
      let dx = x - cx, dy = y - cy; const dist = Math.hypot(dx, dy) || 1;
      const fromEdge = r - dist;                         // 0 at the rim, r at the centre
      const k = fromEdge < 0 ? 0 : Math.max(0, 1 - fromEdge / edge);   // only near the rim
      const s = k * k;                                   // smooth falloff
      dx /= dist; dy /= dist;
      const i = (y * W + x) * 4;
      d[i] = 128 + dx * s * 127; d[i + 1] = 128 + dy * s * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  let svg = document.getElementById('lg-defs');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'lg-defs'; svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.append(svg);
  }
  svg.innerHTML = `<filter id="lg-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feImage href="${c.toDataURL()}" x="0" y="0" width="${W}" height="${H}" result="map" preserveAspectRatio="none"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="26" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;
}

/* ---- 2. liquid bubbles (bottomnav, segmented controls, desktop nav) ------- */
const groups = {
  nav: { lastPos: null, moveRaf: 0 },
  seg: { lastPos: null, moveRaf: 0 },
  top: { lastPos: null, moveRaf: 0 },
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

  if (!animate || !changed) {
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
const SEG_CFG = { containerSel: '.site .ec-seg', itemSel: '[role="tab"]', activeSel: '[role="tab"][aria-selected="true"]', bubbleClass: 'lg-seg-bubble', trackHeight: true };
const TOP_CFG = { containerSel: '.site .site-nav', itemSel: 'button', activeSel: 'button[aria-current="page"]', bubbleClass: 'lg-nav-bubble', trackHeight: true };

function placeBubble(animate) {
  const nav = document.querySelector('.site .bottomnav');
  if (nav && navRo && nav !== navRo._el) {
    navRo.disconnect();
    navRo.observe(nav);
    navRo._el = nav;
  }
  syncGroup(groups.nav, NAV_CFG, animate);
  syncGroup(groups.seg, SEG_CFG, animate);
  syncGroup(groups.top, TOP_CFG, animate);
}

/* ---- 3. scroll states -------------------------------------------------- */
let lastY = 0, ticking = false;
function applyScroll() {
  const y = window.scrollY;
  document.querySelector('.site .site-head')?.classList.toggle('lg-on', y > 8);
  if (small()) {
    const down = y > lastY + 6, up = y < lastY - 6;
    if (down && y > 120) root.classList.add('lg-compact');
    else if (up || y < 60) root.classList.remove('lg-compact');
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

/* Called by the app after every render (the nav may be a kept node). */
export function liquidSync() {
  if (window.scrollY < 60) root.classList.remove('lg-compact');
  document.querySelector('.site .site-head')?.classList.toggle('lg-on', window.scrollY > 8);
  placeBubble(true);
}

let started = false;
let navRo = null;
export function initLiquid() {
  if (started) return; started = true;
  pickTier();
  window.addEventListener?.('scroll', onScroll, { passive: true });
  window.addEventListener?.('resize', () => { lensSize = ''; placeBubble(false); });
  /* Keep the bubble pixel-locked to its tab while .bottomnav shrinks/expands
     for lg-compact, instead of waiting 380ms for transitionend. */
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
}
