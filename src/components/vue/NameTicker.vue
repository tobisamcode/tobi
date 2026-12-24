<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from 'vue';
import gsap from 'gsap';

/* Endless horizontal name ticker, after joshwhite.design's LogoTicker: two
   identical groups in a track, slid left forever and wrapped at one group's
   width so the loop is seamless. Scroll velocity (fed in via setVelocity)
   speeds it up, then it eases back to the base drift. */

const props = withDefaults(
  defineProps<{
    text: string;
    /** Copies per group — enough that one group always outruns the viewport. */
    repeat?: number;
  }>(),
  { repeat: 2 },
);

const rootRef = useTemplateRef<HTMLElement>('root');
const trackRef = useTemplateRef<HTMLElement>('track');

/* Base drift as a share of viewport width per second. */
const BASE_SPEED = 0.08;
const MAX_BOOST = 6;

let pos = 0;
let boost = 0;
let targetBoost = 0;
let visible = true;
let observer: IntersectionObserver | null = null;
let setX: ((value: number) => void) | null = null;

function tick(_time: number, deltaMs: number) {
  const track = trackRef.value;
  if (!track || !visible || !setX) return;
  const dt = Math.min(deltaMs, 50) / 1000;
  // Ease towards the scroll-driven target, and let the target decay.
  boost += (targetBoost - boost) * Math.min(1, dt * 5);
  targetBoost *= Math.max(0, 1 - dt * 3);
  const groupWidth = track.scrollWidth / 2;
  pos = gsap.utils.wrap(-groupWidth, 0, pos - window.innerWidth * BASE_SPEED * (1 + boost) * dt);
  setX(pos);
}

/** Scroll speed from the page (Locomotive's `speed`, px per frame-ish). */
function setVelocity(speed: number) {
  targetBoost = Math.min(Math.abs(speed) * 0.4, MAX_BOOST);
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const track = trackRef.value;
  const root = rootRef.value;
  if (!track || !root) return;

  setX = gsap.quickSetter(track, 'x', 'px') as (value: number) => void;
  observer = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
  });
  observer.observe(root);
  gsap.ticker.add(tick);
});

onUnmounted(() => {
  gsap.ticker.remove(tick);
  observer?.disconnect();
});

defineExpose({ setVelocity });
</script>

<template>
  <div ref="root" class="ticker">
    <span class="sr-only">{{ props.text }}</span>
    <div ref="track" class="ticker__track" aria-hidden="true">
      <div v-for="group in 2" :key="group" class="ticker__group">
        <span v-for="copy in props.repeat" :key="copy" class="ticker__item">{{ props.text }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ticker {
  width: 100%;
  overflow: clip;
  user-select: none;
}

.ticker__track {
  display: flex;
  width: max-content;
  will-change: transform;
}

.ticker__group {
  display: flex;
  flex-shrink: 0;
}

.ticker__item {
  flex-shrink: 0;
  padding-right: 0.45em;
  font-family: var(--font-display);
  font-size: clamp(4.5rem, 16vw, 15rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
  text-transform: uppercase;
  white-space: nowrap;
}
</style>
