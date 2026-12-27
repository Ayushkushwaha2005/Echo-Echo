/* ==========================================================================
   ECHO ECHO — CUSTOMER WEBSITE

   The approved customer experience from prototype/ (the locked visual
   reference): the same phone-first stage, screens, markup and component
   classes — welcome → home → cafés → menu → cart → checkout → tracking —
   now reading from the live API instead of the prototype's seed data.

   What was demo scaffolding in the prototype is not carried over: the role
   switcher, the "pilot demo controls", timers that fake an order advancing,
   invented ratings, fees, partner names and handover codes, and the cash
   option (this product is prepaid only). Where the server has no data the
   screen says so instead of making something up.

   Every screen here reads from the API. The cart is the only client state,
   and it holds ids and quantities — never prices, because the server prices
   the draft.
   ========================================================================== */
import { quad, ApiError, Offline, rupees, ratingLabel, API_BASE } from '../../packages/data/client.js';
import { createPositionShare } from '../../packages/data/position-share.js';
import { followChanges } from '../../packages/data/live.js';
import { esc, VegMark, StatusPill, I as KIT, toggleTheme, restoreTheme } from '../../packages/ui/kit.js';
import { campusOption } from '../../packages/ui/campus-option.js';
import { logo, mark, lockup } from '../../brand/logo.js';
import { dishPhoto, heroPhotos, heroFood, craveThumbs, cafeStorefront } from '../../packages/media/photos.js';
import { startPhotoLoader } from '../../packages/ui/photo-loader.js';
import { onImageError, dishImage as dishImageFor, DishTile as DishTileFor, CafPhoto, hasCafPhoto } from '../../packages/ui/photo-tiles.js';
import { mapPointChosen, mapPointAnswered, gpsPointPlaced, spotFromPick, destinationChosen, pickerCta } from '../../packages/ui/picker-state.js';
import { deniedHelp } from '../../packages/data/geofix.js';
import { loadModule } from '../../packages/ui/load-module.js';
import { cartAvailability } from '../../packages/ui/cafe-availability.js';
import { otpField, otpState, otpSucceeded } from '../../packages/ui/otp-field.js';
import { startSiteSync, applyToDocument, liveBanners, linkAttrs } from '../../packages/data/site-config.js';
import { ThemeSwitch, bindThemeSwitch } from '../../packages/ui/theme-switch.js';
import { initLiquid, liquidSync } from '../../packages/ui/liquid.js';
import { brandingFor } from '../../packages/data/college-branding.js';
import { HeroFood, CravingStrip, bindCravingStrip } from '../../packages/ui/food-shuffle.js';

restoreTheme();
/* The light/dark switch in the header is the site's one theme control. */
bindThemeSwitch();
/* Phones: iOS-style liquid glass (tab bubble, scroll states, device tier). */
initLiquid();
/* The motion layer (GSAP + Motion) and the 3D hero stage. Decorative: it only
   reads what this file draws, and if it fails to load the page is unchanged. */
import('../../packages/fx/echo-fx.js').then((m) => m.boot('web')).catch(() => { /* decorative */ });

/* Menu page: highlight the category you are reading, not only the last one
   clicked. Runs on scroll, does nothing on pages without the category rail. */
{
  let raf = 0;
  /* While a tapped category scrolls into view, the highlight stays on the
     tapped one instead of flicking through every section passed on the way. */
  let locked = false, unlockTimer = 0, lockedAt = 0, picked = null;
  /* Released only once the page has stopped scrolling (no scroll for 160 ms)
     and at least 700 ms after the tap, so a smooth scroll never lets the
     highlight jump back mid-way, even before the scroll has started. */
  const bumpLock = () => {
    clearTimeout(unlockTimer);
    const wait = Math.max(160, 700 - (Date.now() - lockedAt));
    unlockTimer = setTimeout(() => { locked = false; spy(); }, wait);
  };
  /* One pill slides behind the active chip (no per-chip background jump). */
  const place = (rail, on, animate = true) => {
    if (!rail || !on) return;
    let ind = rail.querySelector(':scope > .ee-cat-ind');
    if (!ind) { ind = document.createElement('span'); ind.className = 'ee-cat-ind'; ind.setAttribute('aria-hidden', 'true'); rail.prepend(ind); animate = false; }
    if (!animate) ind.style.transition = 'none';
    /* the pill takes the chip's own shape, so corners always match */
    ind.style.borderRadius = getComputedStyle(on).borderRadius;
    ind.style.width = on.offsetWidth + 'px';
    ind.style.height = on.offsetHeight + 'px';
    ind.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    rail.classList.add('has-ind');
    /* chips change size when the web font arrives or the layout changes:
       retarget the pill. It keeps its transition, so a change during a slide
       bends the slide smoothly instead of snapping (which looked shaky). */
    if (!rail.__ro && typeof ResizeObserver === 'function') {
      rail.__ro = new ResizeObserver(() => {
        if (glide) return;   /* a glide is already heading to the right place */
        const cur = rail.querySelector('.chip[aria-pressed="true"]');
        const pill = rail.querySelector(':scope > .ee-cat-ind');
        if (!cur || !pill) return;
        pill.style.width = cur.offsetWidth + 'px'; pill.style.height = cur.offsetHeight + 'px';
        pill.style.transform = `translate(${cur.offsetLeft}px, ${cur.offsetTop}px)`;
      });
      rail.querySelectorAll('.chip').forEach((c) => rail.__ro.observe(c));
    }
    if (!animate) { void ind.offsetWidth; ind.style.transition = ''; }
  };
  /* Phones: the strip scrolls sideways while the pill slides. Two separate
     animations (CSS pill + browser smooth-scroll) have different timing and
     made the pill wobble on screen, so one frame loop drives BOTH with the
     same easing: the pill and the strip move as one. */
  let glide = 0, glideSafety = 0;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const glideTo = (rail, on) => {
    const ind = rail.querySelector(':scope > .ee-cat-ind');
    if (!ind) return place(rail, on, false);
    cancelAnimationFrame(glide);
    const m = new DOMMatrixReadOnly(getComputedStyle(ind).transform);
    const fx = m.m41, fy = m.m42, fw = ind.offsetWidth, fh = ind.offsetHeight, fs = rail.scrollLeft;
    const tx = on.offsetLeft, ty = on.offsetTop, tw = on.offsetWidth, th = on.offsetHeight;
    const ts = Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, tx - (rail.clientWidth - tw) / 2));
    ind.style.transition = 'none';
    ind.style.borderRadius = getComputedStyle(on).borderRadius;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now(), D = reduce ? 0 : 420;
    const frame = (now) => {
      const p = D ? Math.min(1, (now - t0) / D) : 1, e = ease(p);
      ind.style.width = (fw + (tw - fw) * e) + 'px';
      ind.style.height = (fh + (th - fh) * e) + 'px';
      ind.style.transform = `translate(${fx + (tx - fx) * e}px, ${fy + (ty - fy) * e}px)`;
      rail.scrollLeft = fs + (ts - fs) * e;
      if (p < 1) glide = requestAnimationFrame(frame);
      else { glide = 0; clearTimeout(glideSafety); ind.style.transition = ''; }
    };
    glide = requestAnimationFrame(frame);
    /* if the browser stops delivering frames (background tab), still land on
       the right chip when the glide's time is up */
    clearTimeout(glideSafety);
    glideSafety = setTimeout(() => { if (glide) { cancelAnimationFrame(glide); frame(t0 + D); } }, D + 120);
  };
  const activate = (rail, on, animate = true) => {
    rail.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
    const strip = rail.scrollWidth > rail.clientWidth + 4;
    if (strip && animate) { glideTo(rail, on); return; }
    place(rail, on, animate);
    /* keep the chip visible when the rail is a sideways strip (phones) */
    if (strip) rail.scrollLeft = Math.max(0, on.offsetLeft - (rail.clientWidth - on.offsetWidth) / 2);
  };
  window.__catJump = (btn) => {
    const rail = btn.closest('.ee-catrail');
    if (!rail) return;
    locked = true; lockedAt = Date.now(); picked = btn.dataset.cat; bumpLock();
    activate(rail, btn);
  };
  /* After every render the rail is new: put the pill under the active chip. */
  window.__catSync = () => spy(false);
  window.addEventListener?.('resize', () => window.__catSync());
  function spy(animate = true) {
    raf = 0;
    if (animate && locked) return;
    const rail = document.querySelector('.ee-catrail');
    if (!rail) return;
    /* the reading line sits just under the header, and under the category
       strip too when that strip is pinned (phones) */
    const pinned = getComputedStyle(rail).position === 'sticky' && rail.scrollWidth > rail.clientWidth + 4;
    /* generous margin: a tapped section scrolls to just under the header
       (scroll-margin-top in web-layout.css) and must count as "being read" */
    const head = (document.querySelector('.site-head')?.offsetHeight || 64) + (pinned ? rail.offsetHeight : 0) + 90;
    const secs = [...document.querySelectorAll('.menusec')];
    if (!secs.length) return;
    let cur = secs[0];
    for (const s of secs) { if (s.getBoundingClientRect().top <= head) cur = s; }
    /* At the very bottom, the last section is the one being read. */
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1];
    let idx = cur.id.replace('cat-', '');
    /* A tapped section that is on screen keeps the highlight, even when the
       page cannot scroll it all the way up (the last sections of a menu). */
    if (picked !== null) {
      const ps = document.getElementById(`cat-${picked}`)?.getBoundingClientRect();
      if (ps && ps.top < innerHeight * 0.6 && ps.bottom > head - 40) idx = picked; else picked = null;
    }
    const on = rail.querySelector(`[data-cat="${idx}"]`);
    if (!on) return;
    /* same chip while scrolling: nothing to do. A sync (render, resize) always
       re-measures, since the chip's size and place may have changed. */
    if (animate && on.getAttribute('aria-pressed') === 'true' && rail.querySelector(':scope > .ee-cat-ind')) return;
    activate(rail, on, animate);
  }
  /* a short timer rather than requestAnimationFrame: works in background tabs too */
  window.addEventListener?.('scroll', () => { if (locked) { bumpLock(); return; } if (!raf) raf = setTimeout(spy, 80); }, { passive: true });
}

const BRAND = 'ECHO ECHO';
const $ = (s, r = document) => r.querySelector(s);
const money = rupees;

/* Prototype icons that kit.js sizes differently or does not carry. */
const I = {
  ...KIT,
  ask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" width="22" height="22"><path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6.2L6.5 19.5V16H7a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M8.5 9h7M8.5 12h4.5"/></svg>',
  bike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15"><circle cx="5.5" cy="17" r="3.2"/><circle cx="18.5" cy="17" r="3.2"/><path d="M8 17h7l-3-8h-3M12 9l2-4h3"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 014.8.9c0 1.7-2.4 2.2-2.4 3.7M12 17v.3"/></svg>',
  card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/></svg>',
  plate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/></svg>',
};
/* An icon in the slot an emoji glyph used to occupy. */
const Ico = (svg, size = 20) => `<span class="ico" style="width:${size}px;height:${size}px">${svg}</span>`;
/* Ask ECHO ECHO speaks as the mascot: the chef-head crop of the approved logo. */
const AiMark = (size = 28) => `<span class="ai-mark ai-mark-logo" style="width:${size}px;height:${size}px" aria-hidden="true">${mark({ size })}</span>`;

/* ===================== store ============================================ */
const S = {
  route: 'home',
  params: {},
  me: null,               // /auth/me, or null when signed out
  providers: null,        // /auth/status providers
  cart: [],               // [{ itemId, qty, name, pricePaise, veg, glyph, vendorId }]
  fulfilment: 'delivery',
  destination: null,      // { id, name, path }
  sheet: null,
  toast: null,
  auth: { local: '', email: '', college: '', campusId: '', resendAfter: 0, error: '' },
  /* Checkout inputs that are not part of the cart: the delivery contact
     number and the words that help a partner find the pinned spot. */
  checkout: { phone: '', label: '', blockId: '', blockText: '', floor: '', room: '', landmark: '', instructions: '',
              inBuilding: false, addrLoaded: false },
  addr: null,             // the default delivery details form, loaded from /me/address
  placeEdit: null,        // the saved-place editor: { id|null, label, landmark, ... }
  campusMap: null,        // /campus/map - the outline and the destinations a student may choose
  pick: null,             // the delivery pin and what the server said about it: { pin, from, candidates, ... }
  gps: null,              // the "Use my current location" attempt: { status, message, accuracy, reason, code }
  liveFix: null,          // this device's last reading, drawn on the picker map as approximate
  pricing: null,          // /pricing/current - what the fees are right now
  verify: {},             // mailbox-link flow on the verify screen
  campuses: null,         // /campuses
  setup: {},              // profile completion: { campusId, error }
  review: {},             // orderId -> { vendor: stars, delivery: stars }
  handoff: {},            // orderId -> delivery code, shown once
  chat: { messages: [], busy: false },
  menuQuery: '',
  menuVeg: 'all',
};

/* ===================== published website settings ======================
   The hero, home sections, featured cafés and dishes, banners, announcement,
   footer, page title and theme are the settings Campus Control publishes.
   Until something is published they are exactly what this file always
   rendered (packages/data/site-config.js holds those defaults).

   In Campus Control's preview frame (?site-preview, inside a same-origin
   parent) the settings come from the parent's unpublished draft instead,
   and the page behaves as a signed-out visitor sees it. */
const PREVIEW = (() => {
  try { return new URLSearchParams(location.search).has('site-preview') && window.parent !== window; } catch { return false; }
})();
let SITE = { version: 0, config: null, featuredItems: [] };
const site = () => SITE.config;
/* New settings arrive while somebody may be typing or paying. The theme is
   applied at once (it moves nothing); the page is redrawn only when that
   cannot interrupt them, otherwise at their next screen change. */
const MID_TASK = ['checkout', 'ob-email', 'ob-email-code', 'ob-location', 'setup', 'address', 'place'];
function siteChanged(st) {
  SITE = st;
  applyToDocument(st.config, { assetUrl: (id) => quad.assetUrl(id) });
  const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if (!S.sheet && !typing && !MID_TASK.includes(S.route)) render();
}
SITE = startSiteSync({ api: quad, onChange: siteChanged, previewFrom: PREVIEW ? window : null });
applyToDocument(SITE.config, { assetUrl: (id) => quad.assetUrl(id) });

const signedIn = () => !!S.me?.authenticated;
const NEEDS_ACCOUNT = ['orders', 'tracking', 'profile', 'checkout', 'verify', 'partner', 'join', 'setup', 'address', 'place'];

/* ---------- campus -------------------------------------------------------
   The server stores the student's campus; this only reads it. Signed out,
   the site shows the first campus that is in service. */
const myProfile = () => S.me?.profile || null;
const profileIncomplete = () => signedIn() && myProfile() && !myProfile().complete;
/* While boot waits for /auth/me: the campus this browser browsed last (see boot). */
let lastCampus = null;
function browseCampus() {
  const mine = myProfile()?.campus;
  if (mine) return mine;
  if (lastCampus && !S.me) { const c = (S.campuses || []).find((x) => x.id === lastCampus); if (c) return c; }
  return (S.campuses || []).find((c) => c.available) || null;
}
const COLLEGE = () => browseCampus()?.collegeName?.replace(' - ', ' — ') || 'UPES — University of Petroleum and Energy Studies';
const campusLabel = () => {
  const c = signedIn() ? myProfile()?.campus : browseCampus();
  return c ? `UPES ${c.name.replace(/ Campus$/, '')}` : 'UPES';
};
/* The campus whose branding is drawn: the student's own campus, the one
   picked during sign-up, otherwise the campus this visitor is browsing (the
   launch campus, UPES Bidholi), so every visitor sees it before sign-in. */
const chosenCampus = () => myProfile()?.campus || (S.auth?.campusId ? campusById(S.auth.campusId) : null) || browseCampus();
const chosenBrand = () => brandingFor(chosenCampus());
const campusOpen = () => !browseCampus() || browseCampus().available;
/* The campus row as the SERVER described it. `available` is the server's
   word, never a local guess, and it is what every campus control checks. */
const campusById = (id) => (S.campuses || []).find((c) => c.id === id) || null;
const prettyPhone = (p) => String(p || '').replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2');

/* ---------- the address bar ----------------------------------------------
   Each screen has its own URL fragment, so the phone's Back button steps
   back through the site instead of leaving it, and a café's menu can be
   linked to directly. The fragment only names a screen; whether the visitor
   may see it is decided by go() exactly as for a tap. */
const PUBLIC_ROUTES = ['welcome', 'signin', 'home', 'cafes', 'menu', 'cart', 'ai', 'deliver'];
const hashFor = (route, params = {}) =>
  route === 'welcome' ? '' : `#/${route}${route === 'menu' && params.caf ? `/${encodeURIComponent(params.caf)}`
    : route === 'tracking' && params.id ? `/${encodeURIComponent(params.id)}` : ''}`;
