<script setup lang="ts">
/**
 * Route-change transition (korty-eo Exit pattern) with "TN".
 * Never runs on first app mount — LandingPageReveal owns that.
 *
 * Curtain motion uses CSS transitions (reliable). Letter motion uses GSAP
 * (same as korty Exit spans: rise from clipped yPercent, then fade).
 */
import { onMounted } from 'vue';
import gsap from 'gsap';
import { navigate } from 'astro:transitions/client';

const FLAG = '__tobiPageTransitionWired_v15';

function exitEl() {
  return document.querySelector<HTMLElement>('.c-exit');
}

function exitSpans() {
  return gsap.utils.toArray<HTMLElement>('.exit-span');
}

function waitForTransform(el: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      el.removeEventListener('transitionend', done);
      resolve();
    };
    const done = (event: TransitionEvent) => {
      if (event.propertyName !== 'transform') return;
      finish();
    };
    el.addEventListener('transitionend', done);
    // Fallback if transitionend doesn't fire
    window.setTimeout(finish, 1700);
  });
}

/** Hide letters under the .ov-h clip so they never flash mid-curtain. */
function parkSpans(spans: HTMLElement[]) {
  gsap.killTweensOf(spans);
  gsap.set(spans, {
    yPercent: 100,
    skewY: 10,
    opacity: 0,
  });
}

async function playLeaveCover(): Promise<void> {
  const el = exitEl();
  const spans = exitSpans();
  if (!el) return;

  parkSpans(spans);

  // Clear any leftover GSAP inline transforms so CSS classes can drive motion
  gsap.set(el, { clearProps: 'transform,translate,y,yPercent' });
  el.style.transform = '';
  el.style.translate = '';

  el.classList.remove('is-uncovering');
  el.classList.add('is-covering');
  await waitForTransform(el);

  // TN letters rise from below the clip (korty leave), then fade —
  // curtain stays covering. Hard timeout so a stuck tween can't block nav.
  await Promise.race([
    new Promise<void>((resolve) => {
      const tl = gsap.timeline({ onComplete: resolve });
      // Still clipped below .ov-h — safe to show before rising.
      tl.set(spans, { opacity: 1, yPercent: 100, skewY: 10 })
        .to(spans, {
          yPercent: 0,
          skewY: 0,
          duration: 1,
          stagger: { amount: 0.1 },
          ease: 'power2.out',
        })
        .to(spans, {
          opacity: 0,
          duration: 1,
          ease: 'power2.out',
        });
    }),
    new Promise<void>((resolve) => window.setTimeout(resolve, 2500)),
  ]);

  parkSpans(spans);
}

async function playLeaveUncover(): Promise<void> {
  const el = exitEl();
  if (!el) return;

  parkSpans(exitSpans());

  gsap.set(el, { clearProps: 'transform,translate,y,yPercent' });
  el.style.transform = '';
  el.style.translate = '';

  // Keep covering (y=0), then slide up and out (y=-100%)
  el.classList.add('is-uncovering');
  el.classList.remove('is-covering');
  await waitForTransform(el);

  // Reset below the viewport without animating
  el.style.transition = 'none';
  el.classList.remove('is-uncovering');
  void el.offsetHeight;
  el.style.transition = '';

  parkSpans(exitSpans());
}

function isModifiedClick(event: MouseEvent) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

function samePath(href: string) {
  try {
    const url = new URL(href, window.location.href);
    return (
      url.origin === window.location.origin &&
      url.pathname === window.location.pathname &&
      url.search === window.location.search
    );
  } catch {
    return true;
  }
}

onMounted(() => {
  const w = window as Window & {
    [FLAG]?: boolean;
    __tobiPendingUncover?: boolean;
    __tobiNavigating?: boolean;
  };
  if (w[FLAG]) return;
  w[FLAG] = true;

  parkSpans(exitSpans());

  document.addEventListener(
    'click',
    (event) => {
      if (w.__tobiNavigating) return;
      if (isModifiedClick(event)) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest('a');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute('data-astro-reload')) return;
      if (anchor.target && anchor.target !== '_self') return;

      const href = anchor.href;
      if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) return;

      let url: URL;
      try {
        url = new URL(href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (samePath(href)) return;

      event.preventDefault();
      event.stopPropagation();

      w.__tobiNavigating = true;
      void (async () => {
        try {
          await playLeaveCover();
          w.__tobiPendingUncover = true;
          await navigate(url.pathname + url.search + url.hash);
        } finally {
          w.__tobiNavigating = false;
        }
      })();
    },
    true,
  );

  document.addEventListener('astro:after-swap', () => {
    if (!w.__tobiPendingUncover) return;

    const curtain = exitEl();
    if (curtain) {
      // Stay covering through the swap
      curtain.classList.add('is-covering');
      curtain.classList.remove('is-uncovering');
    }

    parkSpans(exitSpans());

    w.__tobiPendingUncover = false;
    requestAnimationFrame(() => {
      void playLeaveUncover();
    });
  });
});
</script>

<template>
  <span class="page-transition-root" hidden />
</template>
