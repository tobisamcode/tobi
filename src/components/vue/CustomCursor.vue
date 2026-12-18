<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue';

const cursorRef = useTemplateRef<SVGSVGElement>('cursor');

// Mirrors korty-eo's animations/cursor.js Cursor class exactly: every
// rendered property (position, scale, opacity) eases toward its target at
// its own rate every frame. Same SVG footprint (32×32, circle r=5 in a
// 20×20 viewBox → ~16px rest / ~40px at 2.5× hover), same lerp amts.
const state = {
  tx: { previous: 0, current: 0, amt: 0.15 },
  ty: { previous: 0, current: 0, amt: 0.15 },
  scale: { previous: 1, current: 1, amt: 0.15 },
  opacity: { previous: 0, current: 0, amt: 0.1 },
};

const mouse = { x: 0, y: 0 };
let bounds = { width: 32, height: 32 };
let raf = 0;
let started = false;

function lerp(start: number, end: number, amt: number) {
  return start + (end - start) * amt;
}

function render() {
  state.tx.current = mouse.x - bounds.width / 2;
  state.ty.current = mouse.y - bounds.height / 2;

  for (const key of Object.keys(state) as (keyof typeof state)[]) {
    state[key].previous = lerp(state[key].previous, state[key].current, state[key].amt);
  }

  if (cursorRef.value) {
    cursorRef.value.style.transform =
      `translate3d(${state.tx.previous}px, ${state.ty.previous}px, 0) ` +
      `scale(${state.scale.previous})`;
    cursorRef.value.style.opacity = String(state.opacity.previous);
  }

  raf = requestAnimationFrame(render);
}

function onMouseMove(event: MouseEvent) {
  mouse.x = event.clientX;
  mouse.y = event.clientY;

  if (!started && cursorRef.value) {
    started = true;
    bounds = cursorRef.value.getBoundingClientRect();
    state.tx.previous = state.tx.current = mouse.x - bounds.width / 2;
    state.ty.previous = state.ty.current = mouse.y - bounds.height / 2;
    state.opacity.current = 1;
  }
}

function enter() {
  state.scale.current = 2.5;
  state.opacity.current = 0.5;
}

function leave() {
  state.scale.current = 1;
  state.opacity.current = 1;
}

function onPointerOver(event: PointerEvent) {
  const target = (event.target as HTMLElement | null)?.closest('a, button');
  if (!target) return;
  // Ignore Astro/dev chrome so only real site links grow the cursor
  if (target.closest('astro-dev-toolbar, #dev-toolbar-root')) return;
  enter();
}

function onPointerOut(event: PointerEvent) {
  const target = (event.target as HTMLElement | null)?.closest('a, button');
  if (!target) return;
  if (target.closest('astro-dev-toolbar, #dev-toolbar-root')) return;
  const related = event.relatedTarget as HTMLElement | null;
  if (related && target.contains(related)) return;
  leave();
}

onMounted(() => {
  window.addEventListener('mousemove', onMouseMove);
  document.addEventListener('pointerover', onPointerOver);
  document.addEventListener('pointerout', onPointerOut);
  raf = requestAnimationFrame(render);
});

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('pointerover', onPointerOver);
  document.removeEventListener('pointerout', onPointerOut);
  cancelAnimationFrame(raf);
});
</script>

<template>
  <!-- Same markup as korty-eo: 32×32 SVG, viewBox 20, circle r=5 (~16px rest). -->
  <svg
    ref="cursor"
    class="custom-cursor pointer-events-none fixed top-0 left-0 z-10 opacity-0"
    width="32"
    height="32"
    viewBox="0 0 20 20"
    aria-hidden="true"
  >
    <circle class="custom-cursor__inner" cx="10" cy="10" r="5" />
  </svg>
</template>

<style scoped>
.custom-cursor__inner {
  fill: var(--color-primary-light);
  stroke: none;
  opacity: 0.7;
}

/* Same device gate korty-eo uses: a real cursor beats an imitation one on
   touch devices, and there's no hover state to represent below tablet width. */
@media not all and (pointer: fine) {
  .custom-cursor {
    display: none;
  }
}

@media (max-width: 768px) {
  .custom-cursor {
    display: none;
  }
}
</style>
