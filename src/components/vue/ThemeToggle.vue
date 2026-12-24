<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue';
import { vMagnetic } from '@/lib/magnetic';
import {
  applyThemePreference,
  readThemePreference,
  resolveTheme,
  type ThemePreference,
} from '@/lib/theme';

/* Single light/dark switch (after dhruvnairportfolio.netlify.app): a sun that
   morphs into a moon — the orb swells, a masked circle slides in to cut the
   crescent, and the rays spin away. Switching runs inside a View Transition:
   the new theme spreads out from the button inside a wobbly contour outline.
   With no stored choice, the site follows the OS until the first click. */

const buttonRef = useTemplateRef<HTMLButtonElement>('button');
const maskId = `theme-mask-${useId()}`;
const dark = ref(false);
const preference = ref<ThemePreference>('system');

let media: MediaQueryList | null = null;

function syncFromDocument() {
  dark.value = document.documentElement.dataset.theme === 'dark';
}

function onSystemChange() {
  if (preference.value !== 'system') return;
  applyThemePreference('system');
  syncFromDocument();
}

function onStorage(event: StorageEvent) {
  if (event.key !== 'theme') return;
  preference.value = readThemePreference();
  applyThemePreference(preference.value);
  syncFromDocument();
}

function setTheme(next: 'light' | 'dark') {
  preference.value = next;
  applyThemePreference(next);
  dark.value = next === 'dark';
}

/* A closed, slightly irregular outline around (x, y), scaled by k (0 → 1). */
function contour(x: number, y: number, radius: number, phase: number, k: number) {
  const points = 72;
  return `polygon(${Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const wobble =
      1 +
      0.1 * Math.sin(3 * a + phase) +
      0.06 * Math.sin(5 * a + phase * 2) +
      0.035 * Math.sin(8 * a - phase);
    const r = radius * wobble * k;
    return `${(x + Math.cos(a) * r).toFixed(1)}px ${(y + Math.sin(a) * r).toFixed(1)}px`;
  }).join(',')})`;
}

function toggle() {
  const next = dark.value ? 'light' : 'dark';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const button = buttonRef.value;

  if (!document.startViewTransition || reduceMotion || !button) {
    setTheme(next);
    return;
  }

  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  // Far enough to cover the furthest corner, with headroom for the wobble.
  const radius =
    Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) * 1.3;
  const phase = Math.random() * Math.PI * 2;
  const root = document.documentElement;

  root.classList.add('theme-switch');
  // Astro's ClientRouter names <html> (astro-…) for page transitions, so the
  // snapshot wouldn't be `root`. Pin it to `root` for this switch only.
  root.style.viewTransitionName = 'root';
  const transition = document.startViewTransition(() => setTheme(next));
  transition.ready
    .then(() =>
      root.animate(
        { clipPath: [contour(x, y, radius, phase, 0.01), contour(x, y, radius, phase, 1)] },
        {
          duration: 900,
          easing: 'cubic-bezier(.65, 0, .35, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    )
    .catch(() => {});
  transition.finished.finally(() => {
    root.classList.remove('theme-switch');
    root.style.removeProperty('view-transition-name');
  });
}

onMounted(() => {
  preference.value = readThemePreference();
  applyThemePreference(preference.value);
  dark.value = resolveTheme(preference.value) === 'dark';

  media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onSystemChange);
  window.addEventListener('storage', onStorage);
});

onBeforeUnmount(() => {
  media?.removeEventListener('change', onSystemChange);
  window.removeEventListener('storage', onStorage);
});
</script>

<template>
  <button
    ref="button"
    v-magnetic
    type="button"
    class="theme-toggle"
    :aria-label="dark ? 'Switch to light mode' : 'Switch to dark mode'"
    :aria-pressed="dark"
    @click="toggle"
  >
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <mask :id="maskId">
        <rect x="-6" y="-6" width="36" height="36" fill="#fff" />
        <circle class="theme-toggle__cut" cx="29" cy="3" r="7.2" fill="#000" />
      </mask>
      <circle
        class="theme-toggle__orb"
        cx="12"
        cy="12"
        r="5"
        fill="currentColor"
        :mask="`url(#${maskId})`"
      />
      <path
        class="theme-toggle__rays"
        d="M12 1.5v2.2M12 20.3v2.2M1.5 12h2.2M20.3 12h2.2M4.6 4.6l1.5 1.5M17.9 17.9l1.5 1.5M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
      />
    </svg>
  </button>
</template>

<style scoped>
.theme-toggle {
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
  border-radius: 50%;
  background: none;
  color: var(--color-foreground);
  cursor: pointer;
  transition:
    transform 0.16s ease-out,
    border-color 0.3s ease;
}

/* Bigger hit area without a bigger circle. */
.theme-toggle::before {
  content: '';
  position: absolute;
  inset: -5px;
}

.theme-toggle:active {
  transform: scale(0.94);
}

.theme-toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 3px;
}

.theme-toggle svg {
  display: block;
  overflow: visible;
}

.theme-toggle__orb {
  transform-origin: 12px 12px;
  transition: transform 0.5s var(--ease);
}

.theme-toggle__cut {
  transition: transform 0.5s var(--ease);
}

.theme-toggle__rays {
  transform-origin: 12px 12px;
  transition:
    transform 0.5s var(--ease),
    opacity 0.3s;
}

/* Moon: swollen orb, cut slid in, rays gone. */
html[data-theme='dark'] .theme-toggle__orb {
  transform: scale(1.55);
}

html[data-theme='dark'] .theme-toggle__cut {
  transform: translate(-13px, 6px);
}

html[data-theme='dark'] .theme-toggle__rays {
  transform: rotate(-60deg) scale(0.2);
  opacity: 0;
}

@media (max-width: 1023px) {
  .theme-toggle {
    width: 42px;
    height: 42px;
  }

  .theme-toggle svg {
    width: 20px;
    height: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .theme-toggle__orb,
  .theme-toggle__cut,
  .theme-toggle__rays {
    transition: none;
  }
}
</style>
