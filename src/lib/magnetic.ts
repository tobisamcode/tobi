import type { Directive } from 'vue';

/* v-magnetic — Dhruv Nair-style bordered button hover: a circle of colour
   grows from the exact point the cursor entered, filling the button, while
   the label colour flips. Pair with .mbtn__ico for the arrow swap.
   Styles live in global.css (.mbtn / .mbtn__fill). Tune per button with
   --fill (circle colour) and --to (label colour on hover). */

type MagneticEl = HTMLElement & { __magnetic?: (event: PointerEvent) => void };

export const vMagnetic: Directive<MagneticEl> = {
  mounted(el) {
    const fill = document.createElement('span');
    fill.className = 'mbtn__fill';
    fill.setAttribute('aria-hidden', 'true');
    el.prepend(fill);
    el.classList.add('mbtn');

    el.__magnetic = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--x', `${event.clientX - rect.left}px`);
      el.style.setProperty('--y', `${event.clientY - rect.top}px`);
      // Big enough to cover the button from any entry point.
      el.style.setProperty('--d', `${Math.ceil(Math.hypot(rect.width, rect.height) * 2.2)}px`);
    };
    el.addEventListener('pointerenter', el.__magnetic);
  },
  unmounted(el) {
    if (el.__magnetic) el.removeEventListener('pointerenter', el.__magnetic);
  },
};
