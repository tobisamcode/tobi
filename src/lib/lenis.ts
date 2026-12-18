import type Lenis from 'lenis';

/* Shared handle to the site-wide Lenis instance (created by LenisScroll.vue in
   BaseLayout). Islands are separate Vue apps but share this module, so any of
   them can read scroll velocity or pause scrolling through it. */

let instance: Lenis | null = null;
const listeners = new Set<(lenis: Lenis) => void>();

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
  if (lenis) listeners.forEach((fn) => fn(lenis));
}

export function getLenis(): Lenis | null {
  return instance;
}

/** Runs now if Lenis exists, otherwise as soon as it's created. */
export function onLenis(fn: (lenis: Lenis) => void): () => void {
  if (instance) fn(instance);
  listeners.add(fn);
  return () => listeners.delete(fn);
}
