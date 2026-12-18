<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Slightly different stroke so each mark feels hand-drawn, not stamped. */
    variant?: 'a' | 'b' | 'c' | 'd';
  }>(),
  { variant: 'a' },
);

const paths: Record<'a' | 'b' | 'c' | 'd', string> = {
  // Fine canvas-like wobbles — imperfect, not geometric waves.
  a: 'M1.2 5.1 C12 3.2, 28 6.4, 41 4.8 C55 3.1, 72 6.2, 88 4.4 C93 3.9, 97.5 5.2, 99 4.7',
  b: 'M0.8 4.4 C14 6.1, 26 3.5, 39 5.2 C53 6.8, 67 3.6, 81 5 C90 5.8, 96 3.9, 99.2 4.6',
  c: 'M1 4.8 C18 3.6, 35 5.9, 52 4.2 C68 2.8, 84 5.5, 98.5 4.5',
  d: 'M0.5 5.4 C11 3.8, 23 6.5, 36 4.6 C49 2.9, 61 6.1, 74 4.9 C85 3.9, 93 5.6, 99.4 4.3',
};
</script>

<template>
  <span class="hand-underline">
    <span class="hand-underline__text"><slot /></span>
    <svg
      class="hand-underline__mark"
      viewBox="0 0 100 8"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        :d="paths[variant]"
        fill="none"
        stroke="var(--color-primary-deep)"
        stroke-width="1.35"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  </span>
</template>

<style scoped>
.hand-underline {
  position: relative;
  display: inline-block;
  white-space: nowrap;
}

.hand-underline__text {
  position: relative;
  z-index: 1;
}

.hand-underline__mark {
  position: absolute;
  left: -2%;
  bottom: -0.12em;
  width: 104%;
  height: 0.38em;
  overflow: visible;
  pointer-events: none;
  z-index: 0;
}
</style>