function routeFromHash(hash = location.hash) {
  const [route, id] = String(hash || '').replace(/^#\/?/, '').split('/').map((s) => decodeURIComponent(s || ''));
  if (!route || !(route in ROUTES)) return null;
  if (route === 'menu') return id ? { route, params: { caf: id } } : { route: 'cafes', params: {} };
  if (route === 'tracking') return id ? { route, params: { id } } : { route: 'orders', params: {} };
  return { route, params: {} };
}
function syncHistory(route, params, mode) {
  const url = location.pathname + location.search + hashFor(route, params);
  const here = location.pathname + location.search + location.hash;
  try {
    if (mode === 'push' && url !== here) history.pushState({ route, params }, '', url);
    else if (url !== here || mode === 'replace') history.replaceState({ route, params }, '', url);
  } catch { /* a sandboxed frame without history still renders */ }
}

/* Fetched once and reused; it changes only when an admin changes it. A
   failed fetch is retried on the next screen that needs it. */
let pricingAsked = false;
function needPricing() {
  if (!S.pricing && !pricingAsked) {
    pricingAsked = true;
    quad.currentPricing().then((p) => { S.pricing = p; render(); }, () => { pricingAsked = false; });
  }
  return S.pricing;
}

let poll = null;
let toastTimer = null;
function clearToast() {
  clearTimeout(toastTimer); toastTimer = null;
  S.toast = null;
}
function go(route, params = {}, { history: mode = 'push' } = {}) {
  clearToast();
  let authRedirectMsg = '';
  if (NEEDS_ACCOUNT.includes(route) && !signedIn()) {
    S.auth.next = { route, params };
    route = 'welcome'; params = {};
    authRedirectMsg = 'Sign in to continue';
  }
  /* Back from the first screen after signing in must not land on a sign-in
     step that is already done. */
  if (signedIn() && ['welcome', 'signin', 'ob-college', 'ob-campus', 'ob-email', 'ob-email-code'].includes(route)) {
    route = 'home'; params = {};
  }
  /* Ordering needs a complete profile. The server enforces it; this sends the
     student to the screen that fixes it instead of to a refusal. */
  if (['checkout', 'join'].includes(route) && profileIncomplete()) {
    S.setupNext = { route, params };
    route = 'setup'; params = {};
  }
  clearInterval(poll); poll = null;
  /* Open/closed and availability change during the day; show today's, not
     whatever was true when the tab was first opened. A list fetched in the
     last minute (the same age the once-a-minute refresh below allows) is
     shown at once while it is checked again. */
  if (['home', 'cafes', 'welcome'].includes(route)) revalidate('vendors', loadVendors, VENDORS_MAX_AGE, checking);
  /* The fees the server would charge, so the bill is honest before payment.
     Fetched once and reused; it changes only when an admin changes it. */
  if (['cart', 'checkout'].includes(route)) needPricing();
  if (route === 'menu' && params.caf && params.caf !== S.params.caf) { S.menuQuery = ''; S.menuVeg = 'all'; }
  /* The menu already in hand (or the one this browser was given last time) is
     shown at once while the server is asked again; see needMenu. */
  if (route === 'menu' && params.caf) refreshMenu(params.caf);
  if (['join', 'profile', 'partner'].includes(route)) { drop('me'); S.joinError = ''; }
  if (route === 'partner') drop('partner');
  S.route = route; S.params = params; S.sheet = null;
  syncHistory(route, params, mode);
  if (route === 'tracking') {
    /* The order advances on the server. Re-read it, never simulate it. */
    poll = setInterval(() => { drop(`order:${S.params.id}`); render(); }, 15000);
    followOrder(S.params.id);
  }
  if (authRedirectMsg) toast(authRedirectMsg, 'bad');
  else render(true);
}
/* A faster nudge for an open tracking page, when streams are on. The server
   checks the viewer and the order; the event carries no position, so the page
   refetches through the usual route. Polling above carries on regardless. */
let orderStream = null;
async function followOrder(orderId) {
  orderStream?.();
  orderStream = null;
  const out = await quad.trackingTicket(orderId).catch(() => null);
  if (!out?.ticket || S.route !== 'tracking' || S.params.id !== orderId) return;
  orderStream = followChanges(`/tracking/stream?ticket=${encodeURIComponent(out.ticket)}`, () => {
    if (S.route !== 'tracking') { orderStream?.(); orderStream = null; return; }
    drop(`order:${orderId}`); drop(`track:${orderId}`);
    render();
  }, { events: ['position', 'end'] });
}
function setSheet(name, params = {}) { S.sheet = name ? { name, ...params } : null; render(); }
function toast(msg, tone = 'ok') {
  clearTimeout(toastTimer);
  S.toast = { msg, icon: tone === 'bad' ? Ico(I.warn, 16) : Ico(I.check, 14) }; render();
  toastTimer = setTimeout(() => { if (S.toast && S.toast.msg === msg) { S.toast = null; render(); } }, 2400);
}

/* ===================== data cache ======================================= */
const cache = {};
const inflight = {};
const fetchedAt = {};
const keep = (key, v, at = Date.now()) => { cache[key] = { ok: true, v }; fetchedAt[key] = at; };
function load(key, promise) {
  inflight[key] = promise
    .then((v) => keep(key, v), (e) => { cache[key] = { ok: false, e }; })
    .finally(() => { delete inflight[key]; render(); });
}
function need(key, loader) {
  if (key in cache) return cache[key];
  if (!inflight[key]) load(key, loader());
  return null;
}
const drop = (...keys) => keys.forEach((k) => delete cache[k]);
/* Keep showing what is cached while the server is asked again. Recent enough
   (a café opens and closes by the clock), it is shown as it is; older than
   maxAge, `stale` turns it into what is still true (the café list keeps its
   cafés and says "Checking" instead of Open or Closed), or without one it is
   dropped and the screen waits. A failed refresh keeps what is shown. */
function revalidate(key, loader, maxAge, stale = null) {
  if (!(key in cache)) return;
  if (!cache[key].ok) return drop(key);
  if (Date.now() - fetchedAt[key] > maxAge) {
    if (!stale) return drop(key);
    if (!cache[key].v.checking) cache[key] = { ok: true, v: stale(cache[key].v) };
  }
  if (inflight[key]) return;
  inflight[key] = loader()
    .then((v) => keep(key, v), () => {})
    .finally(() => { delete inflight[key]; render(); });
}

function explain(e) {
  if (e instanceof Offline) return `Cannot reach the ${BRAND} server.`;
  if (e instanceof ApiError) {
    if (e.isConfiguration) return `${e.message} — ${e.detail || 'not configured on the server.'}`;
    return e.detail ? `${e.message} — ${e.detail}` : e.message;
  }
  return e?.message || 'Something went wrong.';
}

/* ===================== view models ======================================
   Decoration only. The prototype gave each outlet a hero tint and a mark,
   and each dish a glyph; the database stores none of that, so it is derived
   here and never written anywhere. */
const TINTS = {
  'chai-garam': ['var(--warn-bg)', 'var(--coral-500)'],
  tulips: ['var(--ok-bg)', 'var(--open-500)'],
};
const TINT_LIST = [['var(--rose-100)', 'var(--rose-500)'], ...Object.values(TINTS)];
function cafVM(v) {
  let h = 0;
  for (const ch of String(v.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [heroBg, markBg] = TINTS[v.slug] || TINT_LIST[h % TINT_LIST.length];
  const mark = (v.name || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  /* open_now and status are the server's answer, read from its own clock in
     campus time. The browser's clock is never asked whether a café is open. */
  /* A remembered list (see CAFES_KEY) says nothing about now: neither Open nor Closed. */
  if (v.checking) {
    return { ...v, heroBg, markBg, mark, open: false, checking: true, statusLine: 'Checking if open now',
             statusDetail: 'Checking if open now', rating: ratingLabel(v.rating) };
  }
  const statusLine = v.status?.line || (v.open_now ? 'Open now' : 'Closed');
  /* Beside an Open/Closed badge, only the part that adds something:
     "Closes 6 PM", "Opens Mon 8 AM". */
  const rest = statusLine.split(' · ')[1];
  return { ...v, heroBg, markBg, mark, open: !!v.open_now, statusLine,
           statusDetail: rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : statusLine, rating: ratingLabel(v.rating) };
}

/* Café and dish photo frames (packages/ui/photo-tiles.js). A photo that
   fails to load is dropped and its fallback mark or monogram shows. */
document.addEventListener('error', onImageError, true);
startPhotoLoader(document.body);
const assetUrl = (id) => quad.assetUrl(id);
const dishImage = (m, cafe) => dishImageFor(m, assetUrl, cafe);
const DishTile = (i, cafe, sizes) => DishTileFor(i, assetUrl, { cafe, sizes, defer: true });

/* The seed menus have no categories, and categories cannot be created over
   the API, so sections are derived from each dish's own tags. Display only. */
const SECTIONS = [
  [/burger|wrap|roll|sandwich/, 'Burgers & sandwiches'], [/thali|meal|rice|curry|bread/, 'Meals'],
  [/snack|fries|side/, 'Snacks & sides'], [/beverage|tea|coffee|shake|cold|drink/, 'Drinks'],
  [/dessert|sweet/, 'Desserts'],
];
const sectionFor = (m) => {
  if (m.category) return m.category;
  const tags = (m.tags || []).join(' ').toLowerCase();
  return (SECTIONS.find(([re]) => re.test(tags)) || [null, 'Menu'])[1];
};

const placeGlyph = () => Ico(I.pin, 20);

const initials = (name) => (name || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const firstName = () => (S.me?.user?.name || '').split(/\s+/)[0] || 'there';

/* ===================== cart ============================================= */
const cartCount = () => S.cart.reduce((a, l) => a + l.qty, 0);
const cartSubtotal = () => S.cart.reduce((a, l) => a + l.pricePaise * l.qty, 0);
function addToCart(it, vendor, { replace = false } = {}) {
  /* An order comes from one cafeteria. Adding from another would silently
     throw away what is in the cart, so ask first. */
  if (S.cart.length && S.cart[0].vendorId !== vendor.id) {
    if (!replace) return setSheet('newcart', { item: it, vendor });
    S.cart = [];
  }
  const ex = S.cart.find((l) => l.itemId === it.id);
  if (ex) ex.qty += 1;
  else S.cart.push({ itemId: it.id, qty: 1, name: it.name, pricePaise: it.price_paise,
                     veg: it.veg, vendorId: vendor.id, vendorName: vendor.name });
  toast(`${it.name} added`);
}
function bump(idx, d) {
  const l = S.cart[idx]; if (!l) return;
  l.qty += d; if (l.qty <= 0) S.cart.splice(idx, 1);
  render();
}

/* ===================== shared components ================================ */
const Label = (t) => `<div class="t-label">${esc(t)}</div>`;

const TopBar = (title, { back = null, right = '', bordered = false, sub = '' } = {}) => `
  <div class="topbar ${bordered ? 'bordered' : ''}">
    ${back ? `<button class="backbtn" data-act="${back.act || 'go'}" data-route="${back.route || back}" aria-label="Back">${I.back}</button>` : ''}
    <div class="grow">
      <div class="t-h2 truncate">${esc(title)}</div>
      ${sub ? `<div class="t-xs muted truncate">${esc(sub)}</div>` : ''}
    </div>
    ${right}
  </div>`;

const Loading = (label = 'Loading') => `
  <div class="empty"><div class="skel" style="width:180px;height:14px"></div>
  <p class="t-sm muted">${esc(label)}…</p></div>`;

const Problem = (e) => `
  <div class="empty">
    <div class="empty-art">${Ico(I.warn, 34)}</div>
    <div class="t-h2">${esc(e instanceof ApiError && e.isConfiguration ? e.message
      : e instanceof Offline ? `Cannot reach the ${BRAND} server` : e?.message || 'Something went wrong')}</div>
    ${e?.detail ? `<p class="t-sm muted">${esc(e.detail)}</p>` : ''}
    ${e instanceof ApiError && e.isConfiguration
      ? `<p class="t-xs faint">This is a server configuration issue, not something you did.</p>` : ''}
  </div>`;

const NotConfigured = (title, body) => `
  <div class="campusnote">${Ico(I.cog, 18)}<div class="stack g1">
    <div class="t-h3">${esc(title)}</div>
    <p class="t-xs" style="color:var(--text-2)">${esc(body)}</p></div></div>`;

const LocLine = () => `
  <button class="row g1 t-sm" data-act="sheet" data-sheet="location" style="font-weight:var(--w-semibold);color:var(--accent-text)">
    ${I.pin}<span>${S.destination ? esc(S.destination.name) : 'Choose your delivery spot'}</span>${I.chev}</button>`;

/* Page header card (redesign, Dec 2026), shared by every main page:
   kicker chip, big title, one-line description, optional back button and
   an optional right-hand slot (figures, an avatar, actions). */
const PageHero = ({ kicker = '', kickerIco = null, title, sub = '', right = '', back = null } = {}) => `
  <div class="pad enter"><header class="ec-hero${right ? '' : ' ec-hero-solo'}">
    <div class="ec-hero-copy">
      ${back ? `<button class="ec-back" data-act="go" data-route="${esc(back)}" aria-label="Back">${I.back || '←'}</button>` : ''}
      ${kicker ? `<div class="ec-hero-kicker">${kickerIco ? Ico(kickerIco, 14) : ''}${esc(kicker)}</div>` : ''}
      <h1 class="ec-hero-title">${esc(title)}</h1>
      ${sub ? `<p class="ec-hero-sub">${esc(sub)}</p>` : ''}
    </div>
    ${right}
  </header></div>`;
const HeroStat = (v, l) => `<div class="ec-stat"><div class="ec-stat-v">${v}</div><div class="ec-stat-l">${esc(l)}</div></div>`;

/* Café card (redesign, Dec 2026): photo on top with a status pill over it,
   then name, today's status, fact chips and a clear call to action. */
const CafCard = (c, opts = {}) => {
  const sf = opts.storefront ? cafeStorefront(c.slug) : null;
  /* The reference's wide photo strip: the café's own photo, cropped (never
     stretched) around its sign by the object-position in photos.js. */
  return `
  <button class="cafcard ec-card ${c.open || c.checking ? 'is-open' : 'closed'}" data-act="menu" data-caf="${c.id}">
    <div class="ec-media${sf ? ' ec-media-storefront' : ''}">
      ${sf ? `<div class="cafphoto"><img src="${esc(sf.src)}" alt="${esc(sf.alt)}" width="${sf.width}" height="${sf.height}" style="object-position:${esc(sf.position)}" loading="lazy" decoding="async" data-fallback></div>`
        : hasCafPhoto(c) ? CafPhoto(c, { slot: 3, sizes: [100, 50, 50] })
        : `<div class="ec-mark" style="background:${c.heroBg}"><div class="cafmark" style="background:${c.markBg}" aria-hidden="true">${esc(c.mark)}</div></div>`}
      <span class="ec-status ${c.open ? 'is-open' : c.checking ? 'is-checking' : ''}"><i></i>${c.checking ? 'Checking' : c.open ? 'Open now' : 'Closed'}</span>
    </div>
    <div class="ec-body">
      <div class="ec-info">
        <div class="ec-name">${esc(c.name)}</div>
        <div class="ec-detail ${c.open ? 'is-open' : ''}">${esc(c.statusDetail)}</div>
        <div class="ec-facts">
          ${c.hours?.label ? `<span class="ec-fact">${Ico(I.clock, 18)}${esc(c.hours.label)}</span>` : ''}
          ${c.prep_minutes ? `<span class="ec-fact">${Ico(I.bag, 18)}~${c.prep_minutes} min prep</span>` : ''}
          ${c.rating.empty ? `<span class="ec-fact">${Ico(I.star, 18)}No ratings yet</span>`
            : `<span class="ec-fact">${Ico(I.star, 18)}<b>${c.rating.text}</b>&nbsp;(${c.rating.count})</span>`}
        </div>
      </div>
      <span class="ec-cta" aria-hidden="true">View menu <span class="ec-arrow">→</span></span>
    </div>
  </button>`;
};

/* A café's hours, prep time and rating, the same on its card and on its
   menu page: the hours on a line of their own, then the two short facts. */
const CafFacts = (c, cls) => `<div class="caffacts ${cls}">
    ${c.hours?.label ? `<div class="caffacts-hours">${esc(c.hours.label)}</div>` : ''}
    <div class="caffacts-row">
      ${c.prep_minutes ? `<span class="caffact">~${c.prep_minutes} min prep</span>` : ''}
      ${c.rating.empty ? '<span class="caffact caffact-quiet">No ratings yet</span>'
        : `<span class="caffact">${I.star}<b>${c.rating.text}</b><span class="muted">(${c.rating.count})</span></span>`}
    </div>
  </div>`;

/* A dish's prep time and rating as one line. The middot is held to the
   word before it, so a line that wraps never starts with one. */
const metaLine = (parts) => parts.filter(Boolean).join('<span class="meta-sep" aria-hidden="true">&nbsp;· </span>');

const ItemRow = (m, vendor) => {
  const inCart = S.cart.filter((l) => l.itemId === m.id).reduce((a, l) => a + l.qty, 0);
  const available = m.available !== false;
  const rating = ratingLabel(m.rating);
  const vegAttr = m.veg === true ? 'veg' : m.veg === false ? 'nonveg' : 'unknown';
  const searchKey = `${m.name || ''} ${m.description || ''} ${sectionFor(m) || ''}`.toLowerCase();
  return `
  <div class="item ${available ? '' : 'unavailable'}" data-menu-item data-veg="${vegAttr}" data-q="${esc(searchKey)}">
    <div class="grow item-main item-tap" role="button" tabindex="0" data-act="openItem" data-item="${esc(m.id)}" aria-label="View ${esc(m.name)} details">
      <div class="row g2" style="margin-bottom:3px">${m.veg === null || m.veg === undefined ? '' : VegMark(m.veg)}
        ${!available ? '<span class="status-off">Unavailable</span>' : ''}
      </div>
      <div class="t-h3">${esc(m.name)}</div>
      <div class="money t-body" style="margin:2px 0 4px">${money(m.price_paise)}</div>
      ${m.description ? `<div class="t-xs muted">${esc(m.description)}</div>` : ''}
      <div class="item-meta meta-line">${metaLine([
        m.prep_minutes && `<span>${m.prep_minutes} min</span>`,
        rating.empty ? '<span class="caffact-quiet">No ratings yet</span>' : `<span>★ ${rating.text} <span class="muted">(${rating.count})</span></span>`,
      ])}</div>
      ${!available ? `<div class="t-xs" style="color:var(--warn);margin-top:6px">The counter has marked this out of stock.</div>` : ''}
    </div>
    <div class="item-thumbwrap">
      <div class="item-tap" role="button" tabindex="-1" data-act="openItem" data-item="${esc(m.id)}" aria-hidden="true">${DishTile(m, vendor.slug, '(max-width: 1023px) 92px, 320px')}</div>
      ${!available
        ? `<span class="item-add item-add-off">Sold out</span>`
        : !vendor.open
          ? `<span class="item-add item-add-off">${vendor.checking ? 'Checking' : 'Closed'}</span>`
          : inCart
            ? `<div class="qty" style="position:absolute;bottom:-10px;left:50%;transform:translateX(-50%)"><button data-act="step" data-item="${m.id}" data-d="-1" aria-label="Remove one">−</button><span>${inCart}</span><button data-act="step" data-item="${m.id}" data-d="1" aria-label="Add one">+</button></div>`
            : `<button class="item-add" data-act="add" data-item="${m.id}">Add</button>`}
    </div>
  </div>`;
};

/* On wide screens the cart sits beside the menu instead of in a bottom bar:
   the same lines and controls as the cart screen. */
const CartSummary = () => S.cart.length ? `
  <div class="card card-pad stack g3">
    <div class="between">${Label('Your cart')}<span class="t-xs muted">${esc(S.cart[0].vendorName)}</span></div>
    ${S.cart.map((l, i) => `
      <div class="row g3">
        <div class="grow"><div class="t-sm t-strong">${esc(l.name)}</div>
          <div class="t-xs muted">${money(l.pricePaise)} each</div></div>
        <div class="qty"><button data-act="bump" data-i="${i}" data-d="-1" aria-label="Remove one">−</button><span>${l.qty}</span><button data-act="bump" data-i="${i}" data-d="1" aria-label="Add one">+</button></div>
      </div>`).join('')}
    <hr class="dashline" style="margin-block:2px">
    <div class="between"><span class="t-sm muted">Item total</span><span class="money">${money(cartSubtotal())}</span></div>
    <button class="btn btn-primary btn-block" data-act="go" data-route="cart">View cart ${I.chev}</button>
  </div>` : `
  <div class="card card-pad stack g2 center" style="align-items:center">
    <div class="empty-art" style="width:64px;height:64px">${Ico(I.cart, 26)}</div>
    <div class="t-h3">Your cart is empty</div>
    <p class="t-xs muted">Add something from the menu and it shows up here.</p>
  </div>`;

const CartBar = () => `<div class="actionbar cart-mobile">
    <button class="cartbar" data-act="go" data-route="cart" style="width:100%;text-align:left">
      <span class="badge" style="background:var(--accent);color:var(--text-on-rose)">${cartCount()}</span>
      <div class="grow"><div class="t-sm t-strong">View cart</div>
      <div class="t-xs" style="opacity:.7">${esc(S.cart[0]?.vendorName || '')}</div></div>
      <span class="money">${money(cartSubtotal())}</span>${I.chev}
    </button>
  </div>`;

const BottomNav = () => {
  const at = (...r) => (r.includes(S.route) ? 'aria-current="page"' : '');
  const q = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/></svg>';
  return `<nav class="bottomnav" aria-label="Main">
    <button class="navbtn" ${at('home', 'welcome')} data-act="go" data-route="${signedIn() ? 'home' : 'welcome'}">${I.home}<span>Home</span></button>
    <button class="navbtn" ${at('cafes', 'menu')} data-act="go" data-route="cafes">${I.store}<span>Cafés</span></button>
    <button class="navbtn" ${at('orders', 'tracking')} data-act="go" data-route="orders">${I.bag}<span>Orders</span></button>
    <button class="navbtn" ${at('ai')} data-act="go" data-route="ai" aria-label="Ask ${BRAND}">${q}<span>Ask</span></button>
    <button class="navbtn" ${at('deliver', 'join', 'partner')} data-act="go" data-route="deliver">${SCOOTER}<span>Deliver</span></button>
  </nav>`;
};

/* ===================== redesign pieces (display only) ===================
   The approved Chai & Clay / Night Canteen layouts. Everything they show is
   the same live data the screens already read; the plates are the stock dish
   photos the menus already use. */
const plateSrc = (name) => dishPhoto(name, 'chai-garam')?.src || '';

/* Featured dishes from the published settings, as picture cards. A dish is
   shown only when its café is listed for this campus (as FeaturedBlock). */
function PicksBlock(cafs, heading, head = true) {
  const here = new Set(cafs.map((c) => c.id));
  const dishes = (SITE.featuredItems || []).filter((d) => here.has(d.vendorId));
  if (!dishes.length) return '';
  return `<section class="ee-picks">
    ${head ? `<div class="ee-sechead"><h2 class="ee-h2">${esc(heading || site().featured.heading)}</h2>
      <button class="ee-link" data-act="go" data-route="cafes">All cafés →</button></div>` : ''}
    <div class="ee-picks-row">${dishes.map((d) => {
      const src = dishImage({ name: d.name, photo_asset: d.photoAsset }, cafs.find((c) => c.id === d.vendorId)?.slug)?.src;
      return `<button class="ee-pick featured-dish" data-act="menu" data-caf="${esc(d.vendorId)}">
        <span class="ee-pick-text">
          <span class="ee-pick-name">${d.veg == null ? '' : VegMark(d.veg)}<span>${esc(d.name)}</span></span>
          <span class="ee-pick-caf">${esc(d.vendorName)}${d.available ? '' : ' · Not available right now'}</span>
          <span class="ee-pick-price money">${money(d.pricePaise)}</span>
        </span>
        ${src ? `<img class="ee-pick-img" src="${esc(src)}" alt="" loading="lazy" decoding="async" data-fallback="hide">` : ''}
      </button>`; }).join('')}</div>
  </section>`;
}

const SCOOTER = '<svg viewBox="0 0 48 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="30" r="6"/><circle cx="38" cy="30" r="6"/><path d="M16 30h14l4-12h-6M34 18l-3-8h-5M8 22h12l3 8"/></svg>';
const DeliverBand = () => `<button class="ee-band cb-earn" data-act="go" data-route="deliver">
    <span class="cb-earn-ico" aria-hidden="true">${SCOOTER}</span>
    <span class="cb-earn-copy"><span class="cb-earn-h">Want to earn while on campus?</span>
    <span class="cb-earn-p">Deliver orders between your classes and be part of ${BRAND}.</span></span>
    <span class="cb-earn-go" aria-hidden="true">→</span>
  </button>`;

/* ---------- approved Campus Café home (reference screenshot, Dec 2026) ------
   Hero, craving strip, benefits and earn band, drawn as the approved mockup.
   The food photos are the larger copies of the menus' own stock dish photos
   (packages/media/photos.js heroPhotos). */
const HERO_DEFAULT_HEADING = 'Campus food, brought to';
const HOME_DEFAULT_TITLE = 'Campus food, brought to your spot.';
const SPARKS = '<svg class="rh-sparks" viewBox="0 0 40 34" aria-hidden="true"><path d="M8 14 L5 4 M18 13 L22 3 M26 20 L37 14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/></svg>';

const FeatureStrip = () => `<ul class="cb-features" aria-label="Why ${BRAND}">
    <li>${Ico('<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2z"/></svg>', 30)}<span>Campus-<br>only</span></li>
    <li>${Ico(I.bike, 30)}<span>Student<br>delivered</span></li>
    <li>${Ico('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v4c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 10v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4M5 14v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4"/></svg>', 30)}<span>Real café<br>prices</span></li>
    <li>${Ico('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.4 8.3-8 9.5C7.4 20.3 4 17 4 12V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>', 30)}<span>Verified<br>students</span></li>
  </ul>`;

/* The hero chip: the chosen college's branding, otherwise the campus name
   the server gives (no college branding before a college is chosen). */
const heroChip = () => {
  const b = chosenBrand();
  const label = b?.label || browseCampus()?.name || '';
  return label ? `<span class="cb-chip">${Ico(I.pin, 18)}${esc(label)}</span>` : '';
};

/* Copy: the approved mockup's words, unless Campus Control has published
   its own (anything other than the shipped default), which then wins. */
function heroCopy() {
  const h = site().hero;
  if (h.heading && h.heading !== HERO_DEFAULT_HEADING) {
    return { title: `${esc(h.heading)}${h.headingAccent ? ` <span class="rh-sorted">${esc(h.headingAccent)}.${SPARKS}</span>` : ''}`, body: h.body };
  }
  return { title: `That campus<br> craving? <span class="rh-sorted">Sorted${SPARKS}</span>`,
    body: 'Your favourite campus bites, delivered by a fellow student or ready for pickup.' };
}

function CraveHero({ photos = heroPhotos(), extra = '', homeTitle = '' } = {}) {
  const b = chosenBrand();
  const bg = b?.backdrop;
  const c = homeTitle && homeTitle !== HOME_DEFAULT_TITLE ? { title: esc(homeTitle), body: '' } : heroCopy();
  return `<section class="rh-hero${bg ? ' has-backdrop' : ''}" ${b?.college ? `data-college="${esc(b.college)}"` : ''}>
    ${bg ? `<img class="rh-backdrop" src="${esc(bg.src)}"${bg.srcset ? ` srcset="${esc(bg.srcset)}" sizes="(max-width: 1023px) 100vw, 1240px"` : ''}
      ${bg.width ? `width="${bg.width}" height="${bg.height}"` : ''} alt="${bg.withFood ? esc(bg.alt || '') : ''}" style="object-position:${esc(bg.position || '70% 40%')}" decoding="async" fetchpriority="high">` : ''}
    <div class="rh-copy">
      ${heroChip()}
      <h1 class="rh-title">${c.title}</h1>
      ${c.body ? `<p class="rh-lede">${esc(c.body)}</p>` : ''}
      <button class="rh-cta" data-act="go" data-route="cafes">${Ico(I.store, 24)}<span>Browse Cafés</span><span class="rh-cta-arrow" aria-hidden="true">→</span></button>
      ${signedIn() ? '' : `<button type="button" class="rh-signin" data-act="go" data-route="signin">Sign in with your student email ID <span aria-hidden="true">→</span></button>`}
      ${extra}
    </div>
    ${bg?.withFood ? '' : `<div class="rh-food">${HeroFood(photos[0]?.name === 'Featured' ? photos[0] : heroFood())}</div>`}
  </section>`;
}

/* The food collage beside the sign-in forms. With { photo: true } (the
   welcome and student-email screens) it shows the owner-supplied picture
   "Campus Café Cravings Feast.png" (27 Dec 2026) instead. */
const AUTH_PHOTO = new URL('../../packages/media/hero/auth-feast.webp', import.meta.url).href;
const AUTH_PHOTO_SM = new URL('../../packages/media/hero/auth-feast-720.webp', import.meta.url).href;
const AuthArt = (opts = {}) => opts.photo ? `<div class="ee-auth-art ee-auth-photo" aria-hidden="true">
    <img class="ee-auth-a" src="${AUTH_PHOTO}" srcset="${AUTH_PHOTO_SM} 720w, ${AUTH_PHOTO} 1254w" sizes="(max-width: 1023px) 100vw, 50vw" width="1254" height="1254" alt="" decoding="async" fetchpriority="high">
  </div>` : `<div class="ee-auth-art" aria-hidden="true">
    ${plateSrc('Kulhad Tea') ? `<img class="ee-auth-a" src="${esc(plateSrc('Kulhad Tea'))}" alt="" decoding="async" data-fallback="hide">` : ''}
    ${plateSrc('Cold Coffee') ? `<img class="ee-auth-b" src="${esc(plateSrc('Cold Coffee'))}" alt="" decoding="async" loading="lazy" data-fallback="hide">` : ''}
    ${plateSrc('Cheese Fries') ? `<img class="ee-auth-c" src="${esc(plateSrc('Cheese Fries'))}" alt="" decoding="async" loading="lazy" data-fallback="hide">` : ''}
    <span class="ee-auth-tag">good food · better vibes</span>
  </div>`;

/* ===================== STUDENT: welcome + sign-in ======================= */
function ScrWelcome() {
  const vs = needVendors();
  const open = vs?.ok && !vs.v.checking ? vs.v.vendors.filter((v) => v.open_now).length : null;
  const h = site().hero;
  const f = site().features;
  const img = h.imageAsset ? assetUrl(h.imageAsset) : null;
  /* The hero and the sign-in card, with no café grid under them (it was added
     by commit addf347; the owner did not want it). Cafés are browsed from
     "Browse cafés first" and the Cafés tab. The complete logo is in the header
     directly above, so the hero does not repeat it. The words, the image and
     the two buttons are the published website settings (Campus Control). */
  /* A hero image published from Campus Control leads the shuffle. */
  const plates = img ? [{ name: 'Featured', src: img, thumb: img, alt: '' }, ...heroPhotos()] : heroPhotos();
  const cafs = vs?.ok && !vs.v.checking ? vs.v.vendors : [];
  return `<div class="screen welcome ee-welcome">
    <div class="pad cb-wrap">${CraveHero({ photos: plates })}</div>
    <div class="pad ee-after">
      ${CravingStrip(craveThumbs())}
      ${FeatureStrip()}
      ${PicksBlock(cafs)}
      ${f.deliverPromo ? DeliverBand() : ''}
    </div>
  </div>`;
}

/* ===================== SIGN IN: who are you? ============================
   Two doors, and choosing one grants nothing: Student opens the student
   sign-in (university email, campus, code) and Employee opens Campus
   Control's own sign-in (password and authenticator code). What either
   account may do is decided by the server after that. */
function ScrSignin() {
  const card = (attrs, icon, title, body, cta) => `
    <${attrs.href ? `a href="${attrs.href}"` : `button type="button" data-act="go" data-route="${attrs.route}"`} class="role-card">
      <span class="role-icon" aria-hidden="true">${icon}</span>
      <span class="role-title">${title}</span>
      <span class="role-body">${body}</span>
      <span class="role-cta">${cta}<span class="role-arrow" aria-hidden="true">→</span></span>
    </${attrs.href ? 'a' : 'button'}>`;
  return `<div class="screen no-nav role-screen ee-auth">
    ${AuthArt({ photo: true })}
    <div class="role-wrap ee-auth-form">
      <div class="role-head">
        <h1 class="role-heading">Welcome to ${BRAND}</h1>
        <p class="role-sub">Choose how you want to continue.</p>
      </div>
      <div class="role-grid">
        ${card({ route: 'ob-college' }, I.user, 'Student',
          'Order food, explore campus cafés, and manage your student experience.', 'Continue as Student')}
        ${card({ href: '/admin/' }, ROLE_ICON.employee, 'Employee',
          'Access the ECHO ECHO management and administration workspace.', 'Continue as Employee')}
      </div>
      <p class="role-foot">Café counter staff sign in at the <a href="/shop/">counter</a>.</p>
    </div>
  </div>`;
}
const ROLE_ICON = {
  employee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 012-2h2a2 2 0 012 2v1.5M3.5 12.5h17M11 12.5v1.5h2v-1.5"/></svg>',
};

/* ===================== DELIVER WITH ECHO ECHO — public explainer ========
   For a visitor who is not signed in. Everything here is either the
   programme's real rules or read live from the published partner policy;
   a signed-in student gets the onboarding screen itself. */
function ScrDeliver() {
  if (signedIn()) return ScrJoin();
  const pol = need('policy', () => quad.partnerPolicy());
  const policy = pol?.ok ? pol.v.policy : null;
  const steps = ['Sign in with your university student email',
    'Add a clear photo of yourself and accept the partner policy',
    policy && policy.amountPaise === 0 ? 'No security deposit is required right now' : 'Pay the security deposit, if the policy sets one',
    'Campus admin reviews and approves your application',
    'Go online when you are free and accept the deliveries you want'];
  return `<div class="screen ee-deliver">
    <section class="ee-bandhero">
      <div class="ee-bandhero-in enter">
        <button class="ee-back" data-act="go" data-route="welcome" aria-label="Back">${I.back}<span>Back</span></button>
        <div class="ee-kicker">Delivery partner programme · verified UPES students</div>
        <h1 class="ee-display">Deliver between classes. Get paid.</h1>
        <p class="ee-lede">Verified UPES students pick up orders from campus cafés and bring them to other students on campus. You go online when it suits you.</p>
        <div class="ee-cta">
          <button class="btn btn-lg ee-pill ee-pill-inv" data-act="signInFor" data-route="join">Sign in to apply</button>
        </div>
        <p class="t-xs ee-bandhero-note">Applying is not joining: you deliver only once campus admin approves you.</p>
      </div>
    </section>
    <div class="pad ee-deliver-body">
      <h2 class="ee-h2">How joining works</h2>
      <ol class="ee-steps">
        ${steps.map((s, i) => `<li><span class="ee-step-n">${String(i + 1).padStart(2, '0')}</span><span class="ee-step-t">${esc(s)}</span></li>`).join('')}
      </ol>
      <div class="ee-perks">
        ${PERKS.map(([icon, t, d]) => `
          <div class="ee-perk">${Ico(icon, 20)}<div class="t-sm t-strong">${esc(t)}</div><div class="t-xs muted">${esc(d)}</div></div>`).join('')}
      </div>
      ${policy ? `<details class="card card-pad ee-policy">
        <summary class="t-h3">Read the partner policy: earnings, payouts and deposit</summary>
        <p class="t-xs" style="color:var(--text-2);white-space:pre-line;margin-top:var(--s-3)">${esc(policy.terms)}</p>
      </details>` : pol && !pol.ok ? Problem(pol.e) : ''}
    </div>
  </div>`;
}

/* The zero-cost student sign-in. The code goes to the university mailbox;
   receiving it is the proof. Only the exact student domain is accepted, and
   the server — not this form — enforces that. */
const studentDomains = () => S.providers?.student_email?.domains || ['stu.upes.ac.in'];

/* ---------- step 1: which college ---------------------------------------
   One college today. It is still a step rather than an assumption, because
   the campus list, the cafeterias and the delivery boundary all hang off it,
   and a second college is then a row in campus_site rather than a rewrite. */
function collegesFromCampuses() {
  const byName = new Map();
  for (const c of S.campuses || []) {
    const name = c.collegeName || 'Unknown college';
    if (!byName.has(name)) byName.set(name, { name, campuses: [] });
    byName.get(name).campuses.push(c);
  }
  return [...byName.values()];
}

function ScrObCollege() {
  const a = S.auth;
  const colleges = collegesFromCampuses();
  return `<div class="screen no-nav narrow">
    ${TopBar('', { back: 'welcome' })}
    <div class="pad stack g5 enter" style="padding-top:var(--s-3)">
      <div class="stack g2">
        ${logo({ size: 96 })}
        <h1 class="t-display">Choose your college</h1>
      </div>
      ${!S.campuses ? Loading('Loading colleges') : `
        <div class="stack g2" role="radiogroup" aria-label="College">
          ${colleges.map((col) => `
            <button type="button" class="loccard" role="radio" data-act="pickCollege" data-name="${esc(col.name)}"
                    aria-checked="${a.college === col.name}" aria-pressed="${a.college === col.name}"
                    style="width:100%;text-align:left">
              <span class="t-h3">${esc(col.name)}</span>
              <span class="t-xs muted">${col.campuses.length} campus${col.campuses.length === 1 ? '' : 'es'}</span>
            </button>`).join('')}
        </div>`}
      ${a.error ? `<p class="t-xs" role="alert" style="color:var(--danger)">${esc(a.error)}</p>` : ''}
    </div>
  </div>`;
}

/* ---------- step 2: which campus ----------------------------------------
   Bidholi takes orders. Kandholi is listed because it is real and students
   look for it, and it is plainly marked as not open yet - choosing it is
   allowed, ordering from it is not, and the server says so too. */
function ScrObCampus() {
  const a = S.auth;
  const campuses = (S.campuses || []).filter((c) => !a.college || c.collegeName === a.college);
  return `<div class="screen no-nav narrow">
    ${TopBar('', { back: 'ob-college' })}
    <div class="pad stack g5 enter" style="padding-top:var(--s-3)">
      <div class="stack g2">
        <h1 class="t-display">Which campus are you on?</h1>
        <p class="t-sm muted">${esc(a.college || COLLEGE())}</p>
      </div>
      ${!S.campuses ? Loading('Loading campuses') : `
        <div class="stack g2" role="radiogroup" aria-label="Campus">
          ${campuses.map((c) => campusOption(c, {
            act: 'pickObCampus', selected: a.campusId === c.id,
            note: 'Cafeterias here are taking orders.',
          })).join('')}
        </div>`}
      ${a.error ? `<p class="t-xs" role="alert" style="color:var(--danger)">${esc(a.error)}</p>` : ''}
    </div>
  </div>`;
}

/* ---------- step 3: the student mailbox ---------------------------------
   The domain is fixed and shown beside the field, not typed, so the
   commonest sign-in mistake - a personal address, or a typo in the domain -
   cannot be made. The server still checks the whole address against the
   allowed domain; this field is a convenience, never the rule.

   The placeholder is deliberately generic. A real-looking address here would
   put somebody's actual account on a screen anyone can walk past. */
const studentDomain = () => (S.providers?.student_email?.domains || ['stu.upes.ac.in'])[0];

function ScrObEmail() {
  const a = S.auth;
  return `<div class="screen no-nav ee-auth">
    ${AuthArt({ photo: true })}
    <div class="ee-auth-form">
    ${TopBar('', { back: 'ob-campus' })}
    <form class="pad stack g5 enter" data-form="email" style="padding-top:var(--s-3)">
      <div class="stack g2">
        <h1 class="t-display">Your student email</h1>
        <p class="t-sm muted">Enter your university email to continue.</p>
      </div>
      <div class="field">
        <label class="t-label" for="ob-em">Student email</label>
        <div class="emailsplit">
          <input class="input emailsplit-local" id="ob-em" name="local" type="text" inputmode="email"
                 autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="64"
                 placeholder="your email" value="${esc(a.local || '')}">
          <span class="emailsplit-domain">@${esc(studentDomain())}</span>
        </div>
      </div>
      ${a.error ? `<p class="t-xs" role="alert" style="color:var(--danger)">${esc(a.error)}</p>` : ''}
      <button class="btn btn-primary btn-lg btn-block" type="submit">Send code</button>
      ${microsoftSignInAvailable() ? `
        <div class="author" aria-hidden="true"><span>or</span></div>
        <button class="msbtn" type="button" data-act="microsoftSignIn">
          <svg width="21" height="21" viewBox="0 0 21 21" aria-hidden="true" focusable="false">
            <rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
            <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
          </svg>
          <span>Continue with Microsoft</span>
        </button>
        <p class="t-xs muted" style="text-align:center">Use your @${esc(studentDomain())} Microsoft account.</p>` : ''}
    </form>
    </div>
  </div>`;
}

/* ---------- Continue with Microsoft -------------------------------------
   The whole exchange happens on the server (GET /auth/microsoft/start and
   /callback); this page only leaves and comes back. The server decides who
   is a student. What the student chose before leaving (campus, the screen
   they were heading to) is kept for the return in sessionStorage. */
const MS_KEY = 'quad.ms.return';
const microsoftSignInAvailable = () => !!S.providers?.microsoft_signin?.configured;
const MS_REASONS = {
  cancelled: 'Microsoft sign-in was cancelled. You can try again or use the email code.',
  not_student: `Only @${'stu.upes.ac.in'} student Microsoft accounts can sign in. Personal Microsoft accounts and other organisations are not accepted.`,
  not_verified: 'Microsoft did not confirm a university student identity for that account. Use the email code instead.',
  expired: 'That sign-in took too long or was already used. Please try again.',
  consent: 'Your university has not yet approved ECHO ECHO for Microsoft sign-in. Use the email code for now.',
  conflict: 'We could not sign you in with Microsoft. Use the email code, or contact campus support.',
  suspended: 'This account is suspended. Contact campus support.',
  unavailable: 'Microsoft sign-in is not available right now. Use the email code.',
  network: 'Could not reach Microsoft. Check your connection and try again.',
  failed: 'Microsoft sign-in did not complete. Please try again or use the email code.',
};
function microsoftSignIn() {
  try {
    sessionStorage.setItem(MS_KEY, JSON.stringify({ campusId: S.auth.campusId || '', college: S.auth.college || '',
      next: S.auth.next || null }));
  } catch { /* storage blocked: the student just chooses the campus again */ }
  location.assign(`${API_BASE}/auth/microsoft/start`);
}
/* Reads and clears ?ms= left by the server's redirect. */
function microsoftReturn() {
  let reason = null;
  try {
    const u = new URL(location.href);
    reason = u.searchParams.get('ms');
    if (reason === null) return null;
    u.searchParams.delete('ms');
    history.replaceState(history.state, '', u.pathname + u.search + u.hash);
  } catch { return null; }
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(MS_KEY) || 'null'); sessionStorage.removeItem(MS_KEY); } catch { /* none */ }
  return { reason: reason in MS_REASONS || reason === 'ok' ? reason : 'failed', saved };
}

function ScrObEmailCode() {
  const a = S.auth;
  return `<div class="screen no-nav ee-auth">
    ${AuthArt()}
    <div class="ee-auth-form">
    ${TopBar('', { back: 'ob-email' })}
    <form class="pad stack g5 enter" data-form="emailcode" style="padding-top:var(--s-3)">
      <div class="stack g2">
        <h1 class="t-display">Check your inbox</h1>
        <p class="t-sm muted">Our email service has accepted a code for <b style="color:var(--text)">${esc(a.email)}</b>.
          It usually arrives within a minute; university mail can take longer, so check Junk too. The code expires in 10 minutes.</p>
      </div>
      ${otpField({ label: 'Code from your email', state: a.error ? 'error' : 'idle' })}
      ${a.error ? `<p class="t-xs" role="alert" style="color:var(--danger)">${esc(a.error)}</p>` : ''}
      <button class="btn btn-primary btn-lg btn-block" type="submit">Verify</button>
      <button class="btn btn-ghost btn-block t-sm" type="button" data-act="resendEmail" id="resend-email" ${resendWait() ? 'disabled' : ''}>${resendLabel()}</button>
    </form>
    </div>
  </div>`;
}

/* ---------- step 4: are you actually on campus? -------------------------
   Required, and required on the server: POST /campus/presence tests the fix
   against the confirmed campus boundary and writes the result onto the
   session. Nothing here can wave it through - if the browser refuses, or
   the reading is too vague to tell which side of the edge you are on, the
   ordering screens stay shut. */
function ScrObLocation() {
  const a = S.auth;
  const loc = S.me?.location;
  const back = S.locationNext || { route: 'checkout' };
  return `<div class="screen no-nav narrow">
    ${TopBar('', { back: back.route })}
    <div class="pad stack g5 enter" style="padding-top:var(--s-3)">
      <div class="stack g2">
        <h1 class="t-display">Are you on campus?</h1>
        <p class="t-sm muted">Self-pickup orders are for students on campus, so we check your location once
          per sign-in. Delivery does not need this: it goes to the pin you put on the campus map.</p>
      </div>

      ${loc?.confirmed ? `
        <div class="card card-pad stack g2">
          <div class="row g2">${Ico(I.check, 20)}<span class="t-h3">You are on campus</span></div>
          <p class="t-xs muted">Checked just now${loc.accuracyM ? `, accurate to about ${Math.round(loc.accuracyM)} m` : ''}.</p>
        </div>
        <button class="btn btn-primary btn-lg btn-block" data-act="go" data-route="${esc(back.route)}">Continue</button>`
      : `
        ${a.error ? `<div class="campusnote is-warn" role="alert">${Ico(I.warn, 18)}
          <p class="t-xs" style="color:var(--text-2)">${esc(a.error)}</p></div>` : ''}
        <button class="btn btn-primary btn-lg btn-block" data-act="confirmLocation">
          ${a.error ? 'Try again' : 'Share my location'}</button>
        <div class="campusnote">${Ico(I.pin, 18)}
          <p class="t-xs" style="color:var(--text-2)">Works best on your phone with Location (GPS) on, near a window
            or outdoors: the check needs your position to within 100 m and clear of the campus edge. We keep only
            whether the check passed. ${BRAND} does not track you around campus.</p>
        </div>
        <button class="btn btn-ghost btn-block t-sm" data-act="deliverInstead">Have it delivered instead</button>`}
    </div>
  </div>`;
}

/* ===================== STUDENT: profile completion ======================
   Three short steps, each showing what the server already knows so nothing
   is typed twice. Completion is whatever GET /me/profile says, never a flag
   this screen sets. */
/* An edge copy older than this is not trusted to say who is open now (vercel.json
   keeps /api/vendors/ fresh for 5 s). Was 60 s: a closed café could show Open for a minute. */
const VENDORS_MAX_AGE = 10_000;
const CAMPUS_KEY = 'echo.campus';
/* Each list remembers which campus it is for, so a list for another campus
   (after signing in, or changing campus) is never shown. */
const vendorsFor = async (campusId, { fresh = false } = {}) => {
  let r = await quad.vendors(fresh ? { campusId, fresh: 1 } : { campusId });
  /* The edge may hand back a copy kept while the server slept (vercel.json). It
     still says which cafés exist, but not who is open now: shown with "Checking",
     and the server itself is asked, past the edge. */
  if (r.ageSeconds * 1000 > VENDORS_MAX_AGE) {
    const kept = checking({ ...r, campusId });
    if (!cache.vendors?.ok || cache.vendors.v.checking) { keep('vendors', kept, Date.now() - r.ageSeconds * 1000); render(); }
    r = await quad.vendors({ campusId, fresh: 1 });
  }
  try { if (campusId) localStorage.setItem(CAMPUS_KEY, campusId); } catch { /* storage blocked */ }
  rememberCafes({ ...r, campusId });
  return { ...r, campusId };
};
const loadVendors = (opts) => vendorsFor(browseCampus()?.id, opts);
/* The last list this browser was given, so a returning visitor sees the cafés at
   once instead of waiting while a sleeping server wakes (measured 25-50 s). Which
   cafés exist and their photos and weekly hours are shown straight away; whether
   one is open NOW is the server's word only, so until it answers each card says
   "Checking" rather than a remembered Open or Closed. Menus, prices and every
   order are always the server's live answer. */
const CAFES_KEY = 'echo.cafes';
const CAFES_KEPT_FOR = 7 * 86_400_000;
const rememberCafes = (r) => {
  try { localStorage.setItem(CAFES_KEY, JSON.stringify({ at: Date.now(), campusId: r.campusId, vendors: r.vendors })); } catch { /* storage blocked */ }
};
const rememberedCafes = () => {
  try {
    const c = JSON.parse(localStorage.getItem(CAFES_KEY));
    return c && Array.isArray(c.vendors) && c.campusId && Date.now() - c.at < CAFES_KEPT_FOR ? c : null;
  } catch { return null; }
};
const checking = (r) => ({ ...r, checking: true, vendors: r.vendors.map((v) => ({ ...v, checking: true })) });
/* Menus, the same way: opening a café used to throw away the menu already
   fetched and wait for the server again, every time (and 25-50 s when it was
   asleep). Now the menu in hand, or the last one this browser was given, is
   drawn at once and asked for again behind it. A remembered menu is marked
   `checking`: whether the café is open says "Checking", and nothing is added to
   the cart until the server's own prices and sold-out items have arrived. The
   Cafés screen asks for each café's menu ahead of the tap. */
const MENUS_KEY = 'echo.menus';
const MENUS_KEPT_FOR = 7 * 86_400_000;
const MENU_MAX_AGE = 60_000;
const menuChecking = (m) => ({ ...m, checking: true, vendor: { ...m.vendor, checking: true } });
const rememberedMenus = () => {
  try { const all = JSON.parse(localStorage.getItem(MENUS_KEY)); return all && typeof all === 'object' ? all : {}; } catch { return {}; }
};
const rememberMenu = (id, m) => {
  /* Only the menu a customer sees: a staff view (archived rows) stays in memory. */
  if (!m?.vendor || !Array.isArray(m.items) || m.items.some((i) => i.active === false)) return;
  try {
    const all = rememberedMenus(), now = Date.now();
    all[id] = { at: now, m };
    for (const k of Object.keys(all)) if (!(now - all[k]?.at < MENUS_KEPT_FOR)) delete all[k];
    localStorage.setItem(MENUS_KEY, JSON.stringify(all));
  } catch { /* storage blocked or full */ }
};
const loadMenu = (id) => quad.menu(id).then((m) => { rememberMenu(id, m); return m; });
const seedMenu = (id) => {
  const key = `menu:${id}`;
  if (key in cache) return;
  const kept = rememberedMenus()[id];
  if (kept?.m?.vendor && Array.isArray(kept.m.items) && Date.now() - kept.at < MENUS_KEPT_FOR) keep(key, menuChecking(kept.m), kept.at);
};
const needMenu = (id) => { seedMenu(id); return need(`menu:${id}`, () => loadMenu(id)); };
const refreshMenu = (id) => { seedMenu(id); revalidate(`menu:${id}`, () => loadMenu(id), MENU_MAX_AGE, menuChecking); };
const menuAsked = {};
const prefetchMenus = (vendors) => setTimeout(() => {
  for (const v of vendors || []) {
    const key = `menu:${v.id}`;
    if (!v.id || (key in cache && !cache[key].v?.checking) || inflight[key] || Date.now() - (menuAsked[v.id] || 0) < MENU_MAX_AGE) continue;
    menuAsked[v.id] = Date.now();
    seedMenu(v.id);
    inflight[key] = loadMenu(v.id)
      .then((m) => keep(key, m), () => {})
      .finally(() => { delete inflight[key]; if (S.route === 'menu' && S.params.caf === v.id) render(); });
  }
}, 0);
/* Outlets are listed per campus, and which campus is only known once boot
   has read /campuses and /auth/me. Asking before that fetched the unscoped
   list, threw it away and asked again: one wasted round trip per visit.
   (Boot does ask early for the campus this browser used last time; see
   boot below.) */
const needVendors = () => {
  if (S.campuses === null) return null;
  if (cache.vendors?.ok && cache.vendors.v.campusId !== browseCampus()?.id) drop('vendors');
  return need('vendors', loadVendors);
};
/* Cafés open and close by the clock, so a page left open at 7:59 or 5:59
   must change without a reload. Once a minute the server is asked again
   (it computes the status in campus time); the page re-renders only when
   a café's status actually changed, or the open menu did. */
const refreshCafes = async ({ fresh: pastEdge = false, withMenu = true } = {}) => {
  if (document.hidden || S.sheet || S.campuses === null) return;
  /* The cart and checkout follow the café in the cart, asked past the edge. */
  if (['cart', 'checkout'].includes(S.route) && S.cart[0]?.vendorId) {
    try {
      const key = `cartcafe:${S.cart[0].vendorId}`;
      const v = (await quad.menu(S.cart[0].vendorId)).vendor;
      const moved = !cache[key]?.ok || cache[key].v.open_now !== v.open_now || cache[key].v.status?.line !== v.status?.line;
      keep(key, v);
      if (moved) render();
    } catch { /* offline: the next tick tries again */ }
    return;
  }
  if (!['home', 'cafes', 'welcome', 'menu'].includes(S.route)) return;
  try {
    const fresh = await loadVendors({ fresh: pastEdge });
    const sig = (r) => (r?.vendors || []).map((v) => `${v.id}:${v.open_now}:${v.status?.line}:${!!v.checking}`).join('|');
    const same = cache.vendors?.ok && sig(cache.vendors.v) === sig(fresh);
    keep('vendors', fresh);
    /* An open menu follows its prices and sold-out items, not only the café's hours. */
    let menuMoved = false;
    if (withMenu && S.route === 'menu' && S.params.caf) {
      const key = `menu:${S.params.caf}`;
      const menu = await loadMenu(S.params.caf);
      menuMoved = !cache[key]?.ok || !!cache[key].v.checking || JSON.stringify(cache[key].v.items) !== JSON.stringify(menu.items);
      /* The café's own status came with it, so the menu is kept, not dropped and asked again. */
      if (menuMoved || !same) keep(key, menu);
    }
    if (same && !menuMoved) return;
    render();
  } catch { /* offline: the next tick tries again */ }
};
/* Production has no live stream (it answers 204), so this poll is what moves an
   open page: every 10 s for the café list (an edge copy, max-age 5) and the
   cart's café; an open menu's items are compared once a minute, as before. */
const CAFE_POLL_MS = 10_000;
let cafeTick = 0;
setInterval(() => refreshCafes({ withMenu: ++cafeTick % 6 === 0 }), CAFE_POLL_MS);
/* The minute above is the fallback. When a stream is available, a change on the
   server asks for the same refresh straight away. */
let cafeNudge = null;
/* A change the server announced is asked for past the edge, so an administrator's
   Open or Closed shows at once instead of after the edge copy expires. */
followChanges('/live/stream', () => { clearTimeout(cafeNudge); cafeNudge = setTimeout(() => refreshCafes({ fresh: true }), 500); });
const CAMPUSES_KEY = 'echo.campuses';
/* Only which screen to draw first on the next visit (see boot); never trusted for access. */
const SIGNED_IN_KEY = 'echo.signed-in';
/* The campus list changes a few times a year. The copy this browser saw last is
   shown at once and replaced by the server's answer; whether a campus is open is
   checked again by the server at sign-in and at every order. */
const rememberCampuses = (list) => { try { localStorage.setItem(CAMPUSES_KEY, JSON.stringify(list)); } catch { /* storage blocked */ } };
const rememberedCampuses = () => { try { const l = JSON.parse(localStorage.getItem(CAMPUSES_KEY)); return Array.isArray(l) && l.length ? l : null; } catch { return null; } };
const loadCampuses = () => quad.campuses().then((r) => { S.campuses = r.campuses; rememberCampuses(r.campuses); render(); return r; });

function ScrSetup() {
  const p = myProfile();
  if (!p) return `<div class="screen no-nav narrow">${Loading('Loading your profile')}</div>`;
  const st = S.setup;
  const campuses = S.campuses || [];
  const chosen = st.campusId || p.campus?.id || '';
  const chosenCampus = campuses.find((c) => c.id === chosen);
  const college = campuses[0]?.collegeName?.replace(' - ', ' — ') || COLLEGE();
  const step = (n, title, done) => `<div class="row g2">
      <span class="avatar avatar-sm" style="width:24px;height:24px;font-size:.7rem;${done ? 'background:var(--accent);color:var(--text-on-rose)' : ''}">${done ? I.check : n}</span>
      <span class="t-label" style="color:var(--text)">${esc(title)}</span></div>`;
  return `<div class="screen no-nav narrow">
    ${TopBar('', { back: signedIn() && p.complete ? 'profile' : 'welcome' })}
    <form class="pad stack g5 enter" data-form="setup" style="padding-top:var(--s-2)">
      <div class="stack g2">
        ${Label('Almost done')}
        <h1 class="t-display">Set up your profile</h1>
        <p class="t-sm muted">Campus admin and your delivery partner use these details to reach you about an order.</p>
      </div>

      <div class="card card-pad stack g3">
        ${step(1, 'Student email', p.studentEmailVerified || p.verifiedByAdmin)}
        ${p.studentEmailVerified
          ? `<div class="row g2"><span class="t-sm" style="font-weight:var(--w-semibold);word-break:break-all">${esc(p.studentEmail)}</span>
               <span class="badge badge-open">${I.check} Verified</span></div>`
          : p.verifiedByAdmin
            ? `<p class="t-sm muted">Your student status was verified by campus admin.</p>`
            : `<p class="t-sm muted">Verify your university student email first.</p>
               <button class="btn btn-secondary btn-sm" type="button" data-act="go" data-route="verify" style="align-self:flex-start">Verify my student email</button>`}
      </div>

      <div class="card card-pad stack g3">
        ${step(2, 'Your name', !p.missing.includes('name'))}
        <div class="field"><label class="t-label" for="su-name">Full name</label>
          <input class="input" id="su-name" name="name" autocomplete="name" maxlength="80" required
                 value="${esc(st.name ?? p.name ?? '')}" placeholder="As it appears in university records">
          <p class="t-xs faint">This is the name your delivery partner sees.</p></div>
      </div>

      <div class="card card-pad stack g3">
        ${step(3, 'Your campus', !!chosen)}
        <div class="t-h3">${esc(college)}</div>
        ${campuses.length ? `<div class="stack g2" role="radiogroup" aria-label="Campus">
          ${campuses.map((c) => campusOption(c, {
            act: 'pickCampus', selected: c.id === chosen, openLabel: 'Available',
          })).join('')}
        </div>` : Loading('Loading campuses')}
        ${chosenCampus && !chosenCampus.available ? `<div class="campusnote">${Ico(I.clock, 18)}<p class="t-xs" style="color:var(--text-2)">
          <b>${esc(chosenCampus.message)}</b> ${BRAND} is not available at ${esc(chosenCampus.name)} yet, so you will not be able to order. You can still save it as your campus.</p></div>` : ''}
      </div>

      ${st.error ? `<p class="t-sm" role="alert" style="color:var(--danger)">${esc(st.error)}</p>` : ''}
      <button class="btn btn-primary btn-lg btn-block" type="submit">Save and continue</button>
    </form>
  </div>`;
}

/* The home and cafés screens for a campus where the service has not started. */
const ComingSoon = (c) => `
  <div class="card card-pad stack g3" style="text-align:left">
    <div class="t-label">${esc(COLLEGE())}</div>
    <div class="t-h1">${esc(c.name)}</div>
    <div class="campusnote">${Ico(I.clock, 18)}<div class="stack g1">
      <div class="t-h3">${esc(c.message || `Service coming soon for ${c.name}.`)}</div>
      <p class="t-xs" style="color:var(--text-2)">${BRAND} is not available on this campus yet. There are no cafés or deliveries here, and ordering is closed.</p></div></div>
    <button class="btn btn-secondary btn-sm" data-act="go" data-route="setup" style="align-self:flex-start">Change campus</button>
  </div>`;

/* ===================== STUDENT: home ==================================== */
const LIVE = ['confirmed', 'preparing', 'ready', 'assigned', 'picked_up'];

function ScrHome() {
  const vs = needVendors();
  const os = signedIn() ? need('orders', () => quad.orders({ scope: 'own' })) : null;
  const orders = os?.ok ? os.v.orders : [];
  const active = orders.filter((o) => LIVE.includes(o.state));
  const earlier = orders.filter((o) => o.state === 'delivered').slice(0, 2);
  const cafs = vs?.ok ? vs.v.vendors.map(cafVM) : [];
  const cfg = site();
  const f = cfg.features;

  /* Each block of the page by name. The published settings choose which are
     shown and in what order; what is IN a block is still live data, so a
     closed café shows as closed wherever it is placed. */
  const blocks = {
    featured: () => FeaturedBlock(cafs),
    banners: () => BannerBlock(),
    cafes: () => `<div class="stack g3">
        ${browseCampus() && !browseCampus().available ? ComingSoon(browseCampus()) : `
        <div class="between">${Label(`Cafés · ${browseCampus()?.name || 'Campus'}`)}<button class="t-xs" data-act="go" data-route="cafes" style="color:var(--accent-text);font-weight:var(--w-semibold)">See all</button></div>
        ${!vs ? Loading('Loading cafés') : !vs.ok ? Problem(vs.e)
          : cafs.length ? `<div class="ec-grid">${cafs.map(CafCard).join('')}</div>`
          : `<div class="empty"><div class="empty-art">${Ico(I.store, 34)}</div><div class="t-h2">No cafés yet.</div>
               <p class="t-sm muted">Outlets appear here as soon as campus admin adds them.</p></div>`}`}
      </div>`,
    ask: () => (campusOpen() && f.askEcho ? `<button class="tile row g3" data-act="go" data-route="ai" style="width:100%;text-align:left">
        ${AiMark()}
        <div class="grow"><div class="t-h3">Know what you want? Just type it.</div>
        <div class="t-xs muted">"2 cold coffee aur ek veg sandwich" — Ask ${BRAND} puts it together and shows the price.</div></div>${I.chev}</button>` : ''),
    reorder: () => (earlier.length ? `
      <div class="stack g3">
        ${Label('Order again')}
        <div class="stack g2">
          ${earlier.map((o) => {
            const c = cafs.find((x) => x.id === o.vendor_id) || cafVM({ id: o.vendor_id, name: o.vendor_name });
            return `<button class="tile row g3" data-act="menu" data-caf="${o.vendor_id}" style="width:100%;text-align:left">
              <div class="cafmark" style="width:38px;height:38px;border-radius:11px;font-size:.85rem;background:${c.markBg}">${esc(c.mark)}</div>
              <div class="grow"><div class="t-sm t-strong">${esc((o.items || []).map((i) => `${i.qty}× ${i.name}`).join(', '))}</div>
              <div class="t-xs muted">${esc(o.vendor_name)} · ${when(o.created_at)}</div></div>
              <span class="money t-sm">${money(o.total_paise)}</span>
            </button>`; }).join('')}
        </div>
      </div>` : ''),
    /* No 'pickup' block: the owner retired the self-pickup card from Home on
       3 Nov 2026. Self pickup is still chosen where an order is placed (the
       delivery-spot sheet and checkout). The key stays in the published
       settings so older versions still validate; it simply draws nothing. */
    deliver: () => (campusOpen() && f.deliverPromo && (!S.me?.partner || S.me.partner.status === 'left') ? DeliverBand() : ''),
  };

  return `<div class="screen">
    <div class="pad cb-wrap">
      ${CraveHero({ homeTitle: cfg.home.title, extra: campusOpen() ? `<div class="rh-spot">${LocLine()}</div>` : `<span class="t-sm t-strong">${esc(browseCampus().name)}</span>` })}
      ${campusOpen() ? CravingStrip(craveThumbs()) : ''}
      ${FeatureStrip()}
    </div>

    <div class="pad stack g5 enter">
      ${profileIncomplete() ? `<button class="tile row g3" data-act="go" data-route="setup" style="width:100%;text-align:left;background:var(--warn-bg);border-color:transparent">
        ${Ico(I.user, 22)}<div class="grow"><div class="t-h3">Finish setting up your profile</div>
        <div class="t-xs muted">Add ${esc(myProfile().missing.map((m) => ({ name: 'your name', student_email: 'your student email', contact_phone: 'a contact number', campus: 'your campus' })[m]).join(', '))} to start ordering.</div></div>${I.chev}</button>` : ''}
      ${active.length ? `<div class="livegrid">${active.map(ActiveOrderCard).join('')}</div>` : ''}

      ${cfg.home.sections.filter((s) => s.visible && blocks[s.key]).map((s) => blocks[s.key]()).filter(Boolean).join('\n      ')}
    </div>
  </div>`;
}

/* Featured cafés and dishes, as the published settings name them. A café is
   shown only if /vendors lists it for this campus (active, not archived); a
   dish only if the server resolved it to an active row of such a café. The
   price is the menu's own; ordering still goes through the menu. */
function FeaturedBlock(cafs) {
  const cfg = site().featured;
  const shown = cfg.cafeIds.map((id) => cafs.find((c) => c.id === id)).filter(Boolean);
  const here = new Set(cafs.map((c) => c.id));
  const dishes = (SITE.featuredItems || []).filter((d) => here.has(d.vendorId));
  if (!shown.length && !dishes.length) return '';
  return `<div class="stack g3 featured-block">
    ${Label(cfg.heading)}
    ${shown.length ? `<div class="ec-grid">${shown.map(CafCard).join('')}</div>` : ''}
    ${dishes.length ? PicksBlock(cafs, '', false) : ''}
  </div>`;
}

function BannerBlock() {
  const list = liveBanners(site());
  if (!list.length) return '';
  return `<div class="banner-row">${list.map((b) => `
    <div class="tile site-banner${b.imageAsset ? ' has-img' : ''}">
      ${b.imageAsset ? `<img class="site-banner-img" src="${esc(assetUrl(b.imageAsset))}" alt="" loading="lazy" decoding="async" data-fallback="hide">` : ''}
      <div class="stack g1 grow">
        <div class="t-h3">${esc(b.title)}</div>
        ${b.body ? `<div class="t-xs muted">${esc(b.body)}</div>` : ''}
      </div>
      ${b.link && b.linkLabel ? SiteLink(b.link, b.linkLabel, 'btn btn-secondary btn-sm') : ''}
    </div>`).join('')}</div>`;
}

/* A link from the published settings: an internal screen becomes the same
   button every other screen link is; anything else is an https:/mailto:
   address the server already checked, opened in a new tab. */
function SiteLink(link, label, cls) {
  const l = linkAttrs(link);
  if (!l) return '';
  if (!l.internal) return `<a class="${cls}" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  if (l.route === 'menu') return `<button class="${cls}" data-act="menu" data-caf="${esc(l.id)}">${esc(label)}</button>`;
  return `<button class="${cls}" data-act="go" data-route="${esc(l.route)}">${esc(label)}</button>`;
}

/* The announcement bar, when one is published and switched on. */
function AnnounceBar() {
  const a = site().announcement;
  if (!a.enabled || !a.text) return '';
  return `<div class="site-announce tone-${esc(a.tone)}" role="status">
    <span>${esc(a.text)}</span>${a.link && a.linkLabel ? SiteLink(a.link, a.linkLabel, 'announce-link') : ''}
  </div>`;
}

/* The footer: the campus line, then the published text, links and contact. */
function SiteFooter() {
  const ft = site().footer;
  const links = [
    ...ft.links.map((l) => SiteLink(l.link, l.label, 'foot-link')),
    ft.supportLink ? SiteLink(ft.supportLink, 'Help', 'foot-link') : '',
    ft.contactEmail ? `<a class="foot-link" href="mailto:${esc(ft.contactEmail)}">${esc(ft.contactEmail)}</a>` : '',
    ft.contactPhone ? `<a class="foot-link" href="tel:${esc(ft.contactPhone.replace(/[^+0-9]/g, ''))}">${esc(ft.contactPhone)}</a>` : '',
  ].filter(Boolean);
  return `<footer class="site-foot">${BrandLogo({ size: 22, foot: true })} ${BRAND} · ${esc(campusLabel())}${ft.text ? ` · ${esc(ft.text)}` : ''}${site().features.deliverPromo ? ` ·
        <button class="foot-link" data-act="go" data-route="deliver">Deliver with ${BRAND}</button>` : ''}${links.length ? `
        <span class="foot-links">${links.join('<span class="meta-sep" aria-hidden="true"> · </span>')}</span>` : ''}</footer>`;
}

/* The published logo when there is one, otherwise the approved artwork. */
function BrandLogo({ size = 40, foot = false } = {}) {
  const id = site().brand.logoAsset;
  if (id) return `<img class="brand-logo brand-logo-custom${foot ? ' brand-logo-foot' : ''}" src="${esc(assetUrl(id))}" alt="${foot ? '' : BRAND}" height="${size}" decoding="async">`;
  return foot ? logo({ size, alt: '', className: 'brand-logo brand-logo-foot' }) : lockup({ height: size });
}

/* The payment's own state, as the server reports it. Paid only means the
   provider confirmed it; there is no cash state to show. */
const PAY_LABEL = { created: 'Payment pending', pending: 'Payment pending', paid: 'Paid online',
  failed: 'Payment failed', cancelled: 'Payment cancelled', refunded: 'Refunded' };

const ORDER_LABEL = {
  draft: 'Draft', awaiting_payment: 'Awaiting payment', confirmed: 'Order confirmed',
  preparing: 'Preparing', ready: 'Ready', assigned: 'Partner assigned',
  picked_up: 'On the way', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded',
};

function stagesFor(fulfilment) {
  return fulfilment === 'pickup'
    ? [['confirmed', 'Order confirmed', 'Payment confirmed · sent to the counter'],
       ['preparing', 'Preparing', 'On the counter now'],
       ['ready', 'Ready for pickup', 'Collect from the counter'],
       ['delivered', 'Collected', 'Enjoy your meal']]
    : [['confirmed', 'Order confirmed', 'Payment confirmed · sent to the counter'],
       ['preparing', 'Preparing', 'On the counter now'],
       ['ready', 'Ready', 'Packed and waiting'],
       ['assigned', 'Partner assigned', 'A campus partner is picking it up'],
       ['picked_up', 'On the way', 'Collected from the counter with its code'],
       ['delivered', 'Delivered', 'Enjoy your meal']];
}

function ActiveOrderCard(o) {
  const stages = stagesFor(o.fulfilment);
  const idx = Math.max(0, stages.findIndex(([s]) => s === o.state));
  return `<button class="card card-raise card-pad stack g3" data-act="track" data-id="${o.id}" style="width:100%;text-align:left;background:var(--surface-ink);color:var(--text-on-ink);border:0">
    <div class="between">
      <span class="badge" style="background:rgba(255,255,255,.14);color:var(--text-on-ink)"><i class="dot dot-live"></i>Live order</span>
      <span class="code t-xs" style="opacity:.7">#${esc(o.code)}</span>
    </div>
    <div class="t-h2">${esc(stages[idx][1])}</div>
    <div class="t-xs" style="opacity:.72">${esc(o.vendor_name)} → ${o.fulfilment === 'delivery' ? 'Campus delivery' : 'Self pickup'}</div>
    <div class="row g1" style="margin-top:2px">
      ${stages.map((_, i) => `<i style="height:3px;flex:1;border-radius:2px;background:${i <= idx ? 'var(--accent)' : 'rgba(255,255,255,.2)'}"></i>`).join('')}
    </div>
  </button>`;
}

/* ===================== STUDENT: cafés + menu ============================ */
function ScrCafes() {
  const vs = needVendors();
  if (vs?.ok) prefetchMenus(vs.v.vendors);
  const cafs = vs?.ok ? vs.v.vendors.map(cafVM) : [];
  const open = cafs.filter((c) => c.open).length;
  const campus = browseCampus();
  if (campus && !campus.available) {
    return `<div class="screen">${TopBar('Campus cafés')}<div class="pad stack g4 enter">${ComingSoon(campus)}</div></div>`;
  }
  /* Redesign (Dec 2026): hero with live stats, an All / Open now filter,
     a responsive card grid, then how campus delivery works. */
  const filter = S.cafFilter === 'open' ? 'open' : 'all';
  const shown = filter === 'open' ? cafs.filter((c) => c.open) : cafs;
  const preps = cafs.map((c) => c.prep_minutes).filter(Boolean);
  const avgPrep = preps.length ? Math.round(preps.reduce((a, b) => a + b, 0) / preps.length) : null;
  const stat = (ico, v, l) => `<div class="ec-stat"><span class="ec-stat-ico">${ico}</span><div class="ec-stat-v">${v}</div><div class="ec-stat-l">${l}</div></div>`;
  /* This page's own campus banner (the home hero picture stays on Home). */
  const bg = chosenBrand()?.cafesBackdrop || null;
  const step = (n, ico, t, d) => `<div class="ec-step"><div class="ec-step-ico">${Ico(ico, 22)}</div>
      <div class="ec-step-n">Step ${n}</div><div class="ec-step-t">${t}</div><p class="ec-step-d">${d}</p></div>`;
  return `<div class="screen">
    <div class="pad enter">
      <header class="ec-hero${bg ? ' has-backdrop' : ''}">
        ${bg ? `<img class="rh-backdrop" src="${esc(bg.src)}"${bg.srcset ? ` srcset="${esc(bg.srcset)}" sizes="100vw"` : ''} alt="" style="object-position:${esc(bg.position || '70% 40%')}" decoding="async">` : ''}
        <div class="ec-hero-copy">
          <div class="ec-hero-kicker">${Ico(I.pin, 14)}${esc(chosenBrand()?.label || campus?.name || 'Campus')}</div>
          <h1 class="ec-hero-title">Campus cafés</h1>
          <p class="ec-hero-sub">${S.fulfilment === 'pickup' ? 'Order ahead and pick up from the counter.' : 'Order from any café on campus. A fellow student brings it to your spot.'}</p>
        </div>
        ${vs?.ok ? `<div class="ec-stats">
          ${stat(Ico(I.store, 26), cafs.length, cafs.length === 1 ? 'Café' : 'Cafés')}
          ${stat('<i class="ec-dot" aria-hidden="true"></i>', vs.v.checking ? '…' : open, 'Open now')}
          ${stat(Ico(I.clock, 26), avgPrep ? `~${avgPrep} min` : '—', 'Avg. prep')}
        </div>` : ''}
      </header>
    </div>
    <div class="pad stack g5 enter">
      ${vs?.ok && cafs.length ? `<div class="ec-toolbar">
        <div class="ec-seg" role="tablist">
          <button role="tab" aria-selected="${filter === 'all'}" data-act="caffilter" data-f="all">All cafés (${cafs.length})</button>
          <button role="tab" aria-selected="${filter === 'open'}" data-act="caffilter" data-f="open">Open now (${open})</button>
        </div>
      </div>` : ''}
      <div class="ec-layout"><div class="ec-main">
      ${!vs ? Loading('Loading cafés') : !vs.ok ? Problem(vs.e)
        : shown.length ? `<div class="ec-grid">${shown.map((c) => CafCard(c, { storefront: true })).join('')}</div>`
        : cafs.length ? `<div class="empty"><div class="empty-art">${Ico(I.clock, 34)}</div><div class="t-h2">No café is open right now.</div>
             <p class="t-sm muted">You can still look through every menu.</p>
             <button class="btn btn-secondary btn-sm" data-act="caffilter" data-f="all" style="margin-top:12px">Show all cafés</button></div>`
        : `<div class="empty"><div class="empty-art">${Ico(I.store, 34)}</div><div class="t-h2">No cafés yet.</div>
             <p class="t-sm muted">Outlets appear here as soon as campus admin adds them.</p></div>`}
      </div>
      <section class="ec-how">
        <div class="ec-how-head"><div class="ec-how-kicker">How it works</div><h2 class="ec-how-title">Campus food in three steps</h2></div>
        <div class="ec-steps">
          ${step(1, I.store, 'Pick a café', 'Browse live menus with real prices. The full total shows before you pay.')}
          ${step(2, I.bike, 'A student brings it', 'A verified student heading your way collects it from the counter with a code.')}
          ${step(3, I.pin, 'Get it at your spot', 'Library, hostel block or lecture hall: hand-over is confirmed with your code.')}
        </div>
      </section>
      </div>
    </div>
  </div>`;
}

function ScrMenu() {
  const id = S.params.caf;
  const r = needMenu(id);
  if (!r) return `<div class="screen">${TopBar('', { back: 'cafes' })}${Loading('Loading menu')}</div>`;
  if (!r.ok) return `<div class="screen">${TopBar('', { back: 'cafes' })}${Problem(r.e)}<div class="pad" style="text-align:center"><button class="btn btn-primary" data-act="menuRetry">Try again</button></div></div>`;
  const c = cafVM(r.v.vendor);
  const items = r.v.items || [];
  const cats = [...new Set(items.map(sectionFor))];
  const count = cartCount();
  /* The header shows the café's storefront picture when there is one. */
  const sf = cafeStorefront(c.slug);
  const photo = !!sf || hasCafPhoto(c);
  return `<div class="screen ee-menu">
    <!-- The café's photo sits behind a wash of the page colour, so the name
         and status keep full contrast in both themes. -->
    <div class="ee-menuhero${photo ? ' has-photo' : ''}" style="--hero-tint:${c.heroBg}">
      ${sf ? `<div class="cafphoto ee-menuhero-bg"><img src="${esc(sf.src)}" alt="${esc(sf.alt)}" width="${sf.width}" height="${sf.height}" style="object-position:${esc(sf.headerPosition)}" decoding="async" fetchpriority="high" data-fallback></div>`
        : photo ? CafPhoto(c, { slot: 3, sizes: [100, 100, 100], eager: true, cls: 'cafphoto ee-menuhero-bg' }) : ''}
      <div class="ee-menuhero-in">
        <div class="ee-menuhero-text">
          <button class="ee-back" data-act="go" data-route="cafes" aria-label="Back to all cafés">${I.back}<span>All cafés</span></button>
          <div class="row g3">
            ${photo ? '' : `<div class="cafmark" style="background:${c.markBg}">${esc(c.mark)}</div>`}
            <div class="grow">
              <h1 class="ee-display ee-display-md">${esc(c.name)}</h1>
              <div class="t-xs" style="color:var(--text-2)">${esc(c.kind || 'Campus outlet')}</div>
            </div>
          </div>
          <div class="cafhero-status">${StatusPill(c.open)}<span>${esc(c.statusDetail)}</span></div>
          ${CafFacts(c, 'cafhero-facts')}
        </div>
        ${!c.open ? `<div class="campusnote ee-closednote">${Ico(I.clock, 18)}<p class="t-xs">${esc(c.name)}: ${esc(c.statusLine)}. You can look through the menu, but not order.</p></div>` : ''}
      </div>
    </div>

    <div class="pad ee-menu-layout">
    ${cats.length > 1 ? `<nav class="chiprow ee-catrail" aria-label="Menu sections">
      ${cats.map((cat, i) => `<button class="chip" data-act="jumpcat" data-cat="${i}" ${i === 0 ? 'aria-pressed="true"' : ''}><span>${esc(cat)}</span><span class="ee-catcount">${items.filter((m) => sectionFor(m) === cat).length}</span></button>`).join('')}
    </nav>` : '<div class="ee-catrail-empty"></div>'}
    <div class="stack g5 ee-menu-main">
      ${items.length ? `<div class="ee-menu-tools">
        <label class="ee-menu-search">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input type="search" class="ee-menu-search-in" data-menu-search placeholder="Search dishes in ${esc(c.name)}…" value="${esc(S.menuQuery || '')}" aria-label="Search dishes">
        </label>
        <div class="ee-veg-pills" role="group" aria-label="Dietary filter">
          <button type="button" class="chip" data-act="menuVeg" data-veg="all" aria-pressed="${(S.menuVeg || 'all') === 'all'}">All</button>
          <button type="button" class="chip" data-act="menuVeg" data-veg="veg" aria-pressed="${S.menuVeg === 'veg'}"><span class="ee-dot-veg"></span>Veg</button>
          <button type="button" class="chip" data-act="menuVeg" data-veg="nonveg" aria-pressed="${S.menuVeg === 'nonveg'}"><span class="ee-dot-nonveg"></span>Non-veg</button>
        </div>
      </div>
      <div class="empty ee-menu-empty" id="menu-no-match" hidden>
        <div class="t-h2">No dishes match</div>
        <p class="t-sm muted">Try a different keyword or clear the dietary filter.</p>
        <button type="button" class="btn btn-secondary btn-sm" data-act="menuClear" style="margin-top:10px">Clear filters</button>
      </div>` : ''}
      ${items.length ? cats.map((cat, i) => {
        /* Every section gets the same heading, in both cafés: a real heading
           (h2) a screen reader can jump between, with how many dishes follow. */
        const inCat = items.filter((m) => sectionFor(m) === cat);
        return `
        <section class="menusec" id="cat-${i}" aria-labelledby="cat-${i}-h">
          <h2 class="menucat" id="cat-${i}-h"><span class="menucat-name">${esc(cat)}</span>
            <span class="menucat-count">${inCat.length} ${inCat.length === 1 ? 'item' : 'items'}</span></h2>
          <div class="menugrid">${inCat.map((m) => ItemRow(m, c)).join('')}</div>
        </section>`;
      }).join('')
        : `<div class="empty"><div class="empty-art">${Ico(I.plate, 34)}</div><div class="t-h2">No menu published yet.</div>
             <p class="t-sm muted">${esc(c.name)} has not added any items. Check back later.</p></div>`}
      ${c.hours?.week ? `<details class="card card-pad ee-hours" aria-label="Opening hours"><summary>${Label('Full hours')}</summary>
        <div class="stack g1" style="margin-top:var(--s-2)">${c.hours.week.map((d) => `<div class="between t-xs"><span>${esc(d.day)}</span><span class="${d.open ? '' : 'muted'}">${esc(d.open ? d.hours : 'Closed')}</span></div>`).join('')}</div></details>` : ''}
    </div>
    <aside class="only-lg ee-menu-cart">${CartSummary()}</aside>
    </div>

    ${items.length ? MenuDock(c, count) : count ? CartBar() : ''}
  </div>`;
}

/* The menu's bottom dock: search, the dietary filter and the cart, always in
   reach while scrolling. It reuses the same inputs and actions as the
   controls at the top of the menu. */
const MenuDock = (c, count) => `<div class="ee-menudock" role="region" aria-label="Menu tools">
    <label class="ee-dock-search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
      <input type="search" data-menu-search placeholder="Search ${esc(c.name)}" value="${esc(S.menuQuery || '')}" aria-label="Search dishes"></label>
    <div class="ee-dock-veg" role="group" aria-label="Dietary filter">
      <button type="button" data-act="menuVeg" data-veg="all" aria-pressed="${(S.menuVeg || 'all') === 'all'}">All</button>
      <button type="button" data-act="menuVeg" data-veg="veg" aria-pressed="${S.menuVeg === 'veg'}" aria-label="Veg"><span class="ee-dot-veg"></span><span class="ee-dock-lbl">Veg</span></button>
      <button type="button" data-act="menuVeg" data-veg="nonveg" aria-pressed="${S.menuVeg === 'nonveg'}" aria-label="Non-veg"><span class="ee-dot-nonveg"></span><span class="ee-dock-lbl">Non-veg</span></button>
    </div>
    <button type="button" class="ee-dock-cart${count ? ' has-items' : ''}" data-act="go" data-route="cart" aria-label="${count ? `View cart, ${count} item${count === 1 ? '' : 's'}, ${money(cartSubtotal())}` : 'Cart is empty'}">
      ${Ico(I.cart, 22)}${count ? `<span class="ee-dock-count">${count}</span>` : ''}
    </button>
  </div>`;

/* ===================== STUDENT: cart / checkout ========================= */
function ScrCart() {
  if (!S.cart.length) {
    return `<div class="screen">${TopBar('Your cart', { back: 'home' })}
      <div class="empty">
        <div class="empty-art">${Ico(I.cart, 34)}</div>
        <div class="t-h2">Nothing here yet.</div>
        <p class="t-sm muted">Pick a café, or type your order in Ask ${BRAND}.</p>
        <div class="row g2" style="margin-top:8px">
          <button class="btn btn-secondary btn-sm" data-act="go" data-route="cafes">Browse cafés</button>
          <button class="btn btn-primary btn-sm" data-act="go" data-route="ai">Ask ${BRAND}</button>
        </div>
      </div></div>`;
  }
  const vendorId = S.cart[0].vendorId;
  const vendorName = S.cart[0].vendorName;
  const avail = cartAvailability(cartCafe());
  return `<div class="screen">
    <header class="pad ee-pagehead ee-pagehead-sm">
      <button class="ee-back" data-act="menu" data-route="menu" aria-label="Back">${I.back}<span>Back to ${esc(vendorName)}</span></button>
      <h1 class="ee-display ee-display-md">${S.fulfilment === 'delivery' ? 'Where should it find you?' : 'Your cart'}</h1>
    </header>
    <div class="pad site-split ee-ticket-split enter">
    <div class="stack g4">
      ${CartClosedNotice(avail)}
      <div class="card card-pad stack g3">
        ${S.cart.map((l, i) => `
          <div class="row g3">
            ${l.veg === null || l.veg === undefined ? '' : VegMark(l.veg)}
            <div class="grow">
              <div class="t-h3">${esc(l.name)}</div>
              <div class="t-xs muted">${money(l.pricePaise)} each</div>
            </div>
            <div class="qty"><button data-act="bump" data-i="${i}" data-d="-1" aria-label="Remove one">−</button><span>${l.qty}</span><button data-act="bump" data-i="${i}" data-d="1" aria-label="Add one">+</button></div>
            <span class="money t-sm" style="min-width:56px;text-align:right">${money(l.pricePaise * l.qty)}</span>
          </div>`).join('')}
        <button class="btn btn-ghost btn-sm" data-act="menu" data-caf="${vendorId}" style="align-self:flex-start;padding-inline:0;color:var(--accent-text)">+ Add more from ${esc(vendorName)}</button>
      </div>

      <div class="stack g2">
        ${Label('How do you want it?')}
        <div class="row g3">
          <button class="loccard grow" data-act="setfulfil" data-f="delivery" ${S.fulfilment === 'delivery' ? 'aria-pressed="true"' : ''}>
            <span class="glyph">${Ico(I.bike, 22)}</span><span class="t-h3">Delivery</span>
            <span class="t-xs muted">Brought to you on campus</span>
          </button>
          <button class="loccard grow" data-act="setfulfil" data-f="pickup" ${S.fulfilment === 'pickup' ? 'aria-pressed="true"' : ''}>
            <span class="glyph">${Ico(I.bag, 22)}</span><span class="t-h3">Self pickup</span>
            <span class="t-xs muted">Collect at the counter</span>
          </button>
        </div>
      </div>

      ${FulfilTile(vendorName, 'Change')}
    </div>
    <aside class="stack g4 ee-ticket">
      ${Bill()}
      <div class="actionbar">
        <button class="btn btn-primary btn-lg btn-block" data-act="go" data-route="checkout"
          ${avail.blocked || (S.fulfilment === 'delivery' && !S.destination) ? 'disabled' : ''}>
          ${avail.blocked ? 'Ordering unavailable'
            : S.fulfilment === 'delivery' && !S.destination ? 'Choose where to deliver' : `Continue · ${money(cartSubtotal())} + fees`}</button>
      </div>
    </aside>
    </div>
  </div>`;
}

/* The live answer for the café whose items are in the cart, from its menu
   endpoint (never kept at the edge). Asked again when it is over 10 s old and
   whenever the server announces a change (refreshCafes). */
const CART_CAFE_MAX_AGE = 10_000;
function cartCafe() {
  const id = S.cart[0]?.vendorId;
  if (!id) return null;
  const key = `cartcafe:${id}`;
  const load = () => quad.menu(id).then((m) => m.vendor);
  /* Only when the answer is old: revalidate() always asks and then re-renders,
     so calling it on every render would loop. */
  if (cache[key]?.ok && Date.now() - fetchedAt[key] > CART_CAFE_MAX_AGE) revalidate(key, load, Infinity);
  const r = need(key, load);
  return r?.ok ? r.v : null;
}
const CartClosedNotice = (a) => a.blocked ? `
  <div class="campusnote is-warn" role="alert">${Ico(I.warn, 18)}<div class="stack g1">
    <p class="t-sm t-strong">${esc(a.title)}</p>
    <p class="t-xs" style="color:var(--text-2)">${esc(a.detail)}</p></div></div>` : '';

const FulfilTile = (vendorName, cta) => S.fulfilment === 'delivery' ? `
  <button class="tile row g3 desttile ${S.destination ? '' : 'is-empty'}" data-act="sheet" data-sheet="location" style="width:100%;text-align:left">
    ${Ico(I.pin, 22)}
    <div class="grow"><div class="t-label">Deliver to</div>
    <div class="t-h3">${S.destination ? esc(S.destination.name) : 'Choose your spot on the campus map'}</div>
    ${S.destination ? `<div class="t-xs muted">${esc(S.destination.spot
      ? `Pinned on the map · ${S.destination.path}` : S.destination.path || '')}</div>`
      : '<div class="t-xs muted">Grounds, lawns, sitting areas, outside any block</div>'}</div>
    <span class="t-xs" style="color:var(--accent-text);font-weight:var(--w-semibold)">${cta}</span>
  </button>` : `
  <div class="tile row g3">
    ${Ico(I.bag, 22)}
    <div class="grow"><div class="t-label">Collect from</div>
    <div class="t-h3">${esc(vendorName)}</div></div>
  </div>`;

/* The item total is indicative: the server prices the order from the live
   menu, and delivery fee and total come from its pricing policy. */
/* The fees ECHO ECHO charges, read from the server's live pricing policy so
   this screen can never quote a number the server would not charge. It is
   still indicative: the order is priced again, from the menu, when it is
   placed. */
const fees = () => S.pricing || null;

const Bill = () => {
  const f = fees();
  const sub2 = cartSubtotal();
  const delivering = S.fulfilment === 'delivery';
  const deliveryFee = f && delivering ? f.deliveryFeePaise : 0;
  const platformFee = f ? f.platformFeeFlatPaise : null;
  const total = f ? sub2 + (platformFee || 0) + deliveryFee : null;
  return `
  <div class="card card-pad stack g2 ee-bill">
    <div class="between"><span class="ee-ticket-h">Your ticket</span>${S.cart[0] ? `<span class="t-xs ee-ticket-sub">${esc(S.cart[0].vendorName)}</span>` : ''}</div>
    ${S.cart.map((l) => `<div class="between t-sm ee-ticket-line"><span>${l.qty} × ${esc(l.name)}</span><span class="money t-sm">${money(l.pricePaise * l.qty)}</span></div>`).join('')}
    <hr class="dashline" style="margin-block:4px">
    <div class="between t-sm"><span class="muted">Food</span><span class="money t-sm">${money(sub2)}</span></div>
    ${platformFee === null ? '' : `
      <div class="between t-sm"><span class="muted">Platform fee</span><span class="money t-sm">${money(platformFee)}</span></div>
      <p class="t-xs faint" style="margin-top:-4px">One flat fee per order, the same whatever you order. It keeps ${BRAND} running.</p>`}
    ${delivering
      ? `<div class="between t-sm"><span class="muted">Campus delivery</span><span class="money t-sm">${f ? money(deliveryFee) : 'Set by the server'}</span></div>`
      : `<div class="between t-sm"><span class="muted">Self pickup</span><span class="t-sm muted">No delivery fee</span></div>`}
    <hr class="dashline" style="margin-block:4px">
    <div class="between"><span class="t-h3">Total</span>
      <span class="money t-h3">${total === null ? 'Confirmed before you pay' : money(total)}</span></div>
    <p class="t-xs faint">${BRAND}'s server prices the order from the live menu when you place it, and freezes
      those prices onto it. The total you are charged is the one it works out.</p>
  </div>`;
};

/* ===================== the campus address ==============================
   How the student describes their door. It is text they typed and proves
   nothing about where they are: the delivery spot (a confirmed campus place)
   and the on-campus check decide that, on the server. The block list is the
   campus's known blocks; a block that is not listed can be typed. */
const OTHER_BLOCK = '__other';
const addrFromSaved = (a) => ({
  label: a?.label || '',
  blockId: a?.blockListed ? a.blockId : a?.block ? OTHER_BLOCK : '',
  blockText: a?.blockListed ? '' : (a?.block || ''),
  floor: a?.floor || '', room: a?.room || '', landmark: a?.landmark || '', instructions: a?.instructions || '',
  inBuilding: Boolean(a?.block || a?.floor || a?.room),
});
const addrPayload = (st) => ({
  label: st.label || undefined,
  blockId: st.blockId && st.blockId !== OTHER_BLOCK ? st.blockId : undefined,
  blockText: st.blockId === OTHER_BLOCK ? (st.blockText || undefined) : undefined,
  floor: st.floor || undefined, room: st.room || undefined,
  landmark: st.landmark || undefined, instructions: st.instructions || undefined,
});
const hasAddr = (st) => Object.values(addrPayload(st)).some(Boolean);
const addrLine = (a) => [a?.block, a?.floor && `Floor ${a.floor}`, a?.room && `Room ${a.room}`].filter(Boolean).join(' · ');
const savedPlacesLine = () => {
  const r = need('places', () => quad.places());
  const n = r?.ok ? r.v.places.length : 0;
  return n ? r.v.places.slice(0, 3).map((p) => p.label).join(' · ') + (n > 3 ? ` +${n - 3}` : '') : '';
};

/* What students most often call a spot with no postal address. A chip only
   fills the name; anything can be typed instead. */
const PLACE_LABELS = ['Ground', 'Sitting area', 'Lawn', 'Library', 'Academic block', 'Hostel', 'Cafeteria', 'Main gate'];

/* The words that help a partner find a pinned spot. Nothing here is required
   and nothing here is a location: the pin decides where the order goes.
   Block, floor and room appear only for a spot inside a building. */
function SpotDetails(st, key, { intro = true } = {}) {
  const attr = (name) => `data-${key}="${name}"`;
  const id = (name) => `${key}-${name}`;
  const building = st.inBuilding || st.blockId || st.floor || st.room;
  return `
    <div class="field">
      <label class="t-label" for="${id('label')}">What is this spot? <span class="faint">(optional)</span></label>
      <div class="chips chips-wrap" role="group" aria-label="Common spots">
        ${PLACE_LABELS.map((l) => `<button type="button" class="chip" data-act="pickLabel" data-key="${key}" data-label="${esc(l)}"
          aria-pressed="${st.label === l}">${esc(l)}</button>`).join('')}
      </div>
      <input class="input" id="${id('label')}" ${attr('label')} maxlength="40" autocomplete="off"
             placeholder="Or type a name, e.g. Main ground" value="${esc(st.label || '')}">
    </div>
    <div class="field">
      <label class="t-label" for="${id('landmark')}">Nearby landmark <span class="faint">(optional)</span></label>
      <input class="input" id="${id('landmark')}" ${attr('landmark')} maxlength="120" autocomplete="off"
             placeholder="Library ke entrance ke saamne" value="${esc(st.landmark || '')}">
    </div>
    <div class="field">
      <label class="t-label" for="${id('instructions')}">Instructions for your partner <span class="faint">(optional)</span></label>
      <textarea class="input" id="${id('instructions')}" ${attr('instructions')} maxlength="300" rows="2"
             placeholder="Ground ke centre mein, main pathway ke paas. Call when you arrive.">${esc(st.instructions || '')}</textarea>
    </div>
    ${building ? AddressFields(st, key) : `<button type="button" class="btn btn-ghost btn-sm linkish" data-act="inBuilding" data-key="${key}">
      + Inside a building? Add block, floor or room</button>`}
    ${intro ? `<p class="t-xs faint">Only the pin decides where your order goes. These words help your partner find you;
      a floor or room is never required.</p>` : ''}`;
}

/* Block, floor and room: for a spot inside a building only. */
function AddressFields(st, key) {
  const b = need('blocks', () => quad.campusBlocks());
  const blocks = b?.ok ? b.v.blocks : [];
  const attr = (name) => `data-${key}="${name}"`;
  const id = (name) => `${key}-${name}`;
  return `
    <div class="field">
      <label class="t-label" for="${id('block')}">Block or building <span class="faint">(optional)</span></label>
      <select class="input" id="${id('block')}" ${attr('blockId')}>
        <option value="" ${!st.blockId ? 'selected' : ''}>Choose your block</option>
        ${blocks.map((x) => `<option value="${x.id}" ${st.blockId === x.id ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}
        <option value="${OTHER_BLOCK}" ${st.blockId === OTHER_BLOCK ? 'selected' : ''}>My block is not listed</option>
      </select>
    </div>
    ${st.blockId === OTHER_BLOCK ? `<div class="field">
      <label class="t-label" for="${id('blockText')}">Your block or building</label>
      <input class="input" id="${id('blockText')}" ${attr('blockText')} maxlength="40" placeholder="As it is written on the building" value="${esc(st.blockText || '')}">
    </div>` : ''}
    <div class="segrow">
      <div class="field">
        <label class="t-label" for="${id('floor')}">Floor <span class="faint">(optional)</span></label>
        <input class="input" id="${id('floor')}" ${attr('floor')} maxlength="20" placeholder="2" value="${esc(st.floor || '')}">
      </div>
      <div class="field">
        <label class="t-label" for="${id('room')}">Room <span class="faint">(optional)</span></label>
        <input class="input" id="${id('room')}" ${attr('room')} maxlength="20" placeholder="17" value="${esc(st.room || '')}">
      </div>
    </div>`;
}

/* A saved place as a row: its name, its words, and what can be done with it. */
const PlaceRow = (p, { act = 'editPlace', cta = 'Edit' } = {}) => `
  <div class="placerow">
    <span class="placerow-ico">${Ico(I.pin, 18)}</span>
    <div class="grow">
      <div class="t-h3">${esc(p.label)}</div>
      <div class="t-xs muted">${esc([p.landmark && `near ${p.landmark}`, addrLine(p)].filter(Boolean).join(' · ') || 'Pinned on the campus map')}</div>
    </div>
    <button class="btn btn-ghost btn-sm" data-act="${act}" data-id="${p.id}">${cta}</button>
  </div>`;

/* Account → Saved places: pins with names, plus the default details that
   prefill checkout (the pre-October one-row address, kept as it was). */
function ScrAddress() {
  const top = TopBar('Saved places', { back: 'profile' });
  const pl = need('places', () => quad.places());
  const r = need('addr', () => quad.myAddress());
  if (!r) return `<div class="screen">${top}${Loading('Loading your address')}</div>`;
  if (!r.ok) return `<div class="screen">${top}${Problem(r.e)}</div>`;
  if (!S.addr) S.addr = addrFromSaved(r.v.address);
  const saved = r.v.address;
  const campusName = S.me?.profile?.campus?.name || saved?.campus || 'Your campus';
  const places = pl?.ok ? pl.v.places : [];
  return `<div class="screen">
    ${top}
    <div class="pad site-split enter">
    <div class="stack g4">
      <div class="card card-pad stack g3">
        <div class="between">${Label('Your places')}<span class="t-xs faint">${esc(campusName)}</span></div>
        ${!pl ? Loading('Loading your places') : !pl.ok ? Problem(pl.e) : places.length
          ? `<div class="stack g1">${places.map((p) => PlaceRow(p)).join('')}</div>`
          : `<p class="t-sm muted">No saved places yet. Save the spots you order to most: the ground, your
              sitting area, your block. Each one keeps its exact pin on the map.</p>`}
        <button class="btn btn-secondary btn-sm" data-act="newPlace" style="align-self:flex-start">+ Add a place</button>
      </div>
      <div class="card card-pad stack g3">
        ${Label('Default delivery details')}
        <p class="t-xs muted">Filled in at checkout when you have not chosen a saved place.</p>
        ${SpotDetails(S.addr, 'addr', { intro: false })}
        <div class="row g2">
          <button class="btn btn-primary btn-sm" data-act="saveAddress" ${hasAddr(S.addr) ? '' : 'disabled'}>Save details</button>
          ${saved ? '<button class="btn btn-ghost btn-sm" data-act="deleteAddress">Remove</button>' : ''}
        </div>
      </div>
    </div>
    <aside class="stack g4">
      <div class="campusnote">${Ico(I.pin, 18)}<p class="t-xs" style="color:var(--text-2)">
        Where your food goes is always the pin on the campus map, checked by our server against the campus
        delivery area. Names, landmarks and rooms only help your partner find you.</p></div>
    </aside>
    </div>
  </div>`;
}

/* Add or edit one saved place: the pin on the map, then its words. */
function ScrPlace() {
  const top = TopBar(S.placeEdit?.id ? 'Edit place' : 'New place', { back: 'address' });
  if (!S.placeEdit) return `<div class="screen">${top}<div class="pad"><button class="btn btn-secondary" data-act="go" data-route="address">Back to saved places</button></div></div>`;
  const st = S.placeEdit;
  const ok = usablePin();
  return `<div class="screen">
    ${top}
    <div class="pad site-split enter">
    <div class="stack g4">
      <div class="card card-pad stack g3">
        ${Label('1 · The spot')}
        ${PickerTools()}
      </div>
    </div>
    <aside class="stack g4">
      <div class="card card-pad stack g3">
        ${Label('2 · Name and details')}
        ${SpotDetails(st, 'pl', { intro: false })}
      </div>
      <div class="stack g2">
        <button class="btn btn-primary btn-lg btn-block" data-act="savePlace" ${ok && st.label ? '' : 'disabled'}>
          ${!ok ? 'Put the pin on the spot first' : !st.label ? 'Give this place a name' : 'Save place'}</button>
        ${st.id ? '<button class="btn btn-ghost btn-block" data-act="deletePlace">Delete this place</button>' : ''}
      </div>
    </aside>
    </div>
  </div>`;
}

function ScrCheckout() {
  if (!S.cart.length) return ScrCart();
  /* Prefill the address once from the saved one; after that it is the
     student's to edit for this order without touching what is saved. */
  if (!S.checkout.addrLoaded && signedIn()) {
    const a = need('addr', () => quad.myAddress());
    if (a?.ok) S.checkout = { ...S.checkout, ...addrFromSaved(a.v.address), addrLoaded: true };
  }
  const vendorName = S.cart[0].vendorName;
  const avail = cartAvailability(cartCafe());
  const payReady = S.providers?.payments?.configured;
  const needsDest = S.fulfilment === 'delivery' && !S.destination;
  const verified = S.me?.user?.studentStatus === 'approved';
  const phoneDigits = String(S.checkout.phone || (S.me?.user?.contactPhone || '').replace(/^\+91/, '')).replace(/\D/g, '');
  const needsPhone = !/^[6-9]\d{9}$/.test(phoneDigits);
  /* Delivery is located by its pin, which the server checks; self pickup
     still asks the live on-campus check when the campus requires it. */
  const needsLocation = S.fulfilment === 'pickup' && S.me?.location?.required && !S.me?.location?.confirmed;
  return `<div class="screen">
    <header class="pad ee-pagehead ee-pagehead-sm">
      <button class="ee-back" data-act="go" data-route="cart" aria-label="Back">${I.back}<span>Back to cart</span></button>
      <h1 class="ee-display ee-display-md">Confirm &amp; pay</h1>
    </header>
    <div class="pad site-split ee-ticket-split enter">
    <div class="stack g4">
      <div class="card card-pad stack g3">
        <div class="between">${Label('Your order')}<span class="badge badge-rose">${esc(vendorName)}</span></div>
        ${S.cart.map((l) => `<div class="between t-sm"><span>${esc(l.name)} × ${l.qty}</span><span class="money t-sm">${money(l.pricePaise * l.qty)}</span></div>`).join('')}
      </div>
      ${FulfilTile(vendorName, 'Change')}
      ${S.fulfilment === 'delivery' ? `
        <div class="card card-pad stack g3">
          ${Label('Help your partner find you')}
          ${SpotDetails(S.checkout, 'co')}
          ${S.destination?.spot ? `<button class="btn btn-ghost btn-sm" data-act="savePlaceFromCheckout" style="align-self:flex-start"
              ${S.checkout.label ? '' : 'disabled title="Give the spot a name first"'}>${S.destination.placeId
                ? 'Update this saved place' : 'Save this place for next time'}</button>` : ''}
        </div>` : ''}

      <div class="card card-pad stack g3">
        ${Label('Delivery contact number')}
        <div class="field">
          <label class="t-label" for="co-phone">Mobile number</label>
          <div class="auth-phone">
            <span class="auth-cc">+91</span>
            <input class="input" id="co-phone" data-co="phone" type="tel" inputmode="numeric" maxlength="10"
                   autocomplete="tel" placeholder="00000 00000"
                   value="${esc(S.checkout.phone || (S.me?.user?.contactPhone || '').replace(/^\+91/, ''))}">
          </div>
          <p class="t-xs faint">Your delivery partner rings this number when they reach you.
            It is not used to sign in, and nobody is sent a code on it.</p>
        </div>
      </div>

      <div class="stack g2">
        ${Label('Payment method')}
        <div class="row g3">
          <button class="loccard grow" aria-pressed="true" disabled style="max-width:320px">
            <span class="glyph">${Ico(I.card, 22)}</span><span class="t-h3">Pay online</span>
            <span class="t-xs muted">UPI, credit card or debit card</span></button>
        </div>
        <p class="t-xs faint">Orders are paid for up front. There is no cash on delivery.</p>
        ${!payReady ? NotConfigured('Payments are temporarily unavailable',
            'We cannot take payments right now, so orders are paused. Please try again shortly.') : ''}
        ${payReady && !verified ? NotConfigured('Student verification required',
            S.me?.verificationStatus?.nextStep || 'Only verified students can place orders. Verify with your university student email from the You tab.') : ''}
      </div>
    </div>
    <aside class="stack g4 ee-ticket">
      ${Bill()}
      <div class="actionbar">
        ${CartClosedNotice(avail)}
        <button class="btn btn-primary btn-lg btn-block" data-act="placeOrder"
                ${!avail.blocked && payReady && !needsDest && !needsPhone && !needsLocation && verified ? '' : 'disabled'}>
          ${avail.blocked ? 'Ordering unavailable'
            : !payReady ? 'Online payment unavailable'
            : needsLocation ? 'Confirm you are on campus'
            : needsDest ? 'Choose where to deliver'
            : needsPhone ? 'Add a delivery contact number'
            : !verified ? 'Student verification needed'
            : 'Pay and place order'}
        </button>
        ${needsLocation ? `<button class="btn btn-ghost btn-block t-sm" data-act="go" data-route="ob-location">Check my location</button>` : ''}
      </div>
    </aside>
    </div>
  </div>`;
}

/* Where a delivery order is going, in the words frozen onto it: the spot's
   name, its landmark, block/floor/room if any, and the student's note. The
   pin itself is on the map below. Shown to the student and the partner. */
function DestinationWords(o) {
  const snap = o.destination_snapshot || {};
  const a = o.delivery_address || {};
  const name = a.label || snap.name || 'Delivery spot';
  const lines = [
    o.delivery_landmark && `Near ${o.delivery_landmark}`,
    addrLine(a),
    snap.destinationId ? (snap.path || []).join(' — ') : '',
  ].filter(Boolean);
  return `<div class="destwords">
    <span class="destwords-ico">${Ico(I.pin, 18)}</span>
    <div class="stack g1 grow">
      <div class="t-label">Delivering to</div>
      <div class="t-h3">${esc(name)}</div>
      ${lines.map((l) => `<div class="t-xs muted">${esc(l)}</div>`).join('')}
      ${o.delivery_instructions ? `<div class="t-xs">“${esc(o.delivery_instructions)}”</div>` : ''}
    </div></div>`;
}

/* What the partner needs in front of them while carrying an order: where to
   go, what the student wrote down, who to ring, and what this delivery pays.
   The earning is the server's figure, taken from the policy pinned to the
   order - never worked out here. */
function DeliveryBrief(o) {
  const t = need(`track:${o.id}`, () => quad.tracking(o.id));
  const detail = need(`order:${o.id}`, () => quad.order(o.id));
  const earning = detail?.ok ? detail.v.earning : null;
  const addr = t?.ok ? t.v.address : null;
  return `
    <div class="card card-pad stack g3">
      <div class="between">
        ${Label('This delivery')}
        ${earning ? `<span class="badge badge-open">You earn ${money(earning.paise)}</span>` : ''}
      </div>
      ${t?.ok && t.v.pickup ? `<div class="stack g1">
        <div class="t-label">Collect from</div>
        <div class="t-h3">${esc(t.v.vendorName)}${t.v.pickup.name ? ` · ${esc(t.v.pickup.name)}` : ''}</div>
      </div>` : ''}
      <div class="stack g1">
        <div class="t-label">Take it to</div>
        <div class="t-h3">${esc(o.delivery_address?.label || addr?.name || t?.v?.destination?.name || 'Loading…')}</div>
        ${addr?.label && addr.label !== addr.name ? `<div class="t-xs muted">${esc(addr.label)}</div>` : ''}
        ${addrLine(o.delivery_address) ? `<div class="t-sm t-strong">${esc(addrLine(o.delivery_address))}</div>` : ''}
        ${o.delivery_landmark ? `<div class="t-xs">Landmark: ${esc(o.delivery_landmark)}</div>` : ''}
        ${o.delivery_instructions ? `<div class="t-xs">Note: ${esc(o.delivery_instructions)}</div>` : ''}
        ${t?.ok && t.v.destination ? `<a class="btn btn-secondary btn-sm" style="align-self:flex-start;margin-top:4px" target="_blank"
            rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${
            Number(t.v.destination.lat).toFixed(6)},${Number(t.v.destination.lng).toFixed(6)}">Walking directions to the pin</a>` : ''}
      </div>
      ${o.delivery_contact_phone ? `<div class="stack g1">
        <div class="t-label">Contact on arrival</div>
        <a class="t-h3" style="color:var(--accent-text)" href="tel:${esc(o.delivery_contact_phone)}">${esc(prettyPhone(o.delivery_contact_phone))}</a>
      </div>` : ''}
      ${['assigned', 'picked_up'].includes(o.state) ? ShareStatus() : ''}
      ${MapCard(o.id, { self: true })}
      ${earning ? `<p class="t-xs faint">${esc(earning.note)}</p>` : ''}
    </div>`;
}

/* ===================== the map =========================================
   A placeholder in the markup, filled in after the screen is on the page.
   Everything drawn comes from GET /orders/:id/tracking, which has already
   decided what this viewer is allowed to see - including whether the
   delivery partner's position is disclosed at all. */
const MapCard = (orderId, { self = false } = {}) => `
  <div class="stack g2" style="margin-top:var(--s-3)">
    ${Label('Where it is going')}
    <div class="echo-map-slot" data-map-order="${esc(orderId)}" data-map-self="${self ? '1' : ''}">
      <div class="map-empty"><p class="t-sm muted">Loading the map…</p></div>
    </div>
    <p class="echo-map-note t-xs muted"></p>
  </div>`;

/* ---------- the partner's own position ----------------------------------
   Reported only while an order is actually in their care, and only to the
   order it belongs to. The server refuses it in any other state and drops
   whatever it held, so there is no way to accumulate a movement trail. */
let sharingFor = null;
let positionShare = null;
/* What the partner is told about their own position, from the sharing module. */
let share = { status: 'idle', sentAt: null, error: null };
let shareStatusShown = 'idle';
/* Called on every render of the partner screen; it only acts when the order
   being carried changes. It never starts sharing by itself: that is the
   partner's choice, per delivery. */
function shareWhileCarrying(orderId) {
  if (orderId === sharingFor) return;
  stopSharing();
  sharingFor = orderId;
  if (!orderId) return quad.clearLocation().catch(() => {});
  positionShare = createPositionShare({
    orderId,
    start: (id) => quad.startSharing(id),
    /* Each fix that is sent also moves the partner's own marker on the map
       already on screen; it never creates a map. */
    send: (body) => { lastFix = body; partnerMap.ctl?.setSelf(body); return quad.sendPosition(body); },
    clear: (reason) => quad.clearLocation(reason),
    onChange: (next) => {
      share = next;
      /* Re-render only when the message changes, never on every send: the
         partner may be typing a handover code. */
      const key = `${next.status}|${next.error?.code || ''}|${next.wakeLocked ? 1 : 0}`;
      if (key !== shareStatusShown) { shareStatusShown = key; return render(); }
      const at = document.querySelector('[data-share-at]');
      if (at && next.sentAt) at.textContent = `, last sent at ${clockTime(next.sentAt)}`;
    },
  });
  share = positionShare.state;
}
function stopSharing() {
  positionShare?.end({ reason: 'partner' })?.catch?.(() => {});
  positionShare = null; sharingFor = null;
  share = { status: 'idle', sentAt: null, error: null }; shareStatusShown = 'idle';
}
const clockTime = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });

/* What the partner reads about their own location sharing, on the card of
   the order they are carrying. It never claims more than a web page can do. */
function ShareStatus() {
  const e = share.error;
  const status = share.status;
  if (status === 'idle' || status === 'starting') {
    return `<div class="campusnote">${Ico(I.pin, 18)}<div class="stack g2">
      <p class="t-xs" style="color:var(--text-2)">Share your location so the student can see their food coming. It goes only to this student (after pickup) and to ECHO ECHO staff allowed to see the live map, only during this delivery, and no location history is kept.</p>
      ${e ? `<p class="t-xs" role="alert" style="color:var(--text-2)">${esc(e.message)}</p>` : ''}
      <button class="btn btn-primary btn-sm" style="align-self:flex-start" data-act="startLocation" ${status === 'starting' ? 'disabled' : ''}>${status === 'starting' ? 'Starting…' : 'Start sharing'}</button></div></div>`;
  }
  if (status === 'ended') {
    return `<div class="campusnote">${Ico(I.pin, 18)}<p class="t-xs" style="color:var(--text-2)">Location sharing has ended for this delivery.</p></div>`;
  }
  if (e || status === 'silent') {
    const msg = e?.code === 'denied'
      ? 'Location is blocked for this site, so the student cannot see you on the map. Allow location for echoecho.tech in your browser’s settings, then tap Start sharing.'
      : e?.code === 'unsupported' ? 'This browser cannot share location.'
      : e?.code === 'offline' ? 'Your location could not be sent: no internet connection. It carries on when you are back online.'
      : e?.code === 'upload' ? `Your location could not be sent (${e.message}). It keeps trying.`
      : 'Your phone is not giving a location fix. Move near a window or outdoors, and keep this screen open.';
    return `<div class="campusnote is-warn" role="alert">${Ico(I.warn, 18)}<div class="stack g2">
      <p class="t-xs" style="color:var(--text-2)">${esc(msg)}</p>
      ${e?.code === 'denied' ? '<button class="btn btn-secondary btn-sm" style="align-self:flex-start" data-act="startLocation">Start sharing</button>' : ''}
      ${status !== 'denied' ? '<button class="btn btn-ghost btn-sm" style="align-self:flex-start" data-act="stopLocation">Stop sharing</button>' : ''}</div></div>`;
  }
  return `<div class="campusnote"><span class="share-dot" aria-hidden="true"></span><div class="stack g2"><p class="t-xs" style="color:var(--text-2)"><b>Sharing your location</b> for this delivery<span data-share-at>${share.sentAt ? `, last sent at ${clockTime(share.sentAt)}` : ''}</span>.
    Keep this screen open: ${share.wakeLocked ? 'it will stay on for now, and ' : ''}sharing pauses when the browser is in the background or the phone is locked. It stops by itself when the delivery ends.</p>
    <button class="btn btn-ghost btn-sm" style="align-self:flex-start" data-act="stopLocation">Stop sharing</button></div></div>`;
}

/* ---------- the delivery partner's Google map ---------------------------
   Only the partner carrying an order gets Google Maps (the server decides,
   through tracking.maps); students keep the OpenStreetMap map, so ordering
   food never costs a Google map load. Google bills each map created, so this
   screen creates ONE and keeps it here: a re-render puts the same element
   back into the new placeholder, the next delivery reuses it, and each GPS
   fix only moves the marker. If Google cannot load, the OpenStreetMap map is
   drawn instead, for the rest of the visit. */
const partnerMap = { el: null, ctl: null, failed: false };
let lastFix = null;
/* Google refused the key, ran out of quota or failed after a map was drawn:
   every Google map on this page goes back to OpenStreetMap, and the screen
   is drawn again so the student can still choose their spot and the partner
   still sees the delivery. */
let watchingGoogle = false;
function watchGoogle(mod) {
  if (watchingGoogle) return;
  watchingGoogle = true;
  mod.onGoogleFailure(() => {
    googlePickerFailed = true;
    partnerMap.failed = true; partnerMap.el = null; partnerMap.ctl = null;
    if (picker?.ctl?.provider === 'google') picker = null;
    render();
  });
}
async function paintPartnerGoogle(slot, t, note) {
  if (partnerMap.failed) return false;
  if (!partnerMap.el) {
    partnerMap.el = document.createElement('div');
    partnerMap.el.className = 'echo-map';
    partnerMap.el.style.height = '320px';
  }
  slot.replaceChildren(partnerMap.el);
  let mod;
  try {
    mod = await loadModule(() => import('../../packages/ui/map-google.js'), import.meta.url);
    watchGoogle(mod);
    if (!partnerMap.ctl) partnerMap.ctl = await mod.createLiveMap(partnerMap.el, t.maps, { boundary: t.boundary });
  } catch {
    partnerMap.failed = true; partnerMap.el = null; partnerMap.ctl = null;
    return false;
  }
  partnerMap.ctl.update([{ orderId: t.orderId, code: t.vendorName, state: t.state, pickup: t.pickup,
    destination: t.destination, partner: t.partner, route: t.route, address: t.address }], { selfOrderId: t.orderId });
  if (lastFix && lastFix.orderId === t.orderId) partnerMap.ctl.setSelf(lastFix);
  if (note) {
    const to = t.state === 'assigned' ? t.pickup : t.destination;
    const walk = mod.walkText(t.route);
    note.innerHTML = `${walk ? `<span>${esc(t.state === 'assigned' ? 'To the café' : 'To the student')}: ${esc(walk)}</span> ` : ''}`
      + (to ? `<a class="btn btn-secondary btn-sm" style="margin-left:6px" target="_blank" rel="noopener" href="${esc(mod.directionsUrl(to))}">Open in Google Maps</a>` : '');
  }
  return true;
}

/* Draws every map placeholder currently on screen. Called after each render;
   a slot that has already been drawn for the same order is left alone, so
   re-rendering for an unrelated reason does not restart the map. */
const drawnMaps = new WeakSet();

/* The delivery picker's map. It is built once when "Select on map" opens and
   then kept: every render() rebuilds the page's markup, so the map's own
   element is carried into the fresh slot rather than redrawn, and keeps the
   student's zoom, pan and loaded tiles. It is torn down when the slot goes
   (the map is toggled off or the sheet closes). */
let picker = null;   // { host, ctl }

/* The saved-place editor uses the same map and pin, but never touches the
   order's destination. */
const editingPlace = () => S.route === 'place';
const applyPick = (next) => {
  if (!next) return;
  if (editingPlace()) { const { destination, ...rest } = next; Object.assign(S, rest); } else Object.assign(S, next);
};
const usablePin = () => Boolean(S.pick && !S.pick.pending && S.pick.inside && !S.pick.error);

const pickerState = () => ({
  pin: S.pick?.pin || (editingPlace() ? null : S.destination?.pin || S.destination?.spot) || null,
  pinStatus: S.pick ? (S.pick.pending ? 'checking' : S.pick.error ? 'refused' : 'ok') : 'ok',
  selectedId: S.destination?.id || null,
  /* Only a reading the server accepted is ever drawn. */
  live: S.liveFix || null,
});

/* A tap on the map is the student's own point, exactly where they tapped.
   It clears any destination chosen before (from the list, live location or
   an earlier point) and selects nothing in its place: the server says what
   is near it, and the student chooses. See picker-state.js. */
async function onPickerTap(lat, lng) {
  applyPick(mapPointChosen(lat, lng));
  render();
  await checkPick();
  /* On a phone the answer is below the map: bring it into view. */
  document.getElementById('pin-results')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
}

/* Ask the server about the pin as it is now. An answer for a pin that has
   since moved is dropped (mapPointAnswered returns null). */
async function checkPick() {
  const pin = S.pick?.pin;
  if (!pin) return;
  let answer;
  try {
    const out = await quad.campusPin(pin.lat, pin.lng);
    answer = { candidates: out.candidates, note: out.note };
  } catch (e) {
    answer = { error: explain(e) };
  }
  const next = mapPointAnswered(S, pin, answer);
  if (!next) return;
  Object.assign(S, next);
  render();
}

/* A tap on a delivery point's own marker selects exactly that point; in the
   place editor it moves the pin there instead. */
function onPickerSelect(dest) {
  if (editingPlace()) { onPickerTap(dest.lat, dest.lng); return; }
  Object.assign(S, destinationChosen(dest));
  render();
}

let googlePickerFailed = false;
async function paintPicker() {
  const slot = document.querySelector('.echo-picker-slot');
  if (!slot) {
    /* A Google picker is kept, detached, for the rest of the visit: reopening
       the sheet reuses it instead of paying for a new map load. */
    if (picker && picker.ctl?.provider !== 'google') { picker.ctl?.destroy(); picker = null; }
    return;
  }
  if (picker) {
    if (picker.host.parentElement !== slot) slot.replaceChildren(picker.host);
    picker.ctl?.sync(pickerState());
    picker.ctl?.refresh();
    /* A fresh reading, or a saved place: show the student where the pin is. */
    if (S.liveFocus) { S.liveFocus = false; picker.ctl?.focusLive(); }
    if (S.pinFocus) { S.pinFocus = false; picker.ctl?.focusPin(S.pick?.pin); }
    return;
  }
  const host = document.createElement('div');
  host.className = 'echo-map picker';
  host.setAttribute('role', 'application');
  host.setAttribute('aria-label', 'Campus map. Tap the spot you want your order brought to.');
  host.innerHTML = Loading('Loading the campus map');
  slot.replaceChildren(host);
  const mine = picker = { host, ctl: null };
  try {
    if (!S.campusMap) S.campusMap = await quad.campusMap();
    let ctl = null;
    if (S.campusMap.maps?.provider === 'google' && !googlePickerFailed) {
      try {
        const gmod = await loadModule(() => import('../../packages/ui/map-google.js'), import.meta.url);
        watchGoogle(gmod);
        ctl = await gmod.createPickerMap(host, S.campusMap, { ...pickerState(), onTap: onPickerTap, onSelect: onPickerSelect });
      } catch {
        /* Google unreachable, key refused, or no WebGL: the OpenStreetMap
           picker instead, for the rest of this visit. */
        googlePickerFailed = true;
        host.replaceChildren();
        host.className = 'echo-map picker';
      }
    }
    if (!ctl) {
      const { drawPickerMap } = await loadModule(() => import('../../packages/ui/map.js'), import.meta.url);
      ctl = await drawPickerMap(host, S.campusMap, { ...pickerState(), onTap: onPickerTap, onSelect: onPickerSelect });
    }
    if (picker !== mine) { ctl?.destroy(); return; }   // closed while loading
    mine.ctl = ctl;
    /* A render may have replaced the slot while the map was loading. */
    paintPicker();
  } catch (e) {
    host.innerHTML = `<div class="map-empty"><p class="t-sm muted">${esc(explain(e))}</p></div>`;
  }
}

async function paintMaps() {
  paintPicker();
  for (const slot of document.querySelectorAll('.echo-map-slot')) {
    if (drawnMaps.has(slot)) continue;
    drawnMaps.add(slot);
    const orderId = slot.dataset.mapOrder;
    const note = slot.parentElement?.querySelector('.echo-map-note');
    try {
      const tracking = await quad.tracking(orderId);
      if (slot.dataset.mapSelf === '1' && tracking.maps?.provider === 'google'
          && await paintPartnerGoogle(slot, tracking, note)) continue;
      const { drawTrackingMap, partnerVisibilityNote } = await loadModule(() => import('../../packages/ui/map.js'), import.meta.url);
      await drawTrackingMap(slot, tracking);
      if (note) {
        const why = partnerVisibilityNote(tracking.partnerVisibility, tracking.partner, { self: slot.dataset.mapSelf === '1' });
        note.textContent = why || tracking.note || '';
      }
    } catch (e) {
      drawnMaps.delete(slot);
      slot.innerHTML = `<div class="map-empty"><p class="t-sm muted">${esc(explain(e))}</p></div>`;
    }
  }
}

/* ===================== STUDENT: tracking ================================ */
function ScrTracking() {
  const id = S.params.id;
  const r = need(`order:${id}`, () => quad.order(id));
  if (!r) return `<div class="screen">${TopBar('Order', { back: 'orders' })}${Loading('Loading order')}</div>`;
  if (!r.ok) return `<div class="screen">${TopBar('Order', { back: 'orders' })}${Problem(r.e)}</div>`;
  const { order: o, items, events, payment, partner, financials: fin, myReviews = [] } = r.v;
  const vs = needVendors();
  const vendorName = vs?.ok ? (vs.v.vendors.find((v) => v.id === o.vendor_id)?.name || '') : '';
  const pickup = o.fulfilment === 'pickup';
  const stages = stagesFor(o.fulfilment);
  const stage = stages.findIndex(([s]) => s === o.state);
  const done = o.state === 'delivered';
  const at = (s) => events.find((e) => e.to_state === s)?.at;

  let headline;
  if (['draft', 'awaiting_payment'].includes(o.state)) {
    headline = `<div class="card card-pad stack g2" style="background:var(--warn-bg);border-color:transparent">
      <div class="t-h2">Waiting for payment</div>
      <p class="t-sm" style="color:var(--text-2)">This order is confirmed only when the payment gateway confirms the payment to our server.</p></div>`;
  } else if (['cancelled', 'refunded'].includes(o.state)) {
    headline = `<div class="card card-pad stack g2" style="background:var(--danger-bg);border-color:transparent">
      <div class="t-h2">${esc(ORDER_LABEL[o.state])}</div>
      <p class="t-sm" style="color:var(--text-2)">${o.state === 'refunded' ? 'The payment has been refunded.' : 'This order will not be prepared.'}</p></div>`;
  } else {
    headline = `<div class="card card-raise card-pad stack g3">
      <div class="between">
        <div class="stack">
          ${Label(pickup ? 'Self pickup' : 'Campus delivery')}
          <div class="t-h1 ee-display ee-display-md">${esc(stages[Math.max(stage, 0)][1])}</div>
        </div>
        <span class="badge ${done ? 'badge-open' : 'badge-rose'}"><i class="dot ${done ? '' : 'dot-live'}"></i>${esc(ORDER_LABEL[o.state])}</span>
      </div>
      ${!pickup ? DestinationWords(o) : ''}
      ${!pickup && ['assigned', 'picked_up', 'ready', 'preparing', 'confirmed'].includes(o.state)
        ? MapCard(o.id) : ''}
      ${!pickup && ['assigned', 'picked_up'].includes(o.state) ? `
        <hr class="dashline">
        ${PartnerCard(partner, o.state === 'picked_up' ? 'is bringing your order' : 'is collecting your order')}
        <div class="sunken stack g2" style="padding:var(--s-3);margin-top:4px;align-items:center">
          ${Label('Give this code on arrival')}
          ${S.handoff[o.id]
            ? `<div class="codebox">${String(S.handoff[o.id]).split('').map((d) => `<b>${esc(d)}</b>`).join('')}</div>
               <p class="t-xs faint center">Read it to your partner when the food reaches you. It is shown once.</p>`
            : `<button class="btn btn-secondary btn-sm" data-act="handoff" data-id="${o.id}">Show my delivery code</button>`}
        </div>` : ''}
      ${pickup && o.state === 'ready' ? `
        <hr class="dashline">
        <div class="stack g2 center" style="padding-top:4px">
          ${Label('Show this at the counter')}
          <div class="codebox">${String(o.code).split('').map((d) => `<b>${esc(d)}</b>`).join('')}</div>
        </div>` : ''}
    </div>`;
  }

  return `<div class="screen">
    ${TopBar(`Order #${o.code}`, { back: 'orders', sub: `${vendorName}${vendorName ? ' · ' : ''}${pickup ? 'Self pickup' : 'Campus delivery'}` })}
    <div class="pad site-split ee-track enter">
    <div class="stack g4">
      ${headline}

      ${stage >= 0 ? `<div class="card card-pad">
        ${Label('Progress')}
        <div class="timeline" style="margin-top:var(--s-3)">
          ${stages.map(([s, t, d], i) => {
            const st = i < stage || done ? 'done' : i === stage ? 'active' : 'pending';
            return `<div class="tl-step ${st}">
              <div class="tl-rail"><div class="tl-node">${st === 'done' ? I.check : ''}</div>${i < stages.length - 1 ? '<div class="tl-line"></div>' : ''}</div>
              <div class="tl-body"><div class="tl-title">${esc(t)}</div><div class="t-xs muted">${esc(d)}${at(s) ? ` · ${when(at(s))}` : ''}</div></div>
            </div>`;
          }).join('')}
        </div>
      </div>` : ''}
      ${done && !pickup && partner ? `<div class="card card-pad">${PartnerCard(partner, 'delivered your order')}</div>` : ''}
      ${done ? ReviewCards(o, myReviews, !pickup && !!partner) : ''}
    </div>
    <aside class="stack g4">
      <div class="card card-pad ticket stack g2" style="--notch:64px">
        <div class="between">${Label('Receipt')}<span class="code t-xs muted">#${esc(o.code)}</span></div>
        ${items.map((l) => `<div class="between t-sm"><span>${esc(l.name_snapshot)} × ${l.qty}</span><span class="money t-sm">${money(l.line_paise)}</span></div>`).join('')}
        <hr class="dashline" style="margin-block:6px">
        ${fin?.platform_fee_paise ? `<div class="between t-sm"><span class="muted">Platform fee</span><span class="money t-sm">${money(fin.platform_fee_paise)}</span></div>` : ''}
        <div class="between t-sm"><span class="muted">${pickup ? 'Self pickup' : 'Campus delivery'}</span><span class="money t-sm">${pickup ? 'No delivery fee' : money(o.delivery_paise)}</span></div>
        <div class="between"><span class="t-h3">Total · ${esc(PAY_LABEL[payment?.status] || 'Not paid')}</span><span class="money t-h2">${money(o.total_paise)}</span></div>
        <p class="t-xs faint">These are the prices at the time you ordered. A later menu change does not affect them.</p>
      </div>

      <div class="row g2" style="flex-wrap:wrap">
        ${!pickup && ['assigned', 'picked_up', 'delivered'].includes(o.state)
          ? `<button class="btn btn-secondary btn-sm grow" data-act="sheet" data-sheet="incident" data-order="${o.id}">Report a problem</button>`
          : `<button class="btn btn-secondary btn-sm grow" data-act="sheet" data-sheet="report" data-order="${o.id}">Report an issue</button>`}
        <button class="btn btn-ghost btn-sm grow" data-act="cafContact" data-id="${o.vendor_id}">Contact cafeteria</button>
      </div>
    </aside>
    </div>
  </div>`;
}

/* Who is bringing the order: first name, photo and delivery rating. The
   server sends nothing more than that. */
const PartnerCard = (p, doing) => {
  if (!p) return `<div class="row g3" style="padding-top:4px"><div class="avatar">${I.bike}</div>
    <div class="grow"><div class="t-h3">A campus partner ${esc(doing)}</div><div class="t-xs muted">Verified student partner</div></div></div>`;
  const photo = quad.orderPartnerPhotoUrl(p.photoUrl);
  return `<div class="row g3" style="padding-top:4px">
    ${photo ? `<img class="avatar avatar-lg" src="${esc(photo)}" alt="Photo of ${esc(p.firstName)}, your delivery partner" style="object-fit:cover;padding:0">`
            : `<div class="avatar avatar-lg">${esc(initials(p.firstName))}</div>`}
    <div class="grow">
      <div class="t-h3">${esc(p.firstName)} ${esc(doing)}</div>
      <div class="t-xs muted">Verified student partner · ${p.rating ? `${I.star} ${p.rating.average.toFixed(1)} (${p.rating.count})` : 'No delivery ratings yet'}</div>
    </div>
  </div>`;
};

/* Two separate, clearly labelled reviews: the food/cafeteria and the
   delivery. A submitted review is shown as it was sent; it cannot be edited. */
function ReviewCards(o, mine, hasDelivery) {
  const done = (t) => mine.find((r) => r.target === t);
  const draft = S.review[o.id] || {};
  const card = (target, title, help) => {
    const got = done(target);
    if (got) {
      return `<div class="card card-pad stack g2">
        <div class="between">${Label(title)}<span class="badge badge-open">${I.check} Reviewed</span></div>
        <div class="row g1" aria-label="${got.stars} out of 5 stars">${Stars(got.stars)}</div>
        ${got.body ? `<p class="t-sm muted">“${esc(got.body)}”</p>` : ''}
        <p class="t-xs faint">Reviews cannot be changed after they are posted.</p>
      </div>`;
    }
    const stars = draft[target] || 0;
    return `<form class="card card-pad stack g3" data-form="review" data-order="${o.id}" data-target="${target}">
      ${Label(title)}
      <p class="t-xs muted">${esc(help)}</p>
      <div class="row g1" role="radiogroup" aria-label="${esc(title)} rating">
        ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="chip" data-act="pickStars" data-order="${o.id}" data-target="${target}" data-stars="${n}"
            role="radio" aria-checked="${n === stars}" aria-pressed="${n <= stars}" aria-label="${n} star${n === 1 ? '' : 's'}">${n}★</button>`).join('')}
      </div>
      <textarea class="input" name="body" rows="2" maxlength="1000" placeholder="Anything to add? (optional)"
                data-review-body="${o.id}:${target}">${esc(draft[`${target}Body`] || '')}</textarea>
      <button class="btn btn-primary btn-sm" type="submit" ${stars ? '' : 'disabled'} style="align-self:flex-start">${stars ? 'Post review' : 'Choose a rating'}</button>
    </form>`;
  };
  return `
    ${card('vendor', 'Food & cafeteria', 'How was the food and the counter? Only buyers of this order can review it.')}
    ${hasDelivery ? card('delivery', 'Delivery', 'How was the delivery? Your partner sees the rating, never who gave it.') : ''}`;
}
const Stars = (n) => [1, 2, 3, 4, 5].map((i) => `<span style="color:${i <= n ? 'var(--accent)' : 'var(--line-strong)'}">★</span>`).join('');

function ScrOrders() {
  const r = need('orders', () => quad.orders({ scope: 'own' }));
  const orders = r?.ok ? r.v.orders : [];
  const active = orders.filter((o) => LIVE.includes(o.state));
  const earlier = orders.filter((o) => !LIVE.includes(o.state) && o.state !== 'draft');
  /* Redesign (Dec 2026): header with figures, live orders, then earlier
     orders as a grid of cards. Same data and the same tap targets. */
  const done = orders.filter((o) => o.state === 'delivered');
  const spent = done.reduce((s, o) => s + (o.total_paise || 0), 0);
  const right = r?.ok ? `<div class="ec-stats">
      ${HeroStat(orders.filter((o) => o.state !== 'draft').length, 'Orders')}
      ${HeroStat(active.length, 'In progress')}
      ${HeroStat(money(spent), 'Spent')}
    </div>` : '';
  return `<div class="screen">
    ${PageHero({ kicker: 'Order history', kickerIco: I.receipt, title: 'Your orders', sub: 'Track what is on its way and look back at everything you have ordered.', right })}
    <div class="pad stack g5 enter">
      ${!r ? Loading('Loading your orders') : !r.ok ? Problem(r.e) : !orders.length
        ? `<div class="empty ec-empty"><div class="empty-art">${Ico(I.receipt, 34)}</div><div class="t-h2">No orders yet.</div>
             <p class="t-sm muted">When you order something it will appear here.</p>
             <button class="btn btn-primary btn-sm" data-act="go" data-route="cafes" style="margin-top:14px">Browse cafés</button></div>`
        : `${active.length ? `<section class="stack g3"><div class="ec-sec-h">Live now</div><div class="livegrid">${active.map(ActiveOrderCard).join('')}</div></section>` : ''}
           ${earlier.length ? `<section class="stack g3"><div class="ec-sec-h">Earlier <span>${earlier.length}</span></div>
           <div class="ec-ogrid">
             ${earlier.map((o) => {
               const c = cafVM({ id: o.vendor_id, name: o.vendor_name });
               const tone = o.state === 'delivered' ? 'badge-open' : ['cancelled', 'refunded'].includes(o.state) ? 'badge-danger' : 'badge-ink';
               return `<button class="ec-order" data-act="track" data-id="${o.id}">
                 <div class="ec-order-top">
                   <div class="cafmark" style="width:40px;height:40px;border-radius:12px;font-size:.85rem;background:${c.markBg}">${esc(c.mark)}</div>
                   <div class="grow"><div class="ec-order-caf">${esc(o.vendor_name)}</div>
                   <div class="ec-order-when">${when(o.created_at)} · ${o.fulfilment === 'pickup' ? 'Picked up' : 'Delivery'}</div></div>
                   <span class="badge ${tone}">${esc(ORDER_LABEL[o.state] || o.state)}</span>
                 </div>
                 <div class="ec-order-items">${esc((o.items || []).map((i) => `${i.qty}× ${i.name}`).join(', '))}</div>
                 <div class="ec-order-foot">
                   ${o.state === 'delivered' && (!o.reviewed_vendor || (o.fulfilment === 'delivery' && o.partner_id && !o.reviewed_delivery))
                     ? `<span class="ec-order-rate">${I.star} Rate ${[!o.reviewed_vendor && 'the food', o.fulfilment === 'delivery' && o.partner_id && !o.reviewed_delivery && 'the delivery'].filter(Boolean).join(' and ')}</span>` : '<span class="ec-order-view">View details</span>'}
                   <span class="money ec-order-total">${money(o.total_paise)}</span>
                 </div>
               </button>`; }).join('')}
           </div></section>` : ''}`}
    </div>
  </div>`;
}

/* ===================== STUDENT: you ===================================== */
/* Titles and badges only; the reason and the next step come from the server
   (/auth/me verificationStatus), so the app can never contradict the gate. */
const VERIFY_COPY = {
  unverified: ['Not verified', 'Verify with your university student email to unlock ordering and the partner programme.', 'badge-closed'],
  email_verified: ['Email confirmed', 'Your student email is confirmed. An administrator still has to approve your account.', 'badge-warn'],
  pending: ['Pending admin review', 'Your verification is with the verification team. A decision is expected within 24 hours.', 'badge-warn'],
  needs_review: ['Pending admin review', 'An administrator needs to take a closer look.', 'badge-warn'],
  approved: ['Verified student', 'Your student identity has been verified.', 'badge-open'],
  rejected: ['Not accepted', 'Your verification was not accepted. You can send a new request.', 'badge-danger'],
  suspended: ['Suspended', 'Your student verification is suspended. Contact campus support.', 'badge-danger'],
};

function ScrProfile() {
  const r = need('me', () => quad.me());
  const me = r?.ok ? r.v : S.me;
  const u = me.user;
  const [vTitle, vFallback, vBadge] = VERIFY_COPY[u.studentStatus] || VERIFY_COPY.unverified;
  const vs = me.verificationStatus;
  const vBody = vs ? [vs.reason, vs.nextStep].filter(Boolean).join(' ') : vFallback;
  const p = me.partner;
  const partnerSub = !p || p.status === 'left'
    ? (u.studentStatus === 'approved' ? 'Earn by delivering campus orders' : 'Join as a delivery partner')
    : p.status === 'pending' ? 'Application under review'
    : p.status === 'approved' ? (p.online ? 'Active partner · online' : 'Active partner · offline')
    : p.status === 'rejected' ? 'Application not approved'
    : p.status === 'suspended' ? 'Partner account suspended'
    : `Partner status: ${p.status}`;
  const rows = [
    [I.shield, 'Student verification', vTitle, ['approved', 'suspended'].includes(u.studentStatus) ? '' : 'data-act="go" data-route="verify"'],
    [I.pin, 'Campus', me.profile?.campus ? `${me.profile.campus.name}${me.profile.campus.available ? '' : ' · service coming soon'}` : 'Not selected', 'data-act="go" data-route="setup"'],
    [I.user, 'Name and contact number', [me.profile?.name, prettyPhone(me.profile?.contactPhone)].filter(Boolean).join(' · ') || 'Not added yet', 'data-act="go" data-route="setup"'],
    [I.pin, 'Saved places', savedPlacesLine() || 'Pins for the spots you order to', 'data-act="go" data-route="address"'],
    [I.receipt, 'Order history', 'Everything you have ordered', 'data-act="go" data-route="orders"'],
    [I.bike, `Deliver with ${BRAND}`, partnerSub,
      p?.status === 'approved' ? 'data-act="go" data-route="partner"' : 'data-act="go" data-route="join"'],
    [I.help, 'Help & report an issue', 'Reach a real person in campus admin', 'data-act="sheet" data-sheet="report"'],
    [I.receipt, 'Download my data', 'A copy of what ECHO ECHO holds about you', 'data-act="exportMyData"'],
    [I.warn, 'Ask to delete my account', 'A person reviews this; some order records may have to be kept', 'data-act="askDeletion"'],
    [I.logout, 'Sign out', '', 'data-act="signout"'],
  ];
  /* Redesign (Dec 2026): identity in the page header, the account as a grid
     of tiles, the irreversible actions in their own group. Same actions. */
  const tile = ([g, t, s, attrs], danger = false) => `
    <button class="ec-tile${danger ? ' ec-tile-danger' : ''}${attrs ? '' : ' is-static'}" ${attrs}>
      <span class="ec-tile-ico">${Ico(g, 20)}</span>
      <span class="ec-tile-txt"><span class="ec-tile-t">${esc(t)}</span>${s ? `<span class="ec-tile-s">${esc(s)}</span>` : ''}</span>
      ${attrs ? `<span class="ec-tile-go">${I.chev}</span>` : ''}</button>`;
  const main = rows.slice(0, 6), support = rows.slice(6, 8), danger = rows.slice(8);
  const right = `<div class="ec-hero-id">
      <div class="ec-avatar">${esc(initials(u.name))}</div>
      <span class="badge ${vBadge}"><i class="dot"></i>${esc(vTitle)}</span>
    </div>`;
  return `<div class="screen">
    ${PageHero({ kicker: 'Your account', kickerIco: I.user, title: u.name || 'Unnamed', sub: u.studentEmail || u.phone || '', right })}
    <div class="pad site-split enter">
    <div class="stack g5">
      ${u.studentStatus !== 'approved' ? `<div class="campusnote">${Ico(I.shield, 18)}<p class="t-xs" style="color:var(--text-2)">${esc(vBody)}</p></div>` : ''}
      <section class="stack g3"><div class="ec-sec-h">Account</div>
        <div class="ec-tiles">${main.map((x) => tile(x)).join('')}</div></section>
      <section class="stack g3"><div class="ec-sec-h">Help &amp; privacy</div>
        <div class="ec-tiles">${support.map((x) => tile(x)).join('')}</div></section>
      <section class="stack g3"><div class="ec-sec-h">Sign out &amp; account</div>
        <div class="ec-tiles">${danger.map((x) => tile(x, true)).join('')}</div></section>
    </div>
    <aside class="stack g4">
      ${NotificationsCard()}
    </aside>
    </div>
  </div>`;
}

function NotificationsCard() {
  const r = need('notifs', () => quad.notifications());
  if (!r?.ok) return '';
  const { notifications: list, channels } = r.v;
  return `<div class="stack g2">
    ${Label('Notifications')}
    <div class="card card-pad stack g2">
      ${list.length ? list.slice(0, 6).map((n) => `<div><div class="t-sm t-strong">${esc(n.title)}</div>
        <div class="t-xs muted">${esc(n.body || '')} · ${when(n.created_at)}</div></div>`).join('')
        : '<p class="t-sm muted">Nothing yet.</p>'}
      ${!channels?.sms?.configured ? '<p class="t-xs faint">Updates about your orders appear here.</p>' : ''}
    </div>
  </div>`;
}

/* Three ways to establish student status, strongest first. The college ID
   card is optional: a student without one uses their university mailbox, and
   a student with neither asks the verification team, who confirm status
   through an official channel. Which options are open comes from the server. */
function ScrVerify() {
  const r = need('myverif', () => quad.myVerification());
  const top = TopBar('Verify you are a student', { back: 'profile' });
  if (!r) return `<div class="screen">${top}${Loading('Checking your status')}</div>`;
  if (!r.ok) return `<div class="screen">${top}${Problem(r.e)}</div>`;
  const v = r.v;
  const opt = v.options || {};
  const status = `<div class="campusnote">${Ico(I.shield, 18)}<p class="t-xs" style="color:var(--text-2)">
      <b>${esc(v.verification.state.replace(/_/g, ' '))}</b> — ${esc([v.verification.reason, v.verification.nextStep].filter(Boolean).join(' '))}</p></div>`;
  const domains = studentDomains();

  const emailBlock = !opt.institutionalEmail ? '' : S.verify.codeSent ? `
    <form class="card card-pad stack g3" data-form="linkcode">
      ${Label('Recommended · University email')}
      <p class="t-sm muted">Enter the 6-digit code sent to <b>${esc(S.verify.email)}</b>. Check Junk if it has not arrived.</p>
      ${otpField({ label: 'Code from your university email' })}
      <button class="btn btn-primary btn-block" type="submit">Verify code</button>
    </form>` : `
    <form class="card card-pad stack g3" data-form="linkemail">
      ${Label('Recommended · University email')}
      <p class="t-sm muted">No ID card needed. We email a code to your university mailbox; receiving it proves you are a current student.</p>
      <input class="input" name="email" type="email" autocapitalize="none" spellcheck="false" required
             placeholder="name.12345@${esc(domains[0])}">
      <p class="t-xs faint">Only @${esc(domains.join(' or @'))} addresses are accepted.</p>
      <button class="btn btn-primary btn-block" type="submit">Email me a code</button>
    </form>`;

  const idBlock = !opt.idCard ? '' : `
    <details class="card card-pad">
      <summary class="t-h3">I have my college ID card (optional)</summary>
      ${IdCardForm()}
    </details>`;

  const manualBlock = !opt.manualRequest ? '' : `
    <details class="card card-pad">
      <summary class="t-h3">I can't use my student email or ID card</summary>
      <form class="stack g3" data-form="manual" style="margin-top:var(--s-3)">
        <p class="t-sm muted">The verification team will confirm your student status through an official university channel before approving you. Do not upload screenshots or documents — they are not accepted as proof.</p>
        <div class="field"><label class="t-label" for="m-name">Full name as the university records it</label>
          <input class="input" id="m-name" name="name" required></div>
        <div class="field"><label class="t-label" for="m-roll">SAP ID / enrolment number</label>
          <input class="input" id="m-roll" name="roll" required></div>
        <div class="field"><label class="t-label" for="m-note">Why can't you use your student email?</label>
          <textarea class="input" id="m-note" name="note" rows="3" minlength="10" required></textarea></div>
        <button class="btn btn-secondary btn-block" type="submit">Send request to the verification team</button>
      </form>
    </details>`;

  return `<div class="screen">
    ${top}
    <div class="pad stack g4 enter narrow" style="margin-inline:0">
      ${status}
      ${emailBlock}${idBlock}${manualBlock}
      ${!emailBlock && !idBlock && !manualBlock ? '<p class="t-sm muted">There is nothing for you to do here right now.</p>' : ''}
    </div>
  </div>`;
}

function IdCardForm() {
  return `
    <form class="stack g4" data-form="verify" style="margin-top:var(--s-3)">
      <p class="t-sm muted">Photograph your college ID card. An administrator reviews every submission — nothing is approved automatically.</p>
      <div class="field"><label class="t-label" for="v-name">Your name as printed</label>
        <input class="input" id="v-name" name="name" required></div>
      <div class="field"><label class="t-label" for="v-roll">Roll / enrolment number</label>
        <input class="input" id="v-roll" name="roll" required></div>
      <div class="field"><label class="t-label" for="v-front">Front of the card</label>
        <input class="input" id="v-front" type="file" name="front" accept="image/*" capture="environment" required></div>
      <div class="field"><label class="t-label" for="v-back">Back of the card (optional)</label>
        <input class="input" id="v-back" type="file" name="back" accept="image/*" capture="environment"></div>
      <button class="btn btn-secondary btn-block" type="submit">Submit for review</button>
      <div class="campusnote">${Ico(I.lock, 18)}<p class="t-xs" style="color:var(--text-2)">Your ID images are stored privately and are visible only to administrators reviewing your case.</p></div>
    </form>`;
}

/* ===================== DELIVER WITH ECHO ECHO — onboarding ============
   One screen, six honest states, all read from /auth/me on every visit:
   the student's verification status and the partner_profile status. Joining
   is the existing POST /partner/apply — an application, never an activation;
   an administrator approves it in Campus Control, which is also what grants
   the delivery_partner role the dashboard needs. */
const PERKS = [
  [I.wallet, 'Earn by delivering campus orders', 'Pick up from a campus café and bring it to a student nearby.'],
  [I.clock, 'Choose when you are available', 'Go online between classes, and offline whenever you like.'],
  [I.lock, 'Every handover is verified', 'You collect with the counter\'s code and deliver with the student\'s code.'],
  [I.receipt, 'Earnings tracked for you', 'Each delivery\'s earning is recorded when it is delivered, and payouts are listed with their bank reference.'],
];

/* The application itself: photo, the policy in full, and an explicit
   acceptance. The server checks all three again; this only collects them. */
function JoinApplication(me, cta = 'Apply to deliver') {
  const pol = need('policy', () => quad.partnerPolicy());
  if (!pol) return Loading('Loading the partner policy');
  if (!pol.ok) return Problem(pol.e);
  const policy = pol.v.policy;
  if (!policy) return NotConfigured('Applications are closed', 'No partner policy is published right now.');
  const hasPhoto = me.user.hasPartnerPhoto;
  const deposit = policy.amountPaise;
  return `<div class="stack g4">
    <div class="stack g2">
      ${Label('1 · Your photo')}
      <div class="row g3">
        ${hasPhoto ? `<img class="avatar avatar-lg" src="${esc(quad.myPartnerPhotoUrl())}?v=${S.photoVersion || 0}" alt="Your partner photo" style="object-fit:cover;padding:0">`
                   : `<div class="avatar avatar-lg">${Ico(I.user, 22)}</div>`}
        <div class="grow stack g1">
          <p class="t-xs muted">A clear, recent photo of your face. Customers see it so they know who is delivering. No logos, group photos or screenshots.</p>
          <label class="btn btn-secondary btn-sm" style="align-self:flex-start;cursor:pointer">
            ${S.photoBusy ? 'Checking…' : hasPhoto ? 'Replace photo' : 'Add photo'}
            <input type="file" accept="image/jpeg,image/png" capture="user" data-partner-photo hidden ${S.photoBusy ? 'disabled' : ''}>
          </label>
        </div>
      </div>
      ${S.joinNote && hasPhoto ? `<p class="t-xs faint">${esc(S.joinNote)}</p>` : ''}
    </div>
    <div class="stack g2">
      ${Label('2 · Partner policy and security deposit')}
      <div class="sunken stack g2" style="padding:var(--s-3);max-height:220px;overflow:auto">
        <div class="between"><span class="t-sm t-strong">Security deposit</span>
          <span class="money t-sm">${deposit ? money(deposit) : 'None required'}</span></div>
        <div class="between"><span class="t-xs muted">Time to dispute a proposed deduction</span>
          <span class="t-xs">${Math.round(policy.disputeWindowHours / 24)} days</span></div>
        <p class="t-xs" style="color:var(--text-2);white-space:pre-line">${esc(policy.terms)}</p>
      </div>
      ${deposit ? `<p class="t-xs faint">The deposit is paid to ${BRAND} by bank transfer or UPI after you apply, and recorded by campus admin with the transfer reference. Nothing is charged automatically.</p>` : ''}
      <label class="row g2 t-sm" style="align-items:flex-start;cursor:pointer">
        <input type="checkbox" id="accept-policy" data-policy="${policy.id}" style="margin-top:3px">
        <span>I have read the delivery partner policy${deposit ? ' and the security deposit terms' : ''} and I accept them.</span>
      </label>
    </div>
    <button class="btn btn-primary btn-lg btn-block" data-act="joinPartner" ${hasPhoto ? '' : 'disabled'}>${hasPhoto ? esc(cta) : 'Add your photo to apply'}</button>
  </div>`;
}

/* A newer partner policy than the one accepted when applying. Campus admin
   cannot approve the application until it is accepted, and only the
   applicant can accept it, here. The server records the acceptance against
   this account and the exact version shown, and refuses an older one. */
const longDate = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
function PolicyUpdate() {
  const d = need('deposit', () => quad.deposit());
  if (!d) return Loading('Checking the partner policy');
  if (!d.ok) return Problem(d.e);
  const { policy, earlierConsent: was } = d.v;
  if (!policy || d.v.consentedToLivePolicy) return '';
  return `<div class="card card-pad stack g3" id="policy-update">
    <div class="between">${Label('Action needed')}<span class="badge badge-warn">Policy not accepted</span></div>
    <div class="t-h3">Accept the updated partner policy</div>
    <p class="t-sm muted">${was ? `You accepted version ${was.version} on ${esc(longDate(was.acceptedAt))}. ` : ''}Version ${policy.version} has been in force since ${esc(longDate(policy.effectiveFrom))}. Campus admin can approve your application only after you read and accept it.</p>
    <div class="sunken stack g2" style="padding:var(--s-3);max-height:260px;overflow:auto">
      <div class="between"><span class="t-sm t-strong">Security deposit</span>
        <span class="money t-sm">${policy.amountPaise ? money(policy.amountPaise) : 'None required'}</span></div>
      <div class="between"><span class="t-xs muted">Time to dispute a proposed deduction</span>
        <span class="t-xs">${Math.round(policy.disputeWindowHours / 24)} days</span></div>
      <p class="t-xs" style="color:var(--text-2);white-space:pre-line">${esc(policy.terms)}</p>
    </div>
    <label class="row g2 t-sm" style="align-items:flex-start;cursor:pointer">
      <input type="checkbox" id="accept-update" data-policy="${esc(policy.id)}" style="margin-top:3px">
      <span>I have read version ${policy.version} of the delivery partner policy and I accept it.</span>
    </label>
    ${S.policyError ? `<p class="t-xs" style="color:var(--danger)">${esc(S.policyError)}</p>` : ''}
    <button class="btn btn-primary btn-block" data-act="acceptPolicyUpdate">Accept version ${policy.version}</button>
  </div>`;
}

/* Shown while an application waits: what deposit is still owed, if any. */
function DepositDue() {
  const d = need('deposit', () => quad.deposit());
  if (!d?.ok || !d.v.requiredPaise) return '';
  const v = d.v;
  return v.shortfallPaise > 0
    ? `<div class="campusnote">${Ico(I.wallet, 18)}<p class="t-xs" style="color:var(--text-2)">
         <b>Security deposit due: ${money(v.shortfallPaise)}.</b> Pay it to ${BRAND} by bank transfer or UPI and tell campus admin the reference. You can be approved once it is recorded.</p></div>`
    : `<div class="campusnote">${Ico(I.check, 18)}<p class="t-xs" style="color:var(--text-2)">Security deposit of ${money(v.balancePaise)} received.</p></div>`;
}

function ScrJoin() {
  const r = need('me', () => quad.me());
  if (!r) return `<div class="screen">${TopBar(`Deliver with ${BRAND}`, { back: 'profile' })}${Loading('Checking your status')}</div>`;
  if (!r.ok) return `<div class="screen">${TopBar(`Deliver with ${BRAND}`, { back: 'profile' })}${Problem(r.e)}</div>`;
  const me = r.v;
  const student = me.user.studentStatus;
  const status = me.partner?.status || null;

  let state;
  if (status === 'approved') state = 'approved';
  else if (status === 'suspended') state = 'suspended';
  else if (status === 'pending') state = 'pending';
  else if (student !== 'approved') state = ['pending', 'needs_review'].includes(student) ? 'id_review' : 'unverified';
  else if (status === 'rejected') state = 'rejected';
  else state = 'eligible';

  const STATUS = {
    unverified: { badge: ['badge-closed', 'Student ID needed'], title: 'Verify you are a student first',
      body: 'Only verified students can deliver on campus. Verify with your university student email — it takes a minute. Then you can apply here.',
      action: () => `<button class="btn btn-primary btn-lg btn-block" data-act="go" data-route="verify">Verify my student status</button>` },
    id_review: { badge: ['badge-warn', 'ID under review'], title: 'Your student ID is being reviewed',
      body: 'You can join as soon as an administrator approves your ID. There is nothing else to do for now.',
      action: () => `<button class="btn btn-secondary btn-block" data-act="refreshJoin">Check again</button>` },
    eligible: { badge: ['badge-open', 'Eligible'], title: 'You can apply',
      body: 'You are a verified student. Add your photo, read the partner policy, and send your application.',
      action: () => JoinApplication(me) },
    pending: { badge: ['badge-warn', 'Application under review'], title: 'Application submitted',
      body: 'An administrator is reviewing your application. You will see it here, and in your notifications, once it is decided. You are not a delivery partner yet.',
      action: () => `${PolicyUpdate()}${DepositDue()}<button class="btn btn-secondary btn-block" data-act="refreshJoin">Check status</button>` },
    approved: { badge: ['badge-open', 'Approved partner'], title: 'You are a delivery partner',
      body: 'Go online from your dashboard to start receiving delivery offers.',
      action: () => `<button class="btn btn-primary btn-lg btn-block" data-act="go" data-route="partner">Open partner dashboard</button>` },
    rejected: { badge: ['badge-danger', 'Not approved'], title: 'Your application was not approved',
      body: 'Campus admin did not approve your last application. If you think something was missed, contact them, or apply again.',
      action: () => `<div class="stack g2">${JoinApplication(me, 'Apply again')}
        <button class="btn btn-ghost btn-block" data-act="sheet" data-sheet="report">Contact campus admin</button></div>` },
    suspended: { badge: ['badge-danger', 'Suspended'], title: 'Your partner account is suspended',
      body: 'You cannot take deliveries while your account is suspended. Contact campus admin to find out why and what happens next.',
      action: () => `<button class="btn btn-secondary btn-block" data-act="sheet" data-sheet="report">Contact campus admin</button>` },
  }[state];

  const step = (n, label, done, current) => `
    <div class="row g3">
      <span class="avatar avatar-sm" style="width:26px;height:26px;font-size:.72rem;${done ? 'background:var(--accent);color:var(--text-on-rose)' : current ? '' : 'opacity:.5'}">${done ? I.check : n}</span>
      <span class="t-sm" style="${done || current ? 'font-weight:var(--w-semibold)' : 'color:var(--text-muted)'}">${esc(label)}</span>
    </div>`;
  const verified = student === 'approved';
  const applied = ['pending', 'approved', 'rejected', 'suspended'].includes(status);

  return `<div class="screen">
    ${PageHero({ kicker: 'Delivery partner programme', kickerIco: I.bike, title: 'Deliver between classes and get paid',
      sub: 'Students on campus deliver orders from campus cafés to other students. It is flexible, it is on your own campus, and it counts every rupee you earn.',
      right: `<div class="ec-hero-id"><span class="badge ${STATUS.badge[0]}"><i class="dot"></i>${esc(STATUS.badge[1])}</span></div>` })}
    <div class="pad site-split enter">
      <div class="stack g4">
        <div class="ec-sec-h">Why deliver</div>
        <div class="ec-perks">
          ${PERKS.map(([icon, t, d]) => `
            <div class="ec-perk"><span class="ec-tile-ico">${Ico(icon, 20)}</span>
              <div class="ec-perk-t">${esc(t)}</div>
              <div class="ec-perk-d">${esc(d)}</div></div>`).join('')}
        </div>
      </div>
      <aside class="stack g4 first-mobile">
        <div class="card card-pad stack g3">
          <div class="between">${Label('Your status')}<span class="badge ${STATUS.badge[0]}">${esc(STATUS.badge[1])}</span></div>
          <div class="t-h2">${esc(STATUS.title)}</div>
          <p class="t-sm muted">${esc(STATUS.body)}</p>
          ${S.joinError ? `<p class="t-xs" style="color:var(--danger)">${esc(S.joinError)}</p>` : ''}
          ${typeof STATUS.action === 'function' ? STATUS.action() : STATUS.action}
        </div>
        <div class="card card-pad stack g3">
          ${Label('How joining works')}
          ${step(1, 'Verify you are a student', verified, !verified)}
          ${step(2, 'Add your photo and accept the partner policy', applied || (me.user.hasPartnerPhoto && verified), verified && !applied)}
          ${(() => {
            const pol = need('policy', () => quad.partnerPolicy());
            const amount = pol?.ok ? pol.v.policy?.amountPaise : null;
            return amount === 0
              ? step(3, 'No security deposit is required right now', applied, false)
              : step(3, amount ? `Pay the ${money(amount)} security deposit` : 'Pay the security deposit, if one is set', status === 'approved', status === 'pending');
          })()}
          ${step(4, 'Approval by campus admin', status === 'approved', status === 'pending')}
          ${step(5, 'Go online and deliver', false, status === 'approved')}
        </div>
        ${['left', 'rejected'].includes(status) ? (() => {
          const d = need('deposit', () => quad.deposit());
          return d?.ok && (d.v.balancePaise > 0 || d.v.refundRequest) ? DepositCard(d.v) : '';
        })() : ''}
      </aside>
    </div>
  </div>`;
}

/* ===================== PARTNER (approved partners only) ================= */
function ScrPartner() {
  const r = need('partner', async () => ({
    offers: await quad.offers(), mine: await quad.orders({ scope: 'partner' }),
    earnings: await quad.earnings(), me: await quad.me(),
    deposit: await quad.deposit(), rating: await quad.partnerRating(),
    wallet: await quad.wallet(),
  }));
  if (!r) return `<div class="screen">${TopBar('Deliveries', { back: 'profile' })}${Loading('Loading deliveries')}</div>`;
  /* Not (or no longer) a partner: the onboarding screen explains why, rather
     than the raw permission error. */
  if (!r.ok && r.e instanceof ApiError && r.e.status === 403) return ScrJoin();
  if (!r.ok) return `<div class="screen">${TopBar('Deliveries', { back: 'profile' })}${Problem(r.e)}</div>`;
  const { offers, mine, earnings: e, me, deposit, rating, wallet } = r.v;
  const online = !!me.partner?.online;
  const carrying = mine.orders.find((o) => ['assigned', 'picked_up'].includes(o.state));
  return `<div class="screen reading">
    <div class="partner-hero">
      <div class="between" style="margin-bottom:var(--s-5)">
        <div class="row g2">
          <button class="backbtn" data-act="go" data-route="profile" aria-label="Back">${I.back}</button>
          <div><div class="t-sm t-strong">${esc(firstName())}</div><div class="t-xs" style="opacity:.6">Verified partner · ${rating.rating?.count ? `★ ${Number(rating.rating.average).toFixed(1)} (${rating.rating.count})` : 'No ratings yet'}</div></div></div>
        <span class="badge ${online ? 'badge-open' : ''}" style="${online ? '' : 'background:rgba(255,255,255,.14);color:var(--text-on-ink)'}"><i class="dot ${online ? 'dot-live' : ''}"></i>${online ? 'Online' : 'Offline'}</span>
      </div>
      <button class="gobtn ${online ? 'online' : ''}" data-act="toggleOnline" data-v="${online ? '0' : '1'}">
        <span style="font-size:1.5rem">${online ? 'ONLINE' : 'GO'}</span>
        <span class="t-xs" style="font-family:var(--font-ui);font-weight:600;opacity:.8">${online ? 'Tap to stop' : 'Tap to start'}</span>
      </button>
      <div class="statgrid" style="margin-top:var(--s-6)">
        <div><div class="statval">${money(e.todayEarnedPaise)}</div><div class="t-label" style="color:var(--text-on-ink);opacity:.6">Today</div></div>
        <div><div class="statval">${e.todayDeliveries}</div><div class="t-label" style="color:var(--text-on-ink);opacity:.6">Deliveries</div></div>
        <div><div class="statval">${money(e.pendingPayoutPaise)}</div><div class="t-label" style="color:var(--text-on-ink);opacity:.6">Pending</div></div>
      </div>
    </div>

    <div class="pad stack g4 enter" style="margin-top:var(--s-4)">
      ${carrying ? `<div class="campusnote">${Ico(I.lock, 18)}<p class="t-xs" style="color:var(--text-2)">
        Order #${esc(carrying.code)} is in your care. Keep it sealed and bring it straight to the customer. It stays assigned to you until the customer's code is entered; it cannot be cancelled, swapped or handed to someone else. If something goes wrong, report it now.</p></div>` : ''}
      ${carrying ? DeliveryBrief(carrying) : ''}
      <div class="stack g2">
        ${Label('Available now')}
        ${carrying ? '<p class="t-sm muted">Finish your current delivery to receive new offers.</p>' : ''}
        ${carrying ? '' : offers.offers.length ? offers.offers.map((o) => `
          <div class="tile row g3">
            <div class="grow"><div class="t-sm t-strong">${esc(o.vendor_name)}</div>
            <div class="t-xs muted">${esc(o.destination || 'Pickup')} · order ${money(o.total_paise)}</div>
            ${o.earning_paise ? `<span class="badge badge-open" style="margin-top:4px">You earn ${money(o.earning_paise)}</span>` : ''}</div>
            <button class="btn btn-primary btn-sm" data-act="acceptOffer" data-id="${o.id}">Accept</button>
          </div>`).join('')
          : `<div class="tile stack g2" style="background:var(--surface-blush);border-color:transparent">
               <div class="t-h3">${online ? 'Listening for offers' : "You're offline"}</div>
               <p class="t-sm muted">${online ? 'Nothing near you right now.' : 'Go online to receive delivery offers.'}</p></div>`}
      </div>
      <div class="stack g2">
        ${Label('Your deliveries')}
        ${mine.orders.length ? mine.orders.map((o) => `
          <div class="tile row g3">
            <span class="code t-xs muted" style="min-width:64px">#${esc(o.code)}</span>
            <div class="grow"><div class="t-sm t-strong">${esc(o.vendor_name)}</div>
            <div class="t-xs muted">${esc(ORDER_LABEL[o.state] || o.state)}</div></div>
            <div class="stack g1" style="align-items:flex-end">
            ${o.state === 'assigned'
              ? `<button class="btn btn-primary btn-sm" data-act="pickupCode" data-id="${o.id}">Enter counter code</button>`
              : o.state === 'picked_up'
                ? `<button class="btn btn-primary btn-sm" data-act="doHandoff" data-id="${o.id}">Enter student code</button>` : ''}
            ${['assigned', 'picked_up'].includes(o.state)
              ? `<button class="btn btn-ghost btn-sm" data-act="sheet" data-sheet="incident" data-role="partner" data-order="${o.id}">Report a problem</button>` : ''}
            </div>
          </div>`).join('') : '<p class="t-sm muted">No deliveries yet.</p>'}
      </div>
      ${DepositCard(deposit)}
      ${WalletCard(wallet, e)}
      <button class="btn btn-ghost btn-sm" data-act="leavePartner">Leave the partner programme</button>
    </div>
  </div>`;
}

/* The partner's wallet: their own money only, read from the ledger. */
function WalletCard(w, e) {
  const d = w.destination;
  const methodForm = `<div class="stack g2">
      <div class="row g2">
        <label class="row g1 t-sm"><input type="radio" name="pm-kind" value="upi" ${S.pmKind !== 'bank' ? 'checked' : ''} data-act="pmKind" data-v="upi"> UPI ID</label>
        <label class="row g1 t-sm"><input type="radio" name="pm-kind" value="bank" ${S.pmKind === 'bank' ? 'checked' : ''} data-act="pmKind" data-v="bank"> Bank account</label>
      </div>
      <input class="input" id="pm-name" placeholder="Name as the bank has it" autocomplete="name">
      ${S.pmKind === 'bank'
        ? `<input class="input" id="pm-acct" inputmode="numeric" placeholder="Account number" autocomplete="off">
           <input class="input" id="pm-ifsc" placeholder="IFSC (e.g. SBIN0001234)" autocomplete="off" style="text-transform:uppercase">`
        : '<input class="input" id="pm-vpa" placeholder="UPI ID (e.g. name@okhdfc)" autocomplete="off">'}
      <button class="btn btn-secondary btn-sm" data-act="savePayoutMethod">Save payout details</button>
      <p class="t-xs faint">Your details are sent to our payout provider to verify and pay you. ${BRAND} keeps only the last digits.</p>
    </div>`;
  return `<div class="card card-pad stack g3">
    ${Label('Earnings')}
    <div class="between"><span class="muted t-sm">Available to withdraw</span><span class="money t-h3">${money(w.availablePaise)}</span></div>
    <div class="between t-sm"><span class="muted">Pending</span><span class="money t-sm">${money(w.pendingPaise)}</span></div>
    <div class="between t-sm"><span class="muted">Earned in total</span><span class="money t-sm">${money(w.totalEarnedPaise)}</span></div>
    <div class="between t-sm"><span class="muted">Completed deliveries</span><span class="t-sm">${e.completedDeliveries}</span></div>
    <div class="between t-sm"><span class="muted">Last payout</span><span class="t-sm">${w.lastPayout ? `${money(w.lastPayout.amount_paise)} · ${when(w.lastPayout.paid_at)}` : 'None yet'}</span></div>
    <p class="t-xs faint">An earning is pending for ${w.holdHours} hours after delivery, and while a report about that order is being reviewed. Minimum withdrawal ${money(w.minWithdrawalPaise)}; payouts are ${esc(w.frequency === 'on_request' ? 'on request' : w.frequency)}.</p>
    ${w.canWithdraw
      ? `<button class="btn btn-primary" data-act="withdraw">Withdraw ${money(w.availablePaise)}</button>`
      : `<div class="t-xs muted">${w.blockers.map(esc).join('<br>')}${w.nextEligibility ? `<br>Next withdrawal from ${esc(w.nextEligibility)}.` : ''}</div>`}
    <div class="stack g2">
      ${Label('Payout details')}
      ${d ? `<div class="between t-sm"><span>${esc(d.instrument === 'upi' ? 'UPI' : 'Bank')} · ${esc(d.masked || '')}</span>
               <span class="badge ${d.status === 'verified' ? 'badge-open' : d.status === 'failed' ? 'badge-danger' : 'badge-warn'}">${esc(d.status === 'verified' ? 'Verified' : d.status === 'failed' ? 'Not verified' : 'Verifying')}</span></div>` : ''}
      ${S.pmOpen || !d ? methodForm : '<button class="btn btn-ghost btn-sm" data-act="pmOpen">Change payout details</button>'}
    </div>
  </div>
  <div class="stack g2">
    ${Label('Payout history')}
    ${w.history.length ? w.history.map((p) => `
      <div class="tile row g3"><div class="grow"><div class="money t-sm">${money(p.amount_paise)}</div>
        <div class="t-xs muted">${esc(p.label)}${p.external_reference ? ` · ${esc(p.external_reference)}` : ''}${p.state === 'failed' && p.failure_reason ? ` · ${esc(p.failure_reason.slice(0, 80))}` : ''}</div></div>
        ${p.state === 'failed' && !w.history.some((x) => x.retry_of === p.id)
          ? `<button class="btn btn-secondary btn-sm" data-act="retryWithdrawal" data-id="${p.id}">Retry</button>` : ''}
        <span class="t-xs faint">${when(p.paid_at || p.created_at)}</span></div>`).join('')
      : '<p class="t-sm muted">Nothing paid out yet.</p>'}
  </div>`;
}

const DEDUCTION_STATE = {
  proposed: ['badge-warn', 'Proposed · you can dispute'], disputed: ['badge-warn', 'Disputed · awaiting decision'],
  upheld: ['badge-danger', 'Upheld'], dismissed: ['badge-open', 'Dismissed'],
  withdrawn: ['badge-closed', 'Withdrawn'], applied: ['badge-danger', 'Deducted'],
};

/* The partner's security deposit, from the ledger: balance, every movement
   with its bank reference, every deduction with its evidence and state. */
function DepositCard(v) {
  if (!v) return '';
  const openDispute = (d) => d.state === 'proposed' && new Date(d.dispute_deadline) > new Date();
  return `<div class="card card-pad stack g3">
    <div class="between">${Label('Security deposit')}<span class="money t-h3">${money(v.balancePaise)}</span></div>
    ${v.requiredPaise ? `<p class="t-xs muted">Required by the current policy: ${money(v.requiredPaise)}${v.shortfallPaise ? ` · ${money(v.shortfallPaise)} still due` : ''}.</p>`
      : '<p class="t-xs muted">The current policy does not require a deposit.</p>'}
    <p class="t-xs faint">Held separately from your earnings. Never deducted automatically, and never because of a complaint alone.</p>
    ${v.deductions.length ? `<div class="stack g2">${v.deductions.map((d) => `
      <div class="tile stack g1">
        <div class="between"><span class="money t-sm">${money(d.amount_paise)}</span>
          <span class="badge ${DEDUCTION_STATE[d.state][0]}">${esc(DEDUCTION_STATE[d.state][1])}</span></div>
        <div class="t-xs muted">Order #${esc(d.order_code)} · ${esc(d.reason)}</div>
        ${openDispute(d) ? `<div class="between"><span class="t-xs faint">Dispute by ${new Date(d.dispute_deadline).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
          <button class="btn btn-secondary btn-sm" data-act="openDispute" data-id="${d.id}">Dispute</button></div>` : ''}
        ${d.review_note ? `<div class="t-xs">Decision: ${esc(d.review_note)}</div>` : ''}
      </div>`).join('')}</div>` : ''}
    ${v.movements.length ? `<div class="stack g1">${v.movements.map((m) => `
      <div class="between t-xs"><span class="muted">${m.kind === 'received' ? 'Received' : 'Returned'} · ${esc(m.external_reference)}</span>
        <span class="money t-xs">${m.kind === 'received' ? '+' : '−'}${money(m.amount_paise)}</span></div>`).join('')}</div>` : ''}
    ${v.refundRequest?.state === 'requested' ? '<p class="t-xs" style="color:var(--warn)">Refund requested. Campus admin will transfer it and record the reference.</p>'
      : v.balancePaise > 0 ? (v.refund.eligible
        ? '<button class="btn btn-secondary btn-sm" data-act="depositRefund" style="align-self:flex-start">Request my deposit back</button>'
        : `<p class="t-xs faint">Refund available after you leave the programme with nothing outstanding.</p>`) : ''}
  </div>`;
}

/* ===================== ASSISTANT ======================================== */
/* Ask ECHO ECHO runs on the ECHO ECHO server itself. It reads the same menu,
   hours and prices as the rest of the app, proposes an order, and only on a
   clear yes puts it in the cart; the checkout screen then builds the real
   order and payment happens there. */
const ASK_STARTERS = ['2 cold coffee aur ek veg sandwich', 'Show the menu', 'Chai kitne ki hai?'];

const AskBill = (p) => `<div class="bill t-sm">
    ${p.lines.map((l) => `<div class="bill-row"><span>${l.qty} × ${esc(l.name)}</span><span>${money(l.line_paise)}</span></div>`).join('')}
    <div class="bill-row" style="margin-top:4px"><span class="muted">Food subtotal</span><span>${money(p.subtotal_paise)}</span></div>
    <div class="bill-row"><span class="muted">${p.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</span><span>${p.fulfilment === 'delivery' ? money(p.delivery_fee_paise) : '—'}</span></div>
    <div class="bill-row"><span class="muted">Platform fee</span><span>${money(p.platform_fee_paise)}</span></div>
    ${p.tax_paise ? `<div class="bill-row"><span class="muted">Tax</span><span>${money(p.tax_paise)}</span></div>` : ''}
    <div class="bill-row total"><span>Total</span><span>${money(p.total_paise)}</span></div>
  </div>`;

function AskMessage(m, last) {
  if (m.who === 'user') return `<div class="bubble-user msg-in">${esc(m.text)}</div>`;
  const body = m.proposal && m.parts && !m.action
    ? `${esc(m.parts.lead)}${AskBill(m.proposal)}<div style="margin-top:8px">${esc(m.parts.tail)}</div>`
    : esc(m.text);
  const quick = last && m.suggestions?.length ? `<div class="quick" style="margin:8px 0 0 36px">${m.suggestions.map((s, i) =>
    `<button data-act="aiQuick" data-text="${esc(s)}" class="${i === 0 && /checkout/i.test(s) ? 'primary' : ''}">${esc(s)}</button>`).join('')}</div>` : '';
  return `<div class="msg-in"><div class="row g2" style="align-items:flex-start">${AiMark()}
    <div class="bubble-ai">${body}</div></div>${quick}</div>`;
}

function ScrAI() {
  const st = need('ai', () => quad.aiStatus());
  const msgs = S.chat.messages;
  const available = st?.ok && st.v.available;
  return `<div class="screen ee-ask">
    <aside class="ee-ask-intro only-lg">
      <div class="ee-ask-mascot">${logo({ size: 168, alt: '' })}</div>
      <span class="ee-eyebrow">Hinglish works.</span>
      <h2 class="ee-display ee-display-md">Say it like you would at the counter.</h2>
      <p class="t-sm muted">Prices and opening hours come straight from the cafés. Nothing is ordered or charged until you pay at checkout.</p>
    </aside>
    <div class="ee-ask-chat" style="display:flex;flex-direction:column">
    <div class="topbar ask-head">
      ${AiMark(32)}
      <div class="grow"><h1 class="t-h2">Ask ${BRAND}</h1>
        <p class="t-sm muted">Order the way you'd say it at the counter. Hinglish works.</p></div>
      ${msgs.length ? `<button class="btn btn-ghost btn-sm" data-act="aiClear">Start over</button>` : ''}
    </div>

    <div class="pad stack g4 grow" style="padding-bottom:var(--s-4)" aria-live="polite">
      ${!st ? Loading('One moment')
        : !available ? NotConfigured('Ask ECHO ECHO is switched off right now', 'You can still browse the cafés and order normally.')
        : !msgs.length ? `
          <div class="row g2" style="align-items:flex-start">${AiMark()}
            <div class="bubble-ai">Hi! What would you like? Tell me the item and how many, for example "2 cold coffee aur ek veg sandwich". I'll show you the price before anything goes to checkout.</div></div>
          <div class="quick" style="margin-left:36px">${ASK_STARTERS.map((s) => `<button data-act="aiQuick" data-text="${esc(s)}">${esc(s)}</button>`).join('')}</div>`
        : `<div class="stack g3">${msgs.map((m, i) => AskMessage(m, i === msgs.length - 1 && !S.chat.busy)).join('')}
          ${S.chat.busy ? `<div class="row g2 msg-in">${AiMark()}<span class="thinking" aria-label="Working"><i></i><i></i><i></i></span></div>` : ''}</div>`}
      ${available ? `<p class="t-xs muted ask-note">Prices and opening hours come straight from the cafés. Nothing is ordered or charged until you pay at checkout.</p>` : ''}
    </div>

    ${available ? `<div class="composer">
      <div class="composer-inner">
        <textarea id="ai-in" rows="1" placeholder="e.g. 2 cold coffee aur ek veg sandwich" aria-label="Message ${BRAND}"></textarea>
        <button class="sendbtn" data-act="aiSend" aria-label="Send">${I.send}</button>
      </div>
    </div>` : ''}
    </div>
  </div>`;
}

async function aiSend(typed) {
  const input = $('#ai-in');
  const text = (typed ?? input?.value ?? '').trim();
  if (!text || S.chat.busy) return;
  if (input && typed === undefined) input.value = '';
  S.chat.messages.push({ who: 'user', text });
  S.chat.busy = true; render();
  try {
    /* Only what the student typed is sent; the server replays it against
       the live menu, so nothing shown here can change a price. */
    const out = await quad.aiChat(S.chat.messages.filter((m) => m.who === 'user').map((m) => ({ role: 'user', content: m.text })));
    S.chat.messages.push({ who: 'ai', text: out.reply, proposal: out.proposal, parts: out.parts,
                           suggestions: out.suggestions || [], action: out.action });
    if (out.action?.type === 'checkout') handOffToCart(out);
  } catch (e) {
    S.chat.messages.push({ who: 'ai', text: explain(e) });
  } finally {
    S.chat.busy = false; render();
  }
}

/* The student said yes: the proposal becomes the ordinary cart, and the
   ordinary checkout takes it from there (spot, contact number, payment). */
function handOffToCart(out) {
  const p = out.proposal;
  S.cart = out.action.lines.map((l) => {
    const line = p.lines.find((x) => x.itemId === l.itemId);
    return { itemId: l.itemId, qty: l.qty, name: line?.name || 'Item', pricePaise: line?.unit_paise ?? 0,
             veg: null, vendorId: p.vendorId, vendorName: p.vendorName };
  });
  S.fulfilment = out.action.fulfilment;
  setTimeout(() => {
    if (!signedIn()) { toast('Sign in to finish your order'); go('ob-college'); }
    else go('cart');
  }, 900);
}

/* ===================== sheets =========================================== */
const REPORTS = [
  ['Order never arrived', 'delivery'], ['Something was missing', 'wrong_order'],
  ['Packaging was tampered with', 'food_quality'], ['Wrong order delivered', 'wrong_order'],
  ['Partner behaviour', 'delivery'], ['Payment problem', 'payment'], ['Something else', 'other'],
];

/* Mirrors the server's list; the server is what validates the choice. */
const INCIDENT_BY_ROLE = {
  customer: [['not_delivered', 'My order was not delivered'], ['missing', 'Items were missing'],
             ['wrong_order', 'I received the wrong order'], ['tampered', 'The packaging was tampered with'],
             ['damaged', 'The order was damaged'], ['spilled', 'Food was badly spilled or damaged']],
  partner:  [['partner_not_received', 'I never received this order'], ['wrong_order', 'The counter gave me the wrong order'],
             ['missing', 'Items were missing when I collected'], ['tampered', 'The packaging was already open'],
             ['damaged', 'The order was damaged'], ['spilled', 'Food spilled during delivery']],
};

/* A delivery point offered to the student, from the server's own answer. */
const DestChoice = (c, sub, pin = null) => `
  <button class="tile row g3" data-act="setDest" data-id="${c.id}" data-name="${esc(c.name)}"
          ${pin ? `data-pin-lat="${pin.lat}" data-pin-lng="${pin.lng}"` : ''} style="width:100%;text-align:left"
          ${S.destination?.id === c.id ? 'aria-pressed="true"' : ''}>
    ${placeGlyph()}<div class="grow"><div class="t-sm t-strong">${esc(c.name)}</div>
    <div class="t-xs muted">${esc(sub)}</div></div>
    ${S.destination?.id === c.id ? Ico(I.check, 18) : ''}</button>`;

/* The student's own map point and what the server said about it. Inside the
   active boundary it is a delivery spot in itself (migration 027); the named
   points near it are offered only as landmarks they may prefer. */
function PinResults() {
  const p = S.pick;
  if (!p) return '';
  const at = `${p.pin.lat.toFixed(5)}, ${p.pin.lng.toFixed(5)}`;
  if (p.pending) return `<p class="t-xs muted" role="status">Checking the spot ${esc(at)}…</p>`;
  if (p.error || !p.inside) {
    return `<div class="campusnote" role="alert">${Ico(I.lock, 18)}<p class="t-xs" style="color:var(--text-2)"><b>Selected spot</b> ${
      esc(at)}<br>${esc(p.error || 'This spot is outside the campus delivery area.')}</p></div>`;
  }
  return `<div class="spotok" role="status" id="spot-ok">
      ${Ico(I.check, 18)}<div class="stack g1">
      <div class="t-sm t-strong">${esc(p.label || (p.from === 'gps' ? 'Your current location' : 'Your pinned spot'))}</div>
      <div class="t-xs muted">${esc(at)} · inside the ${esc(S.me?.profile?.campus?.name || 'campus')} delivery area</div></div>
    </div>`
    + (p.candidates?.length && !editingPlace() ? `<p class="t-xs faint">Or deliver to a named point near it:</p>`
      + p.candidates.map((c) => DestChoice(c, `~${c.metres} m from your spot`, p.pin)).join('') : '');
}

/* The bottom button: never disabled without saying why. See pickerCta(). */
function PickerFoot() {
  const c = pickerCta(S);
  return `<div class="sheet-foot stack g1">${c.reason ? `<p class="t-xs muted" role="status" id="pick-reason">${esc(c.reason)}</p>` : ''}
    <button class="btn btn-primary btn-block btn-lg" ${c.enabled ? `data-act="${c.act}"` : 'disabled aria-describedby="pick-reason"'}>${esc(c.label)}</button></div>`;
}

/* "Use my current location", in every state it can be in. The message for
   a finished attempt is written when it finishes (gpsMessage). */
function GpsStatus() {
  const g = S.gps;
  if (!g) return '';
  if (g.status === 'locating') {
    return `<div class="gps-status" role="status" aria-live="polite"><span class="spin" aria-hidden="true"></span>
      <div class="stack g1"><div class="t-sm t-strong">Finding your location${g.accuracy ? ` · ±${g.accuracy} m so far` : '…'}</div>
      <div class="t-xs muted">Allow location if your browser asks. Indoors this can take up to 15 seconds.</div></div></div>`;
  }
  if (g.status === 'error') {
    return `<div class="campusnote is-warn" role="alert">${Ico(I.warn, 18)}<div class="stack g2">
      <p class="t-xs" style="color:var(--text-2)">${esc(g.message)}</p>
      <div class="row g2"><button class="btn btn-secondary btn-sm" data-act="useGps">Try again</button></div>
      <p class="t-xs faint">Or tap your exact spot on the map below. We check any spot you choose against the campus delivery area.</p>
      </div></div>`;
  }
  return `<div class="campusnote ${g.reason ? 'is-warn' : 'is-ok'}" role="status">${Ico(g.reason ? I.warn : I.check, 18)}
    <p class="t-xs" style="color:var(--text-2)">${esc(g.message)}</p></div>`;
}

/* What to say once a reading is in, by what the server made of it. */
function gpsMessage(out) {
  const acc = Math.round(out.fix?.accuracy ?? out.accuracy ?? 0);
  switch (out.inside ? 'ok' : out.reason) {
    case 'ok': return `Pin placed at your current location (±${acc} m). Drag it if your exact spot is a little off.`;
    case 'low_accuracy': return `Your phone could only place you within about ${acc} m, so the pin may be off. Drag it to your exact spot, or tap where you are.`;
    case 'accuracy_unknown': return 'Your phone did not say how accurate its reading is, so the pin may be off. Drag it to your exact spot.';
    case 'near_boundary': return `You look close to the edge of campus, and a ±${acc} m reading cannot tell which side. Check the pin and drag it to your exact spot.`;
    case 'outside_campus': return `Your phone places you outside the campus delivery area (±${acc} m). If you are on campus, tap your exact spot on the map.`;
    case 'no_boundary_configured': return 'Campus delivery is not switched on yet: the campus outline has not been confirmed. Choose self pickup for now.';
    default: return out.note || 'We could not place you on campus. Tap your exact spot on the map instead.';
  }
}

/* The map, the location button and what the server said about the pin:
   shared by the delivery sheet and the saved-place editor. */
const PickerTools = () => `
  <button class="btn btn-secondary btn-block" data-act="useGps" ${S.gps?.status === 'locating' ? 'disabled aria-busy="true"' : ''}>
    ${Ico(I.pin, 18)} ${S.gps?.status === 'locating' ? 'Finding your location…' : 'Use my current location'}</button>
  <div id="gps-results" class="stack g2">${GpsStatus()}</div>
  <div class="echo-picker-slot"></div>
  ${MapLegend()}
  <p class="t-xs faint">Tap the map or drag the pin to the exact spot. With a keyboard: focus the map, move it with the
    arrow keys, then press "Pin the centre".</p>
  <div id="pin-results" class="stack g2">${PinResults()}</div>`;

/* What each thing on the picker map means. */
const MapLegend = () => `<div class="maplegend t-xs muted" aria-hidden="true">
  <span><i class="lg lg-dest"></i>Named delivery point</span>
  <span><i class="lg lg-pin"></i>Your delivery spot</span>
  ${S.liveFix ? '<span><i class="lg lg-live"></i>Your phone (approximate)</span>' : ''}
  <span><i class="lg lg-area"></i>Campus delivery area</span></div>`;

function Sheet() {
  if (!S.sheet) return '';
  const n = S.sheet.name;
  let body = '';

  if (n === 'location') {
    const parent = S.sheet.parent || '';
    const vendorId = S.cart[0]?.vendorId;
    const r = need(`campus:${parent}:${vendorId || ''}`, () => quad.campusChildren(parent || undefined, { vendorId }));
    const nodes = r?.ok ? r.v.nodes : [];
    const deliveryOff = r?.ok && r.v.deliveryAvailable === false;
    const pl = signedIn() ? need('places', () => quad.places()) : null;
    const places = pl?.ok ? pl.v.places : [];
    body = `
      <div class="sheet-body stack g4">
        <div class="stack g1">
          <h2 class="t-display">Where should we bring it?</h2>
          <p class="t-sm muted">Anywhere inside the campus delivery area: the ground, a lawn, a sitting area,
            outside a block. Put the pin on the exact spot.</p>
        </div>
        ${!deliveryOff ? `
          ${places.length ? `<div class="stack g2">${Label('Your places')}
            <div class="chips chips-wrap" role="group" aria-label="Your saved places">${places.map((p) => `
              <button type="button" class="chip chip-place" data-act="usePlace" data-id="${p.id}"
                aria-pressed="${S.pick?.placeId === p.id || S.destination?.placeId === p.id}">${Ico(I.pin, 14)} ${esc(p.label)}</button>`).join('')}
            </div></div>` : ''}
          ${PickerTools()}
          ${S.destination && !S.pick ? `<div class="card card-pad stack g1" role="status">
            ${Label('Selected')}
            <div class="t-h3">${esc(S.destination.name)}</div>
            <div class="t-xs muted">${esc([S.me?.profile?.campus?.name, S.destination.spot ? S.destination.path : '', S.destination.pin ? 'Pinned on the map' : ''].filter(Boolean).join(' · '))}</div>
          </div>` : ''}
          <details class="named" ${parent || S.namedOpen ? 'open' : ''}>
            <summary class="t-label">Or choose a named delivery point</summary>
            <div class="stack g3" style="margin-top:var(--s-3)">` : ''}
        ${parent ? `<button class="btn btn-ghost btn-sm" data-act="sheetUp" style="align-self:flex-start;padding-inline:0">${I.back} All areas</button>` : ''}
        ${deliveryOff ? `<div class="campusnote">${Ico(I.clock, 18)}<div class="stack g1">
            <div class="t-h3">Campus delivery is not available yet</div>
            <p class="t-xs" style="color:var(--text-2)">${esc(r.v.note || 'The campus delivery area has not been confirmed.')} Choose self pickup to order now.</p></div></div>
          <button class="btn btn-secondary btn-sm" data-act="pickupFromSheet" style="align-self:flex-start">Switch to self pickup</button>` : ''}
        ${!r ? Loading('Loading campus spots') : !r.ok ? Problem(r.e) : deliveryOff ? '' : nodes.length ? `<div class="locgrid">
          ${nodes.map((l) => {
            const off = l.delivery_enabled === false;
            const act = off ? '' : l.deliverable ? 'data-act="setDest"' : 'data-act="sheetDrill"';
            return `<button class="loccard ${off ? 'faint' : ''}" ${act} data-id="${l.id}" data-name="${esc(l.name)}"
                ${S.destination?.id === l.id ? 'aria-pressed="true"' : ''} ${off ? 'disabled' : ''}>
              <span class="glyph">${placeGlyph()}</span>
              <span class="t-h3">${esc(l.name)}</span>
              <span class="t-xs muted">${off ? 'Delivery not available' : l.deliverable ? esc(l.detail || 'Deliver here') : 'Choose a spot inside'}</span>
              ${l.estimate && !off ? `<span class="t-xs" style="font-weight:var(--w-semibold);color:var(--accent-text)" title="Estimated from the distance between the counter and this spot. Not live tracking.">${esc(l.estimate.label)} walk</span>` : ''}</button>`;
          }).join('')}
        </div>` : '<p class="t-sm muted">No named delivery points here yet. Your own pin works anywhere inside the outline.</p>'}
        ${!deliveryOff ? '</div></details>' : ''}
        <p class="t-xs faint">${BRAND} delivers on campus only. Every pin is checked by our server against the
          campus delivery area, so there is no way to send an order off campus.</p>
      </div>
      ${PickerFoot()}`;
  }

  if (n === 'report') {
    body = `<div class="sheet-body stack g4">
      <div class="stack g1"><h2 class="t-h1">What went wrong?</h2>
        <p class="t-sm muted">Reports go to a real person in campus admin${S.sheet.order ? ', with your order attached' : ''}.</p></div>
      ${!signedIn() ? '<p class="t-sm muted">Sign in to report an issue.</p>' : `<div class="stack g2">
        ${REPORTS.map(([t, cat]) => `
          <button class="tile row g3" data-act="report" data-cat="${cat}" data-subject="${esc(t)}" style="text-align:left;width:100%"><span class="grow t-sm">${esc(t)}</span>${I.chev}</button>`).join('')}
      </div>`}
      <p class="t-xs faint">${BRAND} can suspend accounts and partner status under campus policy. It never issues fines on its own.</p>
    </div>`;
  }

  if (n === 'incident') {
    const cats = INCIDENT_BY_ROLE[S.sheet.role || 'customer'];
    body = `<form class="sheet-body stack g4" data-form="incident">
      <div class="stack g1"><h2 class="t-h1">Report a delivery problem</h2>
        <p class="t-sm muted">Campus admin investigates every report using the order's pickup and handover records. Nobody is penalised on a report alone.</p></div>
      <div class="stack g2" role="radiogroup" aria-label="What happened">
        ${cats.map(([k, t]) => `<label class="tile row g3" style="cursor:pointer">
          <input type="radio" name="category" value="${k}" required> <span class="t-sm grow">${esc(t)}</span></label>`).join('')}
      </div>
      <div class="field"><label class="t-label" for="inc-desc">What happened?</label>
        <textarea class="input" id="inc-desc" name="description" rows="3" minlength="10" maxlength="2000" required
          placeholder="Where, when, and what you saw. At least 10 characters."></textarea></div>
      <button class="btn btn-primary btn-block btn-lg" type="submit">Send report</button>
    </form>`;
  }

  if (n === 'dispute') {
    const d = S.sheet.deduction;
    body = `<form class="sheet-body stack g4" data-form="dispute">
      <div class="stack g1"><h2 class="t-h1">Dispute this deduction</h2>
        <p class="t-sm muted">${money(d.amount_paise)} · Order #${esc(d.order_code)} · ${esc(d.reason)}</p></div>
      <div class="sunken stack g1" style="padding:var(--s-3)">
        ${Label('Evidence recorded by campus admin')}<p class="t-sm">${esc(d.evidence)}</p></div>
      <div class="field"><label class="t-label" for="dsp-text">Your side</label>
        <textarea class="input" id="dsp-text" name="text" rows="4" minlength="20" maxlength="4000" required
          placeholder="Explain what happened. At least 20 characters."></textarea></div>
      <p class="t-xs faint">Nothing is deducted while a dispute is open. A different administrator from the one who proposed it decides.</p>
      <button class="btn btn-primary btn-block btn-lg" type="submit">Send dispute</button>
    </form>`;
  }

  if (n === 'item') {
    const { item: m, vendor: v } = S.sheet;
    const inCart = S.cart.filter((l) => l.itemId === m.id).reduce((a, l) => a + l.qty, 0);
    const available = m.available !== false;
    const rating = ratingLabel(m.rating);
    body = `<div class="sheet-body stack g4 ee-dish-sheet">
      <div class="ee-dish-hero">${DishTile(m, v.slug, '(max-width: 719px) 100vw, 640px')}</div>
      <div class="stack g2">
        <div class="row g2">
          ${m.veg === null || m.veg === undefined ? '' : VegMark(m.veg)}
          <span class="t-xs muted">${esc(sectionFor(m) || 'Menu')}</span>
          ${!available ? '<span class="status-off">Unavailable</span>' : !v.open ? '<span class="badge badge-warn">Café closed</span>' : ''}
        </div>
        <h2 class="t-h1">${esc(m.name)}</h2>
        <div class="row g3">
          <span class="money" style="font-size:1.15rem;color:var(--accent-text)">${money(m.price_paise)}</span>
          ${m.prep_minutes ? `<span class="t-xs muted">· ${m.prep_minutes} min prep</span>` : ''}
          ${rating.empty ? '' : `<span class="t-xs muted">· ★ ${rating.text} (${rating.count})</span>`}
        </div>
        ${m.description ? `<p class="t-sm" style="color:var(--text-2);line-height:1.55">${esc(m.description)}</p>` : `<p class="t-sm muted">Prepared fresh at ${esc(v.name)}.</p>`}
      </div>
    </div>
    <div class="sheet-foot">
      ${!available
        ? `<button class="btn btn-secondary btn-lg btn-block" disabled>Out of stock</button>`
        : !v.open
          ? `<div class="stack g2"><div class="t-xs muted" style="text-align:center">${esc(v.statusDetail || `${v.name} is closed right now.`)}</div><button class="btn btn-secondary btn-lg btn-block" data-act="closeSheet">Done browsing</button></div>`
          : inCart
            ? `<div class="between g3"><div class="qty"><button data-act="step" data-item="${m.id}" data-d="-1" aria-label="Remove one">−</button><span>${inCart}</span><button data-act="step" data-item="${m.id}" data-d="1" aria-label="Add one">+</button></div><button class="btn btn-primary btn-lg grow" data-act="closeSheet">Done · ${money(m.price_paise * inCart)}</button></div>`
            : `<button class="btn btn-primary btn-lg btn-block" data-act="addFromSheet" data-item="${m.id}">Add to cart · ${money(m.price_paise)}</button>`}
    </div>`;
  }

  if (n === 'newcart') {
    body = `<div class="sheet-body stack g4">
      <div class="stack g1"><h2 class="t-h1">Start a new cart?</h2>
        <p class="t-sm muted">Your cart has items from ${esc(S.cart[0]?.vendorName || 'another cafeteria')}. An order comes from one cafeteria, so adding ${esc(S.sheet.item.name)} from ${esc(S.sheet.vendor.name)} will clear it.</p></div>
    </div>
    <div class="sheet-foot stack g2">
      <button class="btn btn-primary btn-block btn-lg" data-act="replaceCart">Clear cart and add</button>
      <button class="btn btn-ghost btn-block" data-act="closeSheet">Keep my cart</button>
    </div>`;
  }

  if (n === 'menu') {
    const link = (route, ico, label) => `<button class="menu-link" data-act="go" data-route="${route}" ${S.route === route ? 'aria-current="page"' : ''}>${Ico(ico, 22)}<span>${label}</span></button>`;
    body = `<nav class="sheet-body stack g1 site-menu-sheet" aria-label="Menu">
      ${link(signedIn() ? 'home' : 'welcome', I.home, 'Home')}
      ${link('cafes', I.store, 'Cafés')}
      ${link('orders', I.bag, 'Orders')}
      ${link('ai', I.ask, `Ask ${BRAND}`)}
      ${link('deliver', I.bike, `Deliver with ${BRAND}`)}
      ${signedIn() ? link('profile', I.user, 'Your account') : link('signin', I.user, 'Sign in')}
    </nav>`;
  }

  if (n === 'code') {
    body = `<form class="sheet-body stack g4" data-form="code">
      <div class="stack g1"><h2 class="t-h1">${esc(S.sheet.title)}</h2>
        <p class="t-sm muted">${esc(S.sheet.help)}</p></div>
      <input class="input code" id="code-in" inputmode="numeric" maxlength="8" autocomplete="one-time-code"
             style="font-size:1.4rem;letter-spacing:.3em;text-align:center">
      <button class="btn btn-primary btn-block btn-lg" type="submit">Confirm</button>
    </form>`;
  }

  return `<div class="scrim" data-act="closeSheet"></div>
    <div class="sheet" role="dialog" aria-modal="true"><div class="sheet-grab"></div>${body}</div>`;
}

/* ===================== render =========================================== */
const ROUTES = {
  welcome: ScrWelcome, signin: ScrSignin, 'ob-college': ScrObCollege, 'ob-campus': ScrObCampus,
  'ob-email': ScrObEmail, 'ob-email-code': ScrObEmailCode, 'ob-location': ScrObLocation,
  home: ScrHome, cafes: ScrCafes, menu: ScrMenu, cart: ScrCart, checkout: ScrCheckout,
  tracking: ScrTracking, orders: ScrOrders, profile: ScrProfile, ai: ScrAI,
  verify: ScrVerify, partner: ScrPartner, join: ScrJoin, setup: ScrSetup, address: ScrAddress,
  place: ScrPlace, deliver: ScrDeliver,
};
const NAVLESS = ['signin', 'ob-college', 'ob-campus', 'ob-email', 'ob-email-code',
                 'ob-location', 'checkout', 'setup'];

/* The page frame. On desktop the header carries the navigation; below
   1024px the header slims down and the app's bottom nav takes over. */
const SiteHeader = () => {
  const at = (...r) => (r.includes(S.route) ? 'aria-current="page"' : '');
  const count = cartCount();
  return `<header class="site-head"><div class="site-head-in">
    <button class="site-menu hide-lg" data-act="sheet" data-sheet="menu" aria-label="Open menu"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/></svg></button>
    <button class="site-brand" data-act="go" data-route="${signedIn() ? 'home' : 'welcome'}" aria-label="${BRAND} home">
      ${BrandLogo({ size: 56 })}</button>
    <nav class="site-nav" aria-label="Main">
      <button data-act="go" data-route="cafes" ${at('cafes', 'menu')}>Cafés</button>
      <button data-act="go" data-route="orders" ${at('orders', 'tracking')}>Orders</button>
      <button data-act="go" data-route="ai" ${at('ai')}>Ask ${BRAND}</button>
      <button data-act="go" data-route="deliver" ${at('deliver', 'join')}>Deliver</button>
    </nav>
    <div class="site-actions">
      ${count ? `<button class="site-cartbtn" data-act="go" data-route="cart" aria-label="Cart, ${count} items">
        ${I.cart}<span class="count">${count}</span></button>` : ''}
      ${ThemeSwitch({ className: 'site-theme' })}
      ${signedIn()
        ? `<button class="avatar avatar-sm" data-act="go" data-route="profile" aria-label="Your account">${esc(initials(S.me.user.name))}</button>`
        : `<button class="btn btn-primary btn-sm site-signin" data-act="go" data-route="signin">Sign in</button>`}
    </div>
  </div></header>`;
};

/* Which sheet the last render showed, so a re-render of the SAME sheet keeps
   its scroll position and does not replay its slide-in. */
let shownSheet = null;
const sheetKey = () => (S.sheet ? `${S.sheet.name}:${S.sheet.parent || ''}` : null);

let lastRoute = null;
function render(fresh = false) {
  const app = document.getElementById('app');
  /* A new screen eases in; the same screen re-rendered after a tap does not. */
  const settled = lastRoute === S.route;
  lastRoute = S.route;
  const keep = fresh ? 0 : window.scrollY;
  const key = sheetKey();
  const same = key && key === shownSheet;
  const sheetScroll = same ? document.querySelector('.sheet-body')?.scrollTop || 0 : 0;
  const scr = (ROUTES[S.route] || ScrHome)();
  const nav = NAVLESS.includes(S.route) ? '' : BottomNav();
  const head = SiteHeader();
  /* Keep the parts that did not change as the SAME DOM nodes: rebuilding them
     re-decoded the logo image on every tap, and the header (logo + name)
     visibly blinked and shifted. The whole header is kept when it is
     identical; otherwise at least the logo lockup and the theme switch are. */
  const oldHead = app.querySelector('.site-head');
  const oldLockup = oldHead?.querySelector('.brand-lockup');
  const oldSwitch = oldHead?.querySelector('.cts');
  const oldNav = nav && app.querySelector('.bottomnav');
  const headSame = oldHead && render._head === head;
  const navSame = oldNav && render._nav === nav;
  /* The tab bar is always the SAME node across pages (only which tab is
     current changes), so its liquid bubble can slide between tabs. */
  const navKeep = oldNav && !navSame && nav;
  app.innerHTML = `
    <div class="site${settled ? ' settled' : ''}">
      ${head}
      ${AnnounceBar()}
      <main class="site-main">${scr}</main>
      ${SiteFooter()}
      ${nav}
      ${Sheet()}
      ${S.toast ? `<div class="toast"><span>${S.toast.icon}</span>${esc(S.toast.msg)}</div>` : ''}
    </div>`;
  const newHead = app.querySelector('.site-head');
  if (headSame && newHead) newHead.replaceWith(oldHead);
  else if (newHead) {
    const nl = newHead.querySelector('.brand-lockup');
    if (oldLockup && nl && nl.outerHTML === oldLockup.outerHTML) nl.replaceWith(oldLockup);
    const ns = newHead.querySelector('.cts');
    if (oldSwitch && ns && ns.outerHTML === oldSwitch.outerHTML) ns.replaceWith(oldSwitch);
  }
  if (navSame) app.querySelector('.bottomnav')?.replaceWith(oldNav);
  else if (navKeep) {
    const fresh = app.querySelector('.bottomnav');
    if (fresh) {
      const nb = [...fresh.querySelectorAll('button')], ob = [...oldNav.querySelectorAll('button')];
      if (nb.length === ob.length) {
        nb.forEach((b, i) => { if (b.hasAttribute('aria-current')) ob[i].setAttribute('aria-current', b.getAttribute('aria-current')); else ob[i].removeAttribute('aria-current'); });
        fresh.replaceWith(oldNav);
      }
    }
  }
  liquidSync();
  render._head = head; render._nav = nav;
  /* 'instant': the page-level smooth scrolling must not animate a jump to the
     top on every navigation, or a re-render back to where the reader was. */
  window.scrollTo?.({ top: keep, behavior: 'instant' });
  window.__catSync?.();
  if (same) {
    for (const el of document.querySelectorAll('.sheet, .scrim')) el.classList.add('still');
    const body = document.querySelector('.sheet-body');
    if (body) body.scrollTop = sheetScroll;
  }
  shownSheet = key;
  /* The page behind an open sheet/dialog stays put; it scrolls again after. */
  if (document.body?.style) document.body.style.overflow = S.sheet ? 'hidden' : '';
  /* Maps are drawn once the markup they attach to is on the page. */
  paintMaps();
  bindCravingStrip();
  if (S.route === 'menu') filterMenuDOM();
  /* If this render put an active delivery on screen, the partner's position
     goes to the server while they carry it - and stops as soon as it is not
     on screen any more. */
  if (S.route === 'partner') {
    /* Only a loaded answer decides. While the partner data is being fetched
       again (dropped after an action, a revisit or a live update) there is no
       answer yet, and "not loaded" must not read as "no delivery in hand": that
       would cancel a share the partner has just started. */
    const entry = cache.partner;
    if (entry?.ok) {
      const carrying = entry.v?.mine?.orders?.find((o) => ['assigned', 'picked_up'].includes(o.state));
      shareWhileCarrying(carrying?.id || null);
    }
  } else if (sharingFor) {
    stopSharing();
  }
}

const when = (ts) => {
  if (!ts) return '—';
  const d = new Date(ts), diff = (Date.now() - d) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

/* ===================== events =========================================== */
/* The server refuses a second code inside its cooldown; this counts it down so
   nobody presses a button that can only fail. */
const resendWait = () => Math.max(0, Math.ceil(((S.auth.resendAt || 0) - Date.now()) / 1000));
const resendLabel = () => (resendWait() ? `Send another code in ${resendWait()} s` : 'Send another code');
function startResendClock(seconds) {
  S.auth.resendAt = Date.now() + (Number(seconds) || 60) * 1000;
  clearInterval(S.auth.resendTimer);
  S.auth.resendTimer = setInterval(() => {
    const b = document.getElementById('resend-email');
    if (b) { b.textContent = resendLabel(); b.disabled = !!resendWait(); }
    if (!resendWait()) clearInterval(S.auth.resendTimer);
  }, 1000);
}

async function withBusy(btn, fn, busyLabel = '…') {
  const label = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.textContent = busyLabel; }
  try { return await fn(); }
  catch (e) { toast(explain(e), 'bad'); return null; }
  finally { if (btn && document.body.contains(btn)) { btn.disabled = false; btn.innerHTML = label; } }
}

async function signedInNow() {
  S.me = await quad.me();
  drop('orders', 'me', 'notifs', 'partner');

  /* The campus chosen in step 2, saved now that there is an account to save
     it against. A student who picked one before signing in should not be
     asked again on the profile screen. */
  if (S.auth.campusId && !S.me.profile?.campus?.id) {
    try { await quad.saveProfile({ campusId: S.auth.campusId }); S.me = await quad.me(); drop('me'); }
    catch { /* The profile screen will ask for it properly. */ }
  }

  let next = S.auth.next || { route: 'home', params: {} };
  /* A new account completes its profile before anything else. */
  if (profileIncomplete() && S.me.surfaces?.includes('web') && S.me.roles?.includes('student')) {
    S.setupNext = next; next = { route: 'setup', params: {} };
  }
  /* No location prompt here (Oct 2026). Location is asked for only when the
     student acts on it: "Use my current location" on the delivery map, or
     the on-campus check before a self-pickup order. The server enforces
     both on every ordering call, whatever this screen does. */
  S.auth = { local: '', email: '', college: '', campusId: '', resendAfter: 0, error: '' };
  if (!S.me.surfaces?.includes('web')) {
    toast('This account does not open the customer site', 'bad');
  }
  go(next.route, next.params);
}

document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-act]');
  if (!t || t.disabled) return;
  const a = t.dataset;

  switch (a.act) {
    case 'go': if (a.route === 'verify') drop('myverif'); go(a.route); break;
    case 'signInFor': S.auth.next = { route: a.route, params: {} }; go('ob-college'); break;
    case 'theme': toggleTheme(); break;
    case 'caffilter': S.cafFilter = a.f === 'open' ? 'open' : 'all'; render(); break;
    case 'menu': go('menu', { caf: a.caf || S.cart[0]?.vendorId }); break;
    case 'track': go('tracking', { id: a.id }); break;
    case 'jumpcat': {
      const sec = document.getElementById(`cat-${a.cat}`);
      window.__catJump(t);
      sec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    }
    case 'add': {
      const r = cache[`menu:${S.params.caf}`];
      if (r?.v?.checking) { toast('Checking the latest prices — try again in a moment'); break; }
      const it = r?.v?.items.find((m) => m.id === a.item);
      if (it) { addToCart(it, cafVM(r.v.vendor)); }
      break;
    }
    case 'menuRetry': drop(`menu:${S.params.caf}`); render(); break;
    case 'openItem': {
      const r = cache[`menu:${S.params.caf}`];
      const it = r?.v?.items.find((m) => m.id === a.item);
      if (it) setSheet('item', { item: it, vendor: cafVM(r.v.vendor) });
      break;
    }
    case 'addFromSheet': {
      const r = cache[`menu:${S.params.caf}`];
      if (r?.v?.checking) { toast('Checking the latest prices — try again in a moment'); break; }
      const it = r?.v?.items.find((m) => m.id === a.item);
      if (it) { addToCart(it, cafVM(r.v.vendor)); setSheet(null); }
      break;
    }
    case 'menuVeg': {
      S.menuVeg = a.veg || 'all';
      document.querySelectorAll('[data-act="menuVeg"][data-veg]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.veg === S.menuVeg)));
      filterMenuDOM();
      liquidSync(); /* move the sliding pill to the new choice */
      break;
    }
    case 'menuClear': {
      S.menuQuery = ''; S.menuVeg = 'all';
      const q = document.querySelector('[data-menu-search]');
      document.querySelectorAll('[data-menu-search]').forEach((el) => { el.value = ''; });
      document.querySelectorAll('[data-act="menuVeg"][data-veg]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.veg === 'all')));
      filterMenuDOM();
      liquidSync(); /* move the sliding pill to the new choice */
      break;
    }
    case 'bump': bump(+a.i, +a.d); break;
    case 'step': bump(S.cart.findIndex((l) => l.itemId === a.item), +a.d); break;
    case 'replaceCart': {
      const { item, vendor } = S.sheet;
      S.sheet = null; addToCart(item, vendor, { replace: true }); render();
      break;
    }
    case 'setfulfil': S.fulfilment = a.f; render(); break;
    case 'pickupFromSheet': S.fulfilment = 'pickup'; S.destination = null; setSheet(null); toast('Self pickup selected'); break;

    case 'sheet': setSheet(a.sheet, { order: a.order, role: a.role }); break;
    /* A campus that is not open is not selectable. The card is rendered as a
       disabled element, so this is the second line of defence: it holds even
       if the markup is edited in place. The server refuses it as well. */
    case 'pickCampus':
      if (!campusById(a.id)?.available) break;
      S.setup.campusId = a.id; keepSetupInputs(); render(); break;

    /* ---- sign-in steps 1, 2 and 4 ---- */
    case 'pickCollege':
      S.auth.college = a.name; S.auth.error = '';
      go('ob-campus');
      break;
    case 'pickObCampus':
      if (!campusById(a.id)?.available) break;   // coming soon: goes nowhere
      S.auth.campusId = a.id; S.auth.error = '';
      go('ob-email');
      break;
    case 'deliverInstead':
      S.fulfilment = 'delivery'; S.auth.error = '';
      go(S.cart.length ? 'cart' : 'home');
      if (S.cart.length) setSheet('location');
      break;
    case 'confirmLocation':
      await withBusy(t, async () => {
        try {
          if (await quad.locationPermission() === 'denied') throw new Error(deniedHelp());
          if (document.body.contains(t)) t.textContent = 'Finding your location…';
          await quad.confirmPresence({ onReading: (f) => {
            if (document.body.contains(t)) t.textContent = `Finding your location… ±${Math.round(f.accuracy)} m`;
          } });
          S.auth.error = '';
          drop('me'); S.me = await quad.me();
          const next = S.locationNext || { route: 'checkout', params: {} };
          S.locationNext = null;
          toast('You are on campus');
          go(next.route, next.params);
        } catch (err) {
          /* Every refusal lands here, and every one of them keeps the door
             shut. The server has already decided; this only says why. */
          S.auth.error = explain(err);
          render();
        }
      });
      break;
    case 'exportMyData':
      try {
        const data = await quad.myDataExport();
        const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url; link.download = 'echoecho-my-data.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 10_000);
      } catch (err) { toast(explain(err), 'bad'); }
      break;
    case 'askDeletion':
      try {
        const { request } = await quad.myDeletionRequest();
        if (request?.status === 'open') {
          if (!confirm('Your request is waiting for review. Cancel it?')) break;
          await quad.cancelDeletion();
          toast('Request cancelled. Your account stays as it is.');
          break;
        }
        if (request?.status === 'in_review') { toast('A person is reviewing your request. You will be told the outcome.'); break; }
        const last = request?.decision_note && ['completed', 'declined'].includes(request.status) ? `Your last request was ${request.status}: ${request.decision_note}

` : '';
        if (!confirm(`${last}Ask ECHO ECHO to delete your account? Nothing changes yet: a person reviews this and tells you what was deleted and what must be kept.`)) break;
        await quad.requestDeletion();
        toast('Request sent. Your account is unchanged for now.');
      } catch (err) { toast(explain(err), 'bad'); }
      break;
    case 'startLocation':
      positionShare?.begin();
      break;
    case 'stopLocation':
      await positionShare?.end({ reason: 'partner' });
      break;
    case 'logout':
      await quad.logout().catch(() => {});
      S.me = null; S.cart = []; drop('orders', 'me', 'notifs', 'partner');
      try { localStorage.removeItem(SIGNED_IN_KEY); } catch { /* storage blocked */ }
      go('welcome');
      break;
    case 'pickStars': {
      S.review[a.order] = { ...(S.review[a.order] || {}), [a.target]: +a.stars };
      render(); break;
    }
    case 'openDispute': {
      const d = cache.partner?.v?.deposit?.deductions?.find((x) => x.id === a.id);
      if (d) setSheet('dispute', { deduction: d });
      break;
    }
    case 'depositRefund':
      await withBusy(t, async () => {
        const out = await quad.requestDepositRefund();
        drop('partner', 'deposit'); toast(out.message || 'Refund requested'); render();
      });
      break;
    case 'closeSheet':
      /* A live reading is only good while the student is standing there, and
         an unconfirmed pin is not a choice. */
      if (S.sheet?.name === 'location') { S.gps = null; S.liveFix = null; S.pick = null; }
      setSheet(null); break;
    case 'sheetDrill': setSheet('location', { parent: a.id, parentName: a.name }); break;
    case 'sheetUp': setSheet('location'); break;
    case 'setDest':
      /* A pin comes only from the server's own answer to a map tap; the
         order re-checks it anyway. */
      Object.assign(S, destinationChosen({ id: a.id, name: a.name }, { path: S.sheet?.parentName || '',
        pin: a.pinLat ? { lat: Number(a.pinLat), lng: Number(a.pinLng) } : null }));
      render(); break;
    case 'useSpot': {
      /* The checked pin becomes the destination and the picker closes: a
         live-location spot only if the server was confident about that
         reading and the pin was not moved; otherwise a map spot. The order
         re-validates it either way. */
      const next = spotFromPick(S.pick);
      if (next) {
        Object.assign(S, next);
        S.gps = null; S.liveFix = null;
        setSheet(null); toast('Delivery spot chosen');
      } else render();
      break;
    }
    case 'usePlace': {
      const p = (cache.places?.v?.places || []).find((x) => x.id === a.id);
      if (!p) break;
      applyPick(mapPointChosen(p.lat, p.lng, { from: 'saved', placeId: p.id, label: p.label }));
      /* Its words come with it, for this order only. */
      S.checkout = { ...S.checkout, ...addrFromSaved(p), addrLoaded: true };
      S.pinFocus = true;
      render();
      await checkPick();
      break;
    }
    case 'pickLabel': {
      const key = { co: 'checkout', addr: 'addr', pl: 'placeEdit' }[a.key];
      if (!key || !S[key]) break;
      S[key] = { ...S[key], label: S[key].label === a.label ? '' : a.label };
      render(); break;
    }
    case 'inBuilding': {
      const key = { co: 'checkout', addr: 'addr', pl: 'placeEdit' }[a.key];
      if (key && S[key]) { S[key] = { ...S[key], inBuilding: true }; render(); }
      break;
    }
    case 'newPlace':
      S.placeEdit = { id: null, ...addrFromSaved(null) };
      S.pick = null; S.gps = null; S.liveFix = null;
      go('place'); break;
    case 'editPlace': {
      const p = (cache.places?.v?.places || []).find((x) => x.id === a.id);
      if (!p) break;
      S.placeEdit = { id: p.id, ...addrFromSaved(p) };
      S.pick = { pin: { lat: p.lat, lng: p.lng }, from: 'saved', inside: true, candidates: [] };
      S.gps = null; S.liveFix = null; S.pinFocus = true;
      go('place');
      checkPick();   // the outline may have moved since it was saved
      break;
    }
    case 'savePlace':
      await withBusy(t, async () => {
        if (!usablePin()) throw new Error('Put the pin on the spot first.');
        const body = { ...addrPayload(S.placeEdit), lat: S.pick.pin.lat, lng: S.pick.pin.lng };
        if (S.placeEdit.id) await quad.updatePlace(S.placeEdit.id, body); else await quad.createPlace(body);
        drop('places'); S.placeEdit = null; S.pick = null; S.gps = null; S.liveFix = null;
        toast('Place saved'); go('address');
      });
      break;
    case 'deletePlace':
      await withBusy(t, async () => {
        await quad.deletePlace(S.placeEdit.id);
        if (S.destination?.placeId === S.placeEdit.id) S.destination = { ...S.destination, placeId: null };
        drop('places'); S.placeEdit = null; S.pick = null;
        toast('Place deleted'); go('address');
      });
      break;
    case 'savePlaceFromCheckout':
      await withBusy(t, async () => {
        const spot = S.destination?.spot;
        if (!spot) throw new Error('Choose your spot on the map first.');
        const body = { ...addrPayload(S.checkout), lat: spot.lat, lng: spot.lng };
        const out = S.destination.placeId ? await quad.updatePlace(S.destination.placeId, body) : await quad.createPlace(body);
        S.destination = { ...S.destination, placeId: out.place.id, name: out.place.label };
        drop('places'); toast(`Saved as "${out.place.label}"`); render();
      });
      break;
    case 'saveAddress':
      await withBusy(t, async () => {
        await quad.saveAddress(addrPayload(S.addr));
        drop('addr'); S.addr = null; S.checkout.addrLoaded = false;
        toast('Address saved'); render();
      });
      break;
    case 'deleteAddress':
      await withBusy(t, async () => {
        await quad.deleteAddress();
        drop('addr'); S.addr = null; S.checkout = { ...S.checkout, ...addrFromSaved(null), addrLoaded: false };
        toast('Default details removed'); render();
      });
      break;
    case 'useGps': {
      /* Asked only now, because the student pressed the button. A site the
         browser has blocked cannot be re-asked: say how to unblock it. */
      if (S.gps?.status === 'locating') break;
      if (await quad.locationPermission() === 'denied') {
        S.gps = { status: 'error', code: 'denied', message: deniedHelp() }; render(); break;
      }
      S.gps = { status: 'locating', accuracy: null }; render();
      let out;
      try {
        out = await quad.locate({ onReading: (f) => {
          S.gps = { status: 'locating', accuracy: Math.round(f.accuracy) };
          const box = document.getElementById('gps-results');
          if (box) box.innerHTML = GpsStatus();
        } });
      } catch (e) {
        S.gps = { status: 'error', code: e.code || null, message: explain(e) }; render(); break;
      }
      /* The reading is drawn as approximate whatever the server made of it;
         the pin goes on it only if it could be on campus, never anywhere else. */
      S.liveFix = out.fix; S.liveFocus = true;
      const placed = gpsPointPlaced(out.fix, out);
      /* A reading that cannot be placed also removes an earlier pin from the
         delivery picker: the student asked where they are NOW, and a stale
         pin beside "you are outside" would be offered as if it answered. */
      if (placed.pick) applyPick(placed);
      else if (!editingPlace()) S.pick = null;
      S.gps = { status: 'done', reason: out.inside ? null : out.reason || 'unplaced', message: gpsMessage(out) };
      render();
      if (S.pick?.pending) await checkPick();
      break;
    }

    case 'report':
      await withBusy(t, async () => {
        await quad.createSupport({ orderId: S.sheet?.order || undefined, category: a.cat, subject: a.subject });
        setSheet(null); toast('Report sent to campus admin');
      });
      break;
    case 'cafContact':
      await withBusy(t, async () => {
        const c = await quad.vendorContact(a.id);
        toast(c.available ? `${c.name}: ${c.phone}` : c.message);
      });
      break;
    case 'handoff':
      await withBusy(t, async () => {
        const out = await quad.handoffCode(a.id);
        S.handoff[a.id] = out.code; render();
      });
      break;
    case 'rateItem':
      await withBusy(t, async () => {
        await quad.review({ orderId: a.order, orderItemId: a.line, stars: +a.stars });
        toast('Thanks for the rating');
      });
      break;
    case 'rateVendor':
      await withBusy(t, async () => {
        await quad.review({ orderId: a.order, stars: +a.stars });
        toast('Thanks for the rating');
      });
      break;

    case 'placeOrder':
      await withBusy(t, async () => {
        const digits = String(S.checkout.phone || (S.me?.user?.contactPhone || '').replace(/^\+91/, '')).replace(/\D/g, '');
        const draft = await quad.draft({
          vendorId: S.cart[0].vendorId,
          lines: S.cart.map((l) => ({ itemId: l.itemId, qty: l.qty })),
          fulfilment: S.fulfilment,
          destinationId: S.fulfilment === 'delivery' ? S.destination?.id : undefined,
          /* The delivery contact number, and the two things that turn a
             confirmed campus spot into a door somebody can find. */
          contactPhone: '+91' + digits,
          /* How to find the door (frozen onto the order by the server), and
             the map pin if the spot was chosen on the map. */
          address: S.fulfilment === 'delivery' && hasAddr(S.checkout) ? addrPayload(S.checkout) : undefined,
          /* (A saved place's pin is sent as a map spot like any other.) */
          pin: S.fulfilment === 'delivery' ? (S.destination?.pin || undefined) : undefined,
          /* Or the exact spot itself (migration 027); the server re-validates it. */
          spot: S.fulfilment === 'delivery' ? (S.destination?.spot || undefined) : undefined,
        });
        if (S.fulfilment === 'delivery' && S.destination?.placeId) quad.placeUsed(S.destination.placeId).catch(() => {});
        const intent = await quad.paymentIntent(draft.id);
        await openGateway(intent, draft);
      });
      break;

    case 'microsoftSignIn': microsoftSignIn(); break;
    case 'resendEmail':
      if (resendWait()) break;
      await withBusy(t, async () => {
        const out = await quad.sendEmailCode(S.auth.email);
        startResendClock(out.resendAfterSeconds);
        toast('A new code was accepted for delivery. Only the newest code works.');
      }, 'Sending…');
      render();
      break;
    case 'contactPhone': {
      const v = prompt('Contact mobile number (used only by the payment gateway):', S.me?.user?.contactPhone || '');
      if (v === null) break;
      await withBusy(t, async () => {
        await quad.setContactPhone(v.trim());
        drop('me'); S.me = await quad.me(); toast('Contact number saved'); render();
      });
      break;
    }
    case 'signout':
      await quad.logout().catch(() => {});
      S.me = null; S.cart = []; drop('orders', 'me', 'notifs', 'partner');
      try { localStorage.removeItem(SIGNED_IN_KEY); } catch { /* storage blocked */ }
      go('welcome');
      break;

    case 'applyPartner':
    case 'joinPartner':
      S.joinError = '';
      await withBusy(t, async () => {
        try {
          const box = document.getElementById('accept-policy');
          if (!box?.checked) {
            S.joinError = 'Tick the box to confirm you have read and accept the partner policy.';
            return render();
          }
          const out = await quad.partnerApplyWithConsent(box.dataset.policy);
          drop('deposit', 'policy');
          toast(out.message || 'Application submitted');
        } catch (e) {
          /* A legitimate refusal (not verified, already applied, applications
             closed) is shown as the server phrased it. */
          S.joinError = explain(e);
        }
        drop('me', 'notifs'); S.me = await quad.me();
        render();
      });
      break;
    case 'acceptPolicyUpdate':
      S.policyError = '';
      await withBusy(t, async () => {
        const box = document.getElementById('accept-update');
        if (!box?.checked) {
          S.policyError = 'Tick the box to confirm you have read and accept the updated policy.';
          return render();
        }
        try {
          const out = await quad.partnerAcceptPolicy(box.dataset.policy);
          toast(out.message || 'Policy accepted');
        } catch (e) {
          /* Replaced again while this page was open: the newer one is shown. */
          S.policyError = explain(e);
        }
        drop('deposit', 'policy', 'me');
        render();
      });
      break;
    case 'refreshJoin':
      S.joinError = ''; S.policyError = '';
      drop('me', 'notifs', 'deposit'); render();
      quad.me().then((m) => { S.me = m; }).catch(() => {});
      break;
    case 'leavePartner':
      if (!confirm('Leave the delivery partner programme? Your student account stays active.')) break;
      await withBusy(t, async () => { await quad.partnerLeave(); drop('me', 'partner'); S.me = await quad.me(); go('join'); });
      break;
    case 'pmKind': S.pmKind = a.v; render(); break;
    case 'pmOpen': S.pmOpen = true; render(); break;
    case 'savePayoutMethod': {
      const v = (id) => document.getElementById(id)?.value?.trim() || '';
      const body = S.pmKind === 'bank'
        ? { instrument: 'bank', holderName: v('pm-name'), accountNumber: v('pm-acct'), ifsc: v('pm-ifsc').toUpperCase() }
        : { instrument: 'upi', holderName: v('pm-name'), vpa: v('pm-vpa') };
      await withBusy(t, async () => {
        try {
          const out = await quad.setPayoutMethod(body);
          S.pmOpen = false;
          toast(out.destination.status === 'verified' ? 'Payout details verified' : 'Payout details saved; verifying');
        } catch (e) { toast(explain(e)); }
        drop('partner'); render();
      });
      break;
    }
    case 'withdraw':
      /* One key per intended withdrawal, reused on a double tap or a retry
         of the same request, so it can never pay twice. */
      S.withdrawKey ||= (crypto.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2));
      await withBusy(t, async () => {
        try {
          const out = await quad.withdraw(S.withdrawKey);
          S.withdrawKey = null;
          toast(out.state === 'paid' ? 'Paid to your account' : out.state === 'failed' ? 'The payout failed; you can retry' : 'Withdrawal requested');
        } catch (e) {
          toast(explain(e));
          if (e.status && e.status < 500) S.withdrawKey = null;
        }
        drop('partner'); render();
      });
      break;
    case 'retryWithdrawal':
      await withBusy(t, async () => {
        try { await quad.retryWithdrawal(a.id); toast('Retrying the payout'); } catch (e) { toast(explain(e)); }
        drop('partner'); render();
      });
      break;
    case 'toggleOnline':
      await withBusy(t, async () => { await quad.partnerOnline(a.v === '1'); drop('partner', 'me'); render(); });
      break;
    case 'acceptOffer':
      await withBusy(t, async () => { await quad.acceptOffer(a.id); drop('partner'); toast('Delivery accepted'); render(); });
      break;
    case 'pickupCode':
      setSheet('code', { mode: 'pickup', order: a.id, title: 'Counter code',
        help: 'Ask the counter for the pickup code for this order and enter it here.' });
      break;
    case 'doHandoff':
      setSheet('code', { mode: 'delivery', order: a.id, title: 'Student code',
        help: 'Ask the student for their delivery code and enter it here.' });
      break;

    case 'aiSend': aiSend(); break;
    case 'aiQuick': if (/^open my orders$/i.test(a.text)) go('orders'); else aiSend(a.text); break;
    case 'aiClear': S.chat.messages = []; render(); break;
  }
});

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  const btn = form.querySelector('[type=submit]');
  const kind = form.dataset.form;

  if (kind === 'setup') {
    /* No phone number here any more: it is asked for at checkout, where it
       is actually needed, as the delivery contact number. */
    const data = { name: form.name.value };
    const campusId = S.setup.campusId || myProfile()?.campus?.id;
    if (campusId) data.campusId = campusId;
    S.setup = { ...S.setup, name: data.name, error: '' };
    if (!campusId) { S.setup.error = 'Choose your campus.'; return render(); }
    await withBusy(btn, async () => {
      try {
        const profile = await quad.saveProfile(data);
        S.me = await quad.me();
        drop('vendors', 'me');
        S.setup = {};
        if (!profile.complete) {
          toast('Saved. One more step: verify your student email.', 'bad');
          return go('verify');
        }
        toast(profile.campus?.available ? 'Profile saved' : `Saved. ${profile.campus.message}`);
        const next = S.setupNext || { route: 'home', params: {} };
        S.setupNext = null;
        go(next.route, next.params);
      } catch (err) { S.setup.error = explain(err); render(); }
    });
  }

  if (kind === 'review') {
    const orderId = form.dataset.order;
    const target = form.dataset.target;
    const stars = S.review[orderId]?.[target];
    if (!stars) return;
    await withBusy(btn, async () => {
      await quad.review({ orderId, target: target === 'delivery' ? 'delivery' : undefined, stars, body: form.body.value });
      S.review[orderId] = { ...S.review[orderId], [target]: 0, [`${target}Body`]: '' };
      drop(`order:${orderId}`, 'orders');
      toast(target === 'delivery' ? 'Thanks for rating the delivery' : 'Thanks for rating the food');
    });
  }

  if (kind === 'incident') {
    const category = form.querySelector('input[name=category]:checked')?.value;
    if (!category) return toast('Choose what happened', 'bad');
    await withBusy(btn, async () => {
      const out = await quad.reportIncident(S.sheet.order, category, form.description.value);
      setSheet(null); drop('partner');
      toast(`Report ${out.code} sent to campus admin`);
    });
  }

  if (kind === 'dispute') {
    await withBusy(btn, async () => {
      await quad.disputeDeduction(S.sheet.deduction.id, form.text.value);
      setSheet(null); drop('partner');
      toast('Dispute sent. Nothing is deducted until it is decided.');
    });
  }

  if (kind === 'email') {
    /* The student types the part before the @; the domain is fixed and is
       added here. Pasting a whole address still works - the domain is
       stripped and replaced, so a personal address cannot slip through. */
    const local = form.local.value.trim().replace(/@.*$/, '').toLowerCase();
    S.auth.local = local;
    if (!local) { S.auth.error = 'Enter the part of your email before the @.'; return render(); }
    if (!/^[a-z0-9._-]+$/.test(local)) {
      S.auth.error = 'Use only letters, numbers, dots, dashes and underscores.'; return render();
    }
    S.auth.email = `${local}@${studentDomain()}`;
    await withBusy(btn, async () => {
      try {
        const out = await quad.sendEmailCode(S.auth.email);
        S.auth.email = out.email; S.auth.error = '';
        startResendClock(out.resendAfterSeconds);
        go('ob-email-code');
      } catch (err) { S.auth.error = explain(err); render(); }
    }, 'Sending…');
  }

  if (kind === 'emailcode') {
    const code = String(form.code.value || '').replace(/\D/g, '');
    if (code.length !== 6) { S.auth.error = 'Enter the 6-digit code.'; return render(); }
    await withBusy(btn, async () => {
      try { await quad.verifyEmailCode(S.auth.email, code); await otpSucceeded(form); await signedInNow(); }
      catch (err) { S.auth.error = explain(err); render(); }
    });
  }

  /* Verify screen: link a student mailbox to an account that signed in another way. */
  if (kind === 'linkemail') {
    const email = form.email.value.trim();
    await withBusy(btn, async () => {
      const out = await quad.linkEmailSend(email);
      S.verify = { email: out.email, codeSent: true };
      toast('Code sent to your university inbox');
      render();
    });
  }

  if (kind === 'linkcode') {
    const code = form.code.value.replace(/\D/g, '');
    await withBusy(btn, async () => {
      let out;
      try { out = await quad.linkEmailVerify(S.verify.email, code); } catch (e) { otpState(form, 'error'); throw e; }
      await otpSucceeded(form);
      S.verify = {};
      drop('me', 'myverif'); S.me = await quad.me();
      toast(out.verification.state === 'VERIFIED' ? 'You are a verified student' : 'Student email confirmed');
      go('profile');
    });
  }

  if (kind === 'manual') {
    await withBusy(btn, async () => {
      const out = await quad.requestManualVerification({
        name: form.name.value, roll: form.roll.value, note: form.note.value });
      drop('me', 'myverif'); S.me = await quad.me();
      toast(out.message || 'Request received');
      go('profile');
    });
  }

  if (kind === 'verify') {
    await withBusy(btn, async () => {
      /* An empty optional file input is still sent as a zero-byte file, which
         the server rightly refuses ("No file received"). Leave it out. */
      const fd = new FormData(form);
      for (const [k, v] of [...fd.entries()]) if (v instanceof File && !v.size) fd.delete(k);
      const out = await quad.submitId(fd);
      drop('me', 'myverif'); S.me = await quad.me();
      toast(out.message || 'Submitted for review');
      go('profile');
    });
  }

  if (kind === 'code') {
    const code = $('#code-in')?.value.replace(/\D/g, '');
    if (!code) return;
    const { mode, order } = S.sheet;
    await withBusy(btn, async () => {
      if (mode === 'pickup') await quad.pickupWithCode(order, code);
      else await quad.handoff(order, code);
      setSheet(null); drop('partner');
      toast(mode === 'pickup' ? 'Picked up' : 'Delivered');
    });
  }
});

/* Typing a spot's name enables saving it without re-rendering the page,
   which would take the cursor out of the field mid-word. */
function syncSaveButtons() {
  const sp = document.querySelector('[data-act="savePlace"]');
  if (sp && S.placeEdit) {
    const ok = usablePin();
    sp.disabled = !(ok && S.placeEdit.label);
    sp.textContent = !ok ? 'Put the pin on the spot first' : !S.placeEdit.label ? 'Give this place a name' : 'Save place';
  }
  const sc = document.querySelector('[data-act="savePlaceFromCheckout"]');
  if (sc) sc.disabled = !S.checkout.label;
  for (const c of document.querySelectorAll('[data-act="pickLabel"]')) {
    const st = S[{ co: 'checkout', addr: 'addr', pl: 'placeEdit' }[c.dataset.key]];
    c.setAttribute('aria-pressed', String(st?.label === c.dataset.label));
  }
}

/* An opened disclosure stays open across re-renders. */
document.addEventListener('toggle', (e) => {
  if (e.target?.matches?.('details.named')) S.namedOpen = e.target.open;
}, true);

/* Typed text survives a re-render (choosing stars or a campus redraws the screen). */
function keepSetupInputs() {
  const f = document.querySelector('[data-form=setup]');
  if (f) S.setup = { ...S.setup, name: f.name.value };
}
document.addEventListener('input', (e) => {
  /* Checkout fields keep their value in state rather than in the DOM, so a
     re-render (a toast, a cart change) does not wipe what was typed. */
  const co = e.target.closest?.('[data-co]');
  if (co) S.checkout = { ...S.checkout, [co.dataset.co]: co.value };
  const ad = e.target.closest?.('[data-addr]');
  if (ad) S.addr = { ...(S.addr || {}), [ad.dataset.addr]: ad.value };
  const pe = e.target.closest?.('[data-pl]');
  if (pe && S.placeEdit) S.placeEdit = { ...S.placeEdit, [pe.dataset.pl]: pe.value };
  /* Choosing "not listed" reveals a text field; a name enables saving. */
  if (co?.dataset.co === 'blockId' || ad?.dataset.addr === 'blockId' || pe?.dataset.pl === 'blockId') render();
  else if (pe?.dataset.pl === 'label' || co?.dataset.co === 'label') syncSaveButtons();

  const ms = e.target.closest?.('[data-menu-search]');
  if (ms) {
    S.menuQuery = ms.value;
    /* the top search and the bottom dock's search stay in step */
    document.querySelectorAll('[data-menu-search]').forEach((el) => { if (el !== ms) el.value = ms.value; });
    filterMenuDOM();
    return;
  }
  const rb = e.target.closest?.('[data-review-body]');
  if (rb) {
    const [orderId, target] = rb.dataset.reviewBody.split(':');
    S.review[orderId] = { ...(S.review[orderId] || {}), [`${target}Body`]: rb.value };
  }
});

/* Partner profile photo: uploaded as soon as it is chosen, checked by the server. */
document.addEventListener('change', async (e) => {
  const input = e.target.closest?.('[data-partner-photo]');
  if (!input || !input.files?.[0]) return;
  S.joinError = ''; S.photoBusy = true; render();
  try {
    const out = await quad.uploadPartnerPhoto(input.files[0]);
    S.photoVersion = Date.now();
    toast('Photo saved');
    S.joinNote = out.note;
  } catch (err) {
    S.joinError = explain(err);
  } finally {
    S.photoBusy = false; drop('me', 'join'); render();
  }
});

function filterMenuDOM() {
  const q = (S.menuQuery || '').trim().toLowerCase();
  const veg = S.menuVeg || 'all';
  let totalVisible = 0;
  document.querySelectorAll('.ee-menu .menusec').forEach((sec) => {
    let secVisible = 0;
    sec.querySelectorAll('[data-menu-item]').forEach((card) => {
      const okVeg = veg === 'all' || card.dataset.veg === veg;
      const okQ = !q || (card.dataset.q || '').includes(q);
      const show = okVeg && okQ;
      card.hidden = !show;
      if (show) secVisible += 1;
    });
    sec.hidden = secVisible === 0;
    totalVisible += secVisible;
  });
  const empty = document.getElementById('menu-no-match');
  if (empty) empty.hidden = totalVisible > 0;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && S.sheet) { setSheet(null); return; }
  if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'ai-in') { e.preventDefault(); aiSend(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.item-tap[data-act="openItem"]')) {
    e.preventDefault();
    e.target.click();
  }
});

/* ---------- the two checkouts --------------------------------------------
   Each resolves when the customer leaves the checkout, by ANY route: paying,
   failing, closing the sheet, or pressing Back. None of them resolves with a
   result, because none of them knows one. What actually happened is a
   question only the server can answer, and openGateway() asks it below. */
/* A gateway's script is fetched the first time checkout needs it, and only
   the one the server's intent names. Nothing on the way to checkout waits
   for a payment provider, and nobody who never pays loads one. */
const GATEWAY_SDK = {
  cashfree: 'https://sdk.cashfree.com/js/v3/cashfree.js',
  razorpay: 'https://checkout.razorpay.com/v1/checkout.js',
};
const sdkLoads = {};
function loadGateway(name) {
  sdkLoads[name] ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = GATEWAY_SDK[name]; s.async = true;
    s.onload = resolve;
    s.onerror = () => { delete sdkLoads[name]; s.remove();
      reject(new Error('Could not load the payment gateway. Check your connection and try again.')); };
    document.head.append(s);
  });
  return sdkLoads[name];
}

async function openCashfree(intent) {
  await loadGateway('cashfree');
  if (!window.Cashfree) throw new Error('Payment gateway script is not loaded on this page.');
  const cf = window.Cashfree({ mode: intent.mode === 'sandbox' ? 'sandbox' : 'production' });
  await cf.checkout({
    paymentSessionId: intent.paymentSessionId,
    redirectTarget: '_modal',
  }).catch(() => {});                    // a dismissed sheet is not an error
}

async function openRazorpay(intent) {
  await loadGateway('razorpay');
  if (!window.Razorpay) throw new Error('Payment gateway script is not loaded on this page.');
  await new Promise((resolve) => {
    const rz = new window.Razorpay({
      key: intent.keyId, order_id: intent.gatewayOrderId,
      amount: intent.amountPaise, currency: intent.currency, name: BRAND,
      handler: () => resolve(),
      modal: { ondismiss: () => resolve() },
    });
    rz.open();
  });
}

/* ---------- payment gateway handoff --------------------------------------
   The gateway's own callback only stops the spinner. The order is confirmed
   by the server's webhook, so we poll the SERVER for the real state rather
   than believing anything the browser was told. */
const PAYING_KEY = 'echo.paying';
const remember = (id) => { try { localStorage.setItem(PAYING_KEY, id); } catch { /* storage blocked */ } };
const forget = () => { try { localStorage.removeItem(PAYING_KEY); } catch { /* storage blocked */ } };

/* Asks the SERVER what happened to a payment and shows the answer. The browser
   decides nothing here. `quiet` is a return to the site: with no answer about
   that order (somebody else's, or the network), nothing is shown. */
async function followPayment(orderId, { quiet = false } = {}) {
  let known = false;
  for (let i = 0; i < 10; i++) {
    const st = await quad.paymentStatus(orderId).catch(() => null);
    known ||= !!st;
    if (st?.confirmed) { S.cart = []; go('tracking', { id: orderId }); return toast('Paid · order placed'); }
    if (st?.underReview) { go('tracking', { id: orderId }); return toast(st.message, 'bad'); }
    if (st?.payment === 'failed') { go('checkout'); return toast('Payment failed — the order was not placed.', 'bad'); }
    if (st?.orderState === 'cancelled') { go('checkout'); return toast('Payment cancelled — the order was not placed.', 'bad'); }
    if (!st && quiet) return;
    await new Promise((r) => setTimeout(r, 1200));
  }
  if (quiet && !known) return;
  go('tracking', { id: orderId });
  toast('Waiting for confirmation from the payment gateway.');
}

async function openGateway(intent, draft) {
  const proceed = confirm(
    `${draft.items.map((i) => `${i.qty}× ${i.name}`).join('\n')}\n\n` +
    `Total: ${intent.amountDisplay}\n\nContinue to payment?`);
  if (!proceed) { await quad.cancelPayment(draft.id).catch(() => {}); return; }

  /* A bank or UPI app can take the whole page away and return to the site's
     front door. This is how the customer finds their payment again. */
  remember(draft.id);
  try {
    if (intent.provider === 'cashfree') await openCashfree(intent);
    else if (intent.provider === 'razorpay') await openRazorpay(intent);
    else throw new Error(`Unknown payment provider "${intent.provider}"`);
  } catch (e) {
    forget();
    toast(e.message || 'The payment gateway could not be opened.', 'bad');
    return;
  }

  drop('orders', `order:${draft.id}`);
  await followPayment(draft.id);
  forget();
}

/* ===================== boot ============================================= */
(async function boot() {
  render();
  /* The café list waits on knowing the campus, which /campuses and
     /auth/me tell. A returning browser asks for the campus it used last
     time alongside them, and the answer is used only if that is still the
     campus; otherwise it is discarded and the right one is asked for. */
  let early = null;
  try {
    const id = localStorage.getItem(CAMPUS_KEY);
    if (id) early = { id, list: vendorsFor(id) };
  } catch { /* storage blocked: no early request */ }
  /* Until /auth/me answers, that campus is the one shown, with the list this
     browser was given last time (marked "Checking"). The fresh answer replaces
     it as soon as it comes, without waiting for the account check; if it fails,
     the remembered list stays and the minute refresh tries again. */
  lastCampus = early?.id || null;
  const kept = rememberedCafes();
  if (kept && kept.campusId === lastCampus) keep('vendors', checking(kept), kept.at);
  if (early) {
    inflight.vendors = early.list
      .then((r) => keep('vendors', r), (e) => { if (!cache.vendors?.ok) cache.vendors = { ok: false, e }; })
      .finally(() => { delete inflight.vendors; render(); });
  }
  /* The college list must not wait for the account or provider checks: on a
     server that is waking up those took far longer than the list, and nothing
     could be chosen until all three had answered. */
  S.campuses = rememberedCampuses();
  /* A screen anyone may see is drawn at once, instead of after the account check:
     on a server waking from sleep that check alone took tens of seconds, and the
     visitor saw nothing they could press. If they move on meanwhile, they stay. */
  const firstAsk = routeFromHash();
  /* Someone who was signed in last time most likely still is: Home, not the
     sign-in page, while the check runs. Only a hint for which public screen to
     draw first; the account itself is whatever /auth/me says. */
  let wasSignedIn = false;
  try { wasSignedIn = localStorage.getItem(SIGNED_IN_KEY) === '1'; } catch { /* storage blocked */ }
  const provisional = PREVIEW ? null : firstAsk ? (PUBLIC_ROUTES.includes(firstAsk.route) ? firstAsk : null)
    : { route: wasSignedIn ? 'home' : 'welcome', params: {} };
  if (provisional) { S.route = provisional.route; S.params = provisional.params; }
  render();
  const campusesAsked = quad.campuses()
    .then((r) => { S.campuses = r.campuses; rememberCampuses(r.campuses); render(); return r; })
    .catch(() => null);
  try {
    /* The preview frame shows what a signed-out visitor sees, and never the
       administrator's own account, orders or location. */
    const [me, status, campuses] = await Promise.all([PREVIEW ? { authenticated: false } : quad.me(),
      quad.authStatus().catch(() => null), campusesAsked]);
    S.campuses = campuses?.campuses || S.campuses || [];
    S.me = me.authenticated ? me : null;
    S.providers = status?.providers || null;
    try { if (signedIn()) localStorage.setItem(SIGNED_IN_KEY, '1'); else localStorage.removeItem(SIGNED_IN_KEY); } catch { /* storage blocked */ }
  } catch (e) {
    if (e instanceof Offline) {
      document.getElementById('app').innerHTML = `<div class="shell"><div class="stage"><div class="device">
        <div class="screen no-nav">${Problem(e)}</div></div></div></div>`;
      return;
    }
  }
  S.campuses ??= [];
  lastCampus = null;
  /* Back from Microsoft sign-in. Success continues exactly as a verified
     email code does; anything else returns to the email screen with the
     reason, and the email code remains right there. */
  const ms = PREVIEW ? null : microsoftReturn();
  if (ms) {
    if (ms.reason === 'ok' && signedIn()) {
      Object.assign(S.auth, { campusId: ms.saved?.campusId || '', college: ms.saved?.college || '', next: ms.saved?.next || null });
      try { await signedInNow(); return; } catch { /* fall through to the normal landing */ }
    } else if (!signedIn()) {
      /* 'ok' without a session means the cookie did not survive the trip. */
      Object.assign(S.auth, { campusId: ms.saved?.campusId || S.auth.campusId || '', college: ms.saved?.college || '',
        next: ms.saved?.next || null, error: MS_REASONS[ms.reason === 'ok' ? 'failed' : ms.reason] });
      go('ob-email', {}, { history: 'replace' });
      return;
    }
  }
  /* A link to a screen (a café's menu, Deliver with ECHO ECHO) opens that
     screen. Signed out, only the screens anyone may see are honoured. */
  const asked = routeFromHash();
  const wanted = asked && (signedIn() || PUBLIC_ROUTES.includes(asked.route)) ? asked : null;
  /* The live-location check is no longer a gate on loading the site: the
     server still refuses a self-pickup order without it, and every delivery
     order without a pin it has placed inside the campus outline. */
  const gate = !signedIn() ? null
    : profileIncomplete() && S.me.roles?.includes('student') ? 'setup'
    : null;
  const movedOn = provisional && S.route !== provisional.route;
  if (gate) {
    if (gate === 'setup') S.setupNext = wanted; else S.locationNext = wanted;
    go(gate, {}, { history: 'replace' });
  } else if (movedOn && !signedIn()) render();
  else if (wanted) go(wanted.route, wanted.params, { history: 'replace' });
  else go(signedIn() ? 'home' : 'welcome', {}, { history: 'replace' });

  /* Back from a checkout that left the page. */
  let paying = null;
  try { paying = localStorage.getItem(PAYING_KEY); } catch { /* storage blocked */ }
  if (paying && signedIn() && !PREVIEW) {
    forget();
    followPayment(paying, { quiet: true });
  }
})();

/* Campus Control's preview asks for a screen by name: public screens only. */
if (PREVIEW) {
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent) return;
    if (e.data?.type === 'echo-site-route' && PUBLIC_ROUTES.includes(e.data.route)) go(e.data.route);
  });
}

/* Back and Forward. An open sheet closes with the screen it sat on. */
window.addEventListener?.('popstate', (e) => {
  const st = e.state?.route ? e.state : routeFromHash() || { route: signedIn() ? 'home' : 'welcome', params: {} };
  go(st.route, st.params || {}, { history: 'none' });
});
