<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from 'vue';
import type LocomotiveScrollType from 'locomotive-scroll';
import 'locomotive-scroll/dist/locomotive-scroll.css';

const props = withDefaults(
  defineProps<{
    direction?: 'vertical' | 'horizontal';
    smooth?: boolean;
    lerp?: number;
    getSpeed?: boolean;
  }>(),
  {
    direction: 'vertical',
    smooth: true,
    // Matches korty-eo profile: lerp 0.1
    lerp: 0.1,
    getSpeed: true,
  },
);

const elRef = useTemplateRef<HTMLElement>('el');

let locomotive: LocomotiveScrollType | null = null;

onMounted(async () => {
  const el = elRef.value;
  if (!el) return;

  // Dynamic import — locomotive-scroll touches `document` at module load.
  const { default: LocomotiveScroll } = await import('locomotive-scroll');

  locomotive = new LocomotiveScroll({
    el,
    smooth: props.smooth,
    lerp: props.lerp,
    direction: props.direction,
    getSpeed: props.getSpeed,
    // korty defaults disable smooth below 1024px — keep it on everywhere
    tablet: {
      smooth: true,
      breakpoint: 1024,
    },
    smartphone: {
      smooth: true,
    },
  });
});

onUnmounted(() => {
  locomotive?.destroy();
  locomotive = null;
});

defineExpose({
  locomotive: () => locomotive,
  update: () => locomotive?.update(),
  el: () => elRef.value,
});
</script>

<template>
  <div ref="el" class="js-locomotive" data-scroll-container>
    <slot />
  </div>
</template>

<style>
/* Mirrors korty-eo LocomotiveScroll/style.scss */
.has-scroll-smooth body {
  overflow: hidden;
}

.has-scroll-smooth .js-locomotive {
  min-height: 100vh;
  width: 100%;
}
</style>
