<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import RollText from '@/components/vue/RollText.vue';
import { getLenis } from '@/lib/lenis';

/* Sticky bottom pill that grows into a bottom sheet (mobile/tablet only —
   hidden from 1024px where the desktop navigation takes over). Mounted once
   in BaseLayout and persisted across ClientRouter navigations. The panel is
   always laid out at full size; a clip-path animates it between the pill
   shape and the open sheet, so it reads as the pill growing out. */

interface MenuItem {
  href: string;
  note: string;
  /* Label split so single glyphs can switch to the serif face. */
  parts: { text: string; serif?: boolean }[];
}

const items: MenuItem[] = [
  {
    href: '/',
    note: 'Intro, focus areas, and the quick version.',
    parts: [{ text: 'H' }, { text: 'O', serif: true }, { text: 'ME' }],
  },
  {
    href: '/works',
    note: 'Selected builds and the systems behind them.',
    parts: [{ text: 'W' }, { text: 'O', serif: true }, { text: 'RKS' }],
  },
  {
    href: '/experience',
    note: 'Roles, teams, and what he shipped end to end.',
    parts: [{ text: 'EXPERIENCE' }],
  },
  {
    href: '/#stacks',
    note: 'Tools and languages he ships with daily.',
    parts: [{ text: 'STACKS' }],
  },
];

const open = ref(false);
/* Persisted island — kept in sync with the route so the current page's
   link is dropped from the list. */
const currentPath = ref('/');
const panel = useTemplateRef<HTMLElement>('panel');
const toggleButton = useTemplateRef<HTMLButtonElement>('toggleButton');

/* Swipe-down-to-close, tracked from the grab area at the top of the sheet. */
const dragY = ref(0);
const dragging = ref(false);
let dragStartY = 0;
let dragStartTime = 0;

function close() {
  open.value = false;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    close();
    toggleButton.value?.focus();
  }
}

function onDragStart(event: PointerEvent) {
  if (!open.value) return;
  dragging.value = true;
  dragStartY = event.clientY;
  dragStartTime = performance.now();
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function onDragMove(event: PointerEvent) {
  if (!dragging.value) return;
  // Resist upward pulls; follow downward ones 1:1.
  const delta = event.clientY - dragStartY;
  dragY.value = delta < 0 ? delta * 0.2 : delta;
}

function onDragEnd() {
  if (!dragging.value) return;
  const velocity = dragY.value / Math.max(performance.now() - dragStartTime, 1);
  const height = panel.value?.offsetHeight ?? 400;
  if (dragY.value > height * 0.25 || velocity > 0.5) close();
  dragging.value = false;
  dragY.value = 0;
}

/* PageTransition swallows same-origin link clicks in the document capture
   phase, so the links' own @click never fires. Window capture runs first. */
function onLinkClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.('a');
  if (link && panel.value?.contains(link)) close();
}

function onAfterSwap() {
  currentPath.value = window.location.pathname;
  close();
}

/* Hide the link to the page you're on (hash links like /#stacks always stay),
   and number the rest by position. */
const visibleItems = computed(() =>
  items
    .filter((item) => item.href.includes('#') || item.href !== currentPath.value)
    .map((item, i) => ({ ...item, index: String(i + 1).padStart(2, '0') })),
);

let desktop: MediaQueryList | null = null;

function onBreakpointChange(event: MediaQueryListEvent) {
  if (event.matches) close();
}

watch(open, async (isOpen) => {
  document.documentElement.style.overflow = isOpen ? 'hidden' : '';
  // Smooth scroll ignores overflow — pause it explicitly while the sheet is open.
  if (isOpen) getLenis()?.stop();
  else getLenis()?.start();
  if (isOpen) {
    await nextTick();
    panel.value?.querySelector<HTMLElement>('.m-menu__link')?.focus({ preventScroll: true });
  }
});

