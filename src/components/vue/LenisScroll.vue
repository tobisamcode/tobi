<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setLenis } from '@/lib/lenis';

gsap.registerPlugin(ScrollTrigger);

/* Site-wide smooth scroll (as on joshwhite.design). Slows and eases wheel
   input so scroll-scrubbed GSAP animations play out instead of jumping.
   Touch stays native; skipped entirely for reduced motion. */

let lenis: Lenis | null = null;
const raf = (time: number) => lenis?.raf(time * 1000);

/* Let elements that scroll on their own (e.g. an expanded experience card)
   keep the wheel while they actually have room to scroll. */
function prevent(node: HTMLElement) {
  if (node.closest('[data-lenis-prevent]')) return true;
  const scroller = node.closest<HTMLElement>('.x-card');
  return Boolean(scroller && scroller.scrollHeight > scroller.clientHeight + 1);
}

// ClientRouter swaps the page and jumps to the top — keep Lenis in step.
function onAfterSwap() {
  lenis?.scrollTo(0, { immediate: true, force: true });
  lenis?.resize();
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  lenis = new Lenis({
    lerp: 0.075,
    wheelMultiplier: 0.75,
    prevent,
    autoRaf: false,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  document.addEventListener('astro:after-swap', onAfterSwap);
  setLenis(lenis);
});

onUnmounted(() => {
  document.removeEventListener('astro:after-swap', onAfterSwap);
  gsap.ticker.remove(raf);
  lenis?.destroy();
  lenis = null;
  setLenis(null);
});
</script>

<template>
  <span hidden />
</template>
