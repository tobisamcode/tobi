<script setup lang="ts">
import { nextTick, onMounted, useTemplateRef } from 'vue';

defineProps<{
  src: string;
  alt: string;
  width: number | string;
  height: number | string;
  frameClass?: string;
}>();

const root = useTemplateRef<HTMLElement>('root');
const imgEl = useTemplateRef<HTMLImageElement>('img');

function markLoaded() {
  root.value?.classList.add('is-loaded');
}

onMounted(async () => {
  await nextTick();
  const img = imgEl.value;
  if (img?.complete && img.naturalWidth > 0) markLoaded();
});
</script>

<template>
  <div ref="root" class="life-frame" :class="frameClass">
    <span class="life-frame__placeholder" aria-hidden="true" />
    <!-- Media wrapper owns hover scale (transform-only = smooth GPU).
         Blur stays on the img for load only, then is removed. -->
    <div class="life-frame__media">
      <img
        ref="img"
        :src="src"
        :alt="alt"
        :width="width"
        :height="height"
        loading="lazy"
        decoding="async"
        class="life-frame__img"
        @load="markLoaded"
      />
    </div>
  </div>
</template>

<style scoped>
.life-frame {
  position: relative;
  overflow: hidden;
  /* Light: page cream. Dark: solid black inset. */
  background: var(--color-background);
}

:global([data-theme='dark']) .life-frame {
  background: #000;
}

.life-frame__placeholder {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      110deg,
      transparent 25%,
      color-mix(in srgb, var(--color-foreground) 8%, transparent) 40%,
      transparent 55%
    ),
    color-mix(in srgb, var(--color-muted) 28%, var(--color-background));
  background-size: 200% 100%, 100% 100%;
  animation: life-shimmer 1.35s ease-in-out infinite;
  filter: blur(12px);
  transform: scale(1.15);
  z-index: 0;
  pointer-events: none;
}

.life-frame__media {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  transform: scale(1);
  transform-origin: center center;
  /* Hover scale is driven by GSAP in ProfilePage — no CSS transition here */
}

.life-frame__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  opacity: 0;
  filter: blur(18px);
  transition:
    opacity 0.5s ease,
    filter 0.55s ease;
}

.life-frame.is-loaded .life-frame__img {
  opacity: 1;
  /* Drop filter entirely after load so hover transform stays compositor-friendly */
  filter: none;
}

.life-frame.is-loaded .life-frame__placeholder {
  opacity: 0;
  animation: none;
  transition: opacity 0.35s ease;
  pointer-events: none;
}

@keyframes life-shimmer {
  0% {
    background-position: 100% 0, 0 0;
  }
  100% {
    background-position: -100% 0, 0 0;
  }
}

.life-frame--sm {
  width: 96px;
  height: 96px;
}

.life-frame--md {
  width: 100%;
  aspect-ratio: 1;
  min-height: 0;
}

.life-frame--wide {
  width: 100%;
  aspect-ratio: 4 / 3;
  grid-column: 1 / -1;
}

@media (min-width: 769px) {
  .life-frame--wide {
    grid-column: span 2;
  }
}

.life-frame--lg {
  width: min(220px, 42vw);
  height: min(280px, 54vw);
  flex-shrink: 0;
}

@media (min-width: 769px) {
  .life-frame--lg {
    width: 240px;
    height: 300px;
  }
}
</style>