onMounted(() => {
  currentPath.value = window.location.pathname;
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('click', onLinkClick, true);
  document.addEventListener('astro:after-swap', onAfterSwap);
  desktop = window.matchMedia('(min-width: 1024px)');
  desktop.addEventListener('change', onBreakpointChange);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  window.removeEventListener('click', onLinkClick, true);
  document.removeEventListener('astro:after-swap', onAfterSwap);
  desktop?.removeEventListener('change', onBreakpointChange);
  document.documentElement.style.overflow = '';
});
</script>

<template>
  <!-- .stop keeps wheel/touch from reaching Locomotive's window listeners
       (the profile page), so the page doesn't scroll behind the sheet. -->
  <div
    class="m-menu"
    :class="{ 'is-open': open, 'is-dragging': dragging }"
    @wheel.stop
    @touchmove.stop
  >
    <div class="m-menu__backdrop" aria-hidden="true" @click="close" />

    <nav
      id="mobile-menu-panel"
      ref="panel"
      class="m-menu__panel"
      aria-label="Main"
      :style="dragY ? { transform: `translateY(${dragY}px)` } : undefined"
    >
      <div
        class="m-menu__grab"
        @pointerdown="onDragStart"
        @pointermove="onDragMove"
        @pointerup="onDragEnd"
        @pointercancel="onDragEnd"
      >
        <span class="m-menu__handle" aria-hidden="true" />
        <div class="m-menu__head" style="--i: 0">
          <span>Menu</span>
          <span>({{ String(visibleItems.length).padStart(2, '0') }})</span>
        </div>
      </div>

      <ul class="m-menu__list" :inert="!open">
        <li
          v-for="(item, i) in visibleItems"
          :key="item.href"
          class="m-menu__item"
          :style="{ '--i': i + 1 }"
        >
          <a :href="item.href" class="m-menu__link">
            <sup class="m-menu__index">{{ item.index }}</sup>
            <RollText>
              <template v-for="part in item.parts" :key="part.text">
                <span v-if="part.serif" class="font-serif">{{ part.text }}</span>
                <template v-else>{{ part.text }}</template>
              </template>
            </RollText>
          </a>
          <p class="m-menu__note">{{ item.note }}</p>
        </li>
      </ul>

      <button
        ref="toggleButton"
        type="button"
        class="m-menu__toggle"
        aria-controls="mobile-menu-panel"
        :aria-expanded="open"
        @click="open = !open"
      >
        <span class="m-menu__toggle-label">
          <span>Menu</span>
          <span aria-hidden="true">Close</span>
        </span>
        <span class="m-menu__icon" aria-hidden="true"><span /><span /></span>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.m-menu {
  --pill-h: 3rem;
  --pill-w: 9.5rem;
  --gap: max(0.75rem, env(safe-area-inset-bottom));
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  --duration: 0.7s;
}

@media (min-width: 1024px) {
  .m-menu {
    display: none;
  }
}

.m-menu__backdrop {
  position: fixed;
  inset: 0;
  /* Below the preloader (20+) and the page-exit curtain (40). */
  z-index: 18;
  background: color-mix(in srgb, var(--color-background) 55%, transparent);
  backdrop-filter: blur(6px);
  opacity: 0;
  pointer-events: none;
  /* Tapping/clicking the backdrop closes the sheet. */
  cursor: pointer;
  transition: opacity 0.45s ease;
}

.is-open .m-menu__backdrop {
  opacity: 1;
  pointer-events: auto;
}

/* Inverted surface so the pill reads in both themes. */
.m-menu__panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: var(--gap);
  z-index: 19;
  width: min(100vw - 1rem, 30rem);
  margin-inline: auto;
  padding: 0 1.25rem calc(var(--pill-h) + 1.25rem);
  background: var(--color-foreground);
  color: var(--color-background);
  clip-path: inset(
    calc(100% - var(--pill-h)) calc((100% - var(--pill-w)) / 2) 0 round calc(var(--pill-h) / 2)
  );
  transition:
    clip-path var(--duration) var(--ease),
    transform 0.5s var(--ease);
}

