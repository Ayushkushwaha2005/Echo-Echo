/* ==========================================================================
   ECHO ECHO — CUSTOM LIQUID-GLASS CURSOR (Desktop fine pointers only)

   · Inner rose dot tracks pointermove with zero latency.
   · Outer frosted liquid-glass ring follows with smooth damped lerp and
     sleeps automatically once settled (zero idle CPU).
   · Expands into a subtle rose-glass halo on buttons, links, cards & tabs.
   · Yields seamlessly to native OS cursors inside text inputs / selects.
   · Disabled automatically on touch devices, reduced-motion, and iframes.
   ========================================================================== */

const INTERACTIVE = 'a, button, [role="button"], [role="tab"], summary, label.chip, .cafcard, .ee-cafcard, .ee-pick, .featured-dish, .ec-card, .item-tap, .chip, .btn, .cc-navbtn, .railbtn, .oh-tab, .wz-tab, .chat-tab, .chat-row, .cts, .cc-sitechip';
const NATIVE_TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]';

let started = false;

export function initCursor() {
  if (started) return;
  if (typeof window === 'undefined' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.self !== window.top) return;   // skip inside admin preview iframe
  started = true;

  const dot = document.createElement('div');
  dot.className = 'ee-cur-dot';
  dot.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('div');
  ring.className = 'ee-cur-ring';
  ring.setAttribute('aria-hidden', 'true');

  document.body.append(ring, dot);

  const root = document.documentElement;
  let tx = -100, ty = -100;
  let rx = -100, ry = -100;
  let visible = false;
  let raf = 0;

  const tick = () => {
    const dx = tx - rx;
    const dy = ty - ry;
    rx += dx * 0.19;
    ry += dy * 0.19;
    ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
    if (Math.abs(dx) > 0.12 || Math.abs(dy) > 0.12) {
      raf = requestAnimationFrame(tick);
    } else {
      rx = tx; ry = ty;
      ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
      raf = 0;
    }
  };

  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  const setTargetState = (el) => {
    if (!(el instanceof Element)) {
      dot.classList.remove('is-hover', 'is-text');
      ring.classList.remove('is-hover', 'is-text');
      return;
    }
    const isText = !!el.closest(NATIVE_TEXT);
    const isHit = !isText && !!el.closest(INTERACTIVE);
    dot.classList.toggle('is-text', isText);
    ring.classList.toggle('is-text', isText);
    dot.classList.toggle('is-hover', isHit);
    ring.classList.toggle('is-hover', isHit);
  };

  window.addEventListener?.('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    tx = e.clientX; ty = e.clientY;
    if (!visible) {
      visible = true;
      rx = tx; ry = ty;
      root.classList.add('ee-cursor-on');
      dot.classList.add('is-on');
      ring.classList.add('is-on');
    }
    dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    setTargetState(e.target);
    kick();
  }, { passive: true });

  window.addEventListener?.('pointerdown', (e) => {
    if (!visible || e.pointerType === 'touch') return;
    dot.classList.add('is-down');
    ring.classList.add('is-down');
  }, { passive: true });

  window.addEventListener?.('pointerup', () => {
    dot.classList.remove('is-down');
    ring.classList.remove('is-down');
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    visible = false;
    dot.classList.remove('is-on', 'is-down');
    ring.classList.remove('is-on', 'is-down');
  }, { passive: true });

  window.addEventListener?.('blur', () => {
    visible = false;
    dot.classList.remove('is-on', 'is-down');
    ring.classList.remove('is-on', 'is-down');
  });
}