.is-open .m-menu__panel {
  clip-path: inset(0 round 1.5rem);
}

.is-dragging .m-menu__panel {
  transition: none;
}

.m-menu__grab {
  padding-top: 0.625rem;
  cursor: grab;
  touch-action: none;
}

.is-dragging .m-menu__grab {
  cursor: grabbing;
}

.m-menu__handle {
  display: block;
  width: 2.5rem;
  height: 0.25rem;
  margin: 0 auto 1.25rem;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.25;
}

.m-menu__head {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  opacity: 0.6;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.m-menu__list {
  list-style: none;
  margin: 0.75rem 0 0;
  padding: 0;
}

.m-menu__item {
  padding: 1rem 0;
  border-bottom: 1px solid color-mix(in srgb, var(--color-background) 18%, transparent);
}

.m-menu__item:last-child {
  border-bottom: 0;
}

/* Rise in after the panel starts growing; drop out instantly on close. */
.m-menu__head,
.m-menu__item {
  opacity: 0;
  transform: translateY(1rem);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.is-open .m-menu__head,
.is-open .m-menu__item {
  opacity: 1;
  transform: none;
  transition:
    opacity 0.5s ease calc(0.15s + var(--i) * 0.06s),
    transform 0.7s var(--ease) calc(0.15s + var(--i) * 0.06s);
}

.is-open .m-menu__head {
  opacity: 0.6;
}

.m-menu__link {
  display: inline-flex;
  align-items: flex-start;
  gap: 0.4rem;
  color: inherit;
  text-decoration: none;
  font-size: clamp(2.5rem, 12vw, 3.5rem);
  font-weight: 300;
  letter-spacing: -0.06em;
  line-height: 1;
}

.m-menu__link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 4px;
}

.m-menu__index {
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1;
  top: 0;
}

.m-menu__note {
  margin: 0.5rem 0 0;
  font-size: 0.875rem;
  line-height: 1.3;
  opacity: 0.6;
}

.m-menu__toggle {
  position: absolute;
  left: 50%;
  bottom: 0;
  translate: -50% 0;
  width: var(--pill-w);
  height: var(--pill-h);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: uppercase;
  cursor: pointer;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.m-menu__toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -4px;
}

/* Menu ↔ Close label roll, clipped to one line. */
.m-menu__toggle-label {
  display: grid;
  height: 1.2em;
  line-height: 1.2;
  overflow: hidden;
}

.m-menu__toggle-label > span {
  grid-area: 1 / 1;
  transition: transform 0.5s var(--ease);
}

.m-menu__toggle-label > span:last-child {
  transform: translateY(100%);
}

.is-open .m-menu__toggle-label > span:first-child {
  transform: translateY(-100%);
}

.is-open .m-menu__toggle-label > span:last-child {
  transform: none;
}

/* Two bars → X */
.m-menu__icon {
  position: relative;
  width: 1rem;
  height: 0.625rem;
}

.m-menu__icon > span {
  position: absolute;
  left: 0;
  width: 100%;
  height: 1.5px;
  background: currentColor;
  transition:
    top 0.4s var(--ease),
    transform 0.4s var(--ease);
}

.m-menu__icon > span:first-child {
  top: 0;
}

.m-menu__icon > span:last-child {
  top: calc(100% - 1.5px);
}

.is-open .m-menu__icon > span {
  top: calc(50% - 0.75px);
}

.is-open .m-menu__icon > span:first-child {
  transform: rotate(45deg);
}

.is-open .m-menu__icon > span:last-child {
  transform: rotate(-45deg);
}

@media (prefers-reduced-motion: reduce) {
  .m-menu__panel,
  .m-menu__head,
  .m-menu__item,
  .is-open .m-menu__head,
  .is-open .m-menu__item,
  .m-menu__toggle-label > span,
  .m-menu__icon > span {
    transition: none;
  }
}
</style>
