<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { HIDDEN } from '@/lib/textReveal';
import { initials, type Role } from '@/lib/experience';
import { getLenis } from '@/lib/lenis';
import RollText from '@/components/vue/RollText.vue';
import { vMagnetic } from '@/lib/magnetic';

/* Bottom sheet with a role's full write-up. Opened from a card's "Read more":
   the backdrop fades in, the panel rises with an expo ease, then its header,
   highlights (each with a drawn rule) and details stagger up. Closes on Esc,
   backdrop, the × button, or dragging the handle down. */

export interface SheetRole extends Role {
  range: string;
  duration: string;
}

const backdropRef = useTemplateRef<HTMLElement>('backdrop');
const panelRef = useTemplateRef<HTMLElement>('panel');
const bodyRef = useTemplateRef<HTMLElement>('body');
const closeRef = useTemplateRef<HTMLButtonElement>('closeButton');

const role = shallowRef<SheetRole | null>(null);
const open = ref(false);
let trigger: HTMLElement | null = null;
let tl: gsap.core.Timeline | null = null;
let splits: SplitText[] = [];

function revertSplits() {
  splits.forEach((split) => split.revert());
  splits = [];
}
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function lockScroll(locked: boolean) {
  document.documentElement.style.overflow = locked ? 'hidden' : '';
  if (locked) getLenis()?.stop();
  else getLenis()?.start();
}

async function show(next: SheetRole, from?: HTMLElement | null) {
  trigger = from ?? null;
  role.value = next;
  open.value = true;
  lockScroll(true);
  await nextTick();

  const panel = panelRef.value;
  const backdrop = backdropRef.value;
  if (!panel || !backdrop) return;
  bodyRef.value?.scrollTo({ top: 0 });
  closeRef.value?.focus({ preventScroll: true });

  tl?.kill();
  gsap.set(panel, { y: 0 });
  if (reduceMotion()) {
    gsap.set(backdrop, { opacity: 1 });
    gsap.set(panel, { yPercent: 0 });
    return;
  }

  // Text is split into masked lines that rise into place (see textReveal.ts);
  // the logo, chips and links rise as blocks.
  revertSplits();
  splits = gsap.utils
    .toArray<HTMLElement>(
      '.xs__eyebrow span, .xs__title, .xs__company, .xs__where, .xs__label, .xs__point p, .xs__about',
      panel,
    )
    .map((el) => SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'reveal-line' }));
  const lines = splits.flatMap((split) => split.lines);
  const rise = panel.querySelectorAll('[data-rise]');
  const rules = panel.querySelectorAll('[data-rule]');
  tl = gsap
    .timeline()
    .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0)
    .fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.95, ease: 'expo.out' }, 0)
    .fromTo(
      lines,
      { yPercent: HIDDEN },
      { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.035 },
      0.22,
    )
    .fromTo(
      rise,
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.05 },
      0.3,
    )
    .fromTo(
      rules,
      { scaleX: 0 },
      { scaleX: 1, duration: 1, ease: 'expo.inOut', stagger: 0.07 },
      0.35,
    );
}

function hide() {
  if (!open.value) return;
  const panel = panelRef.value;
  const backdrop = backdropRef.value;
  const done = () => {
    revertSplits();
    open.value = false;
    role.value = null;
    lockScroll(false);
    trigger?.focus({ preventScroll: true });
  };
  tl?.kill();
  if (!panel || !backdrop || reduceMotion()) {
    done();
    return;
  }
  tl = gsap
    .timeline({ onComplete: done })
    .to(panel, { yPercent: 100, duration: 0.55, ease: 'power3.in' }, 0)
    .to(backdrop, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.1);
}

/* —— Drag the handle down to dismiss —— */
let dragStart = 0;
let dragStartTime = 0;
let dragging = false;

function onDragStart(event: PointerEvent) {
  dragging = true;
  dragStart = event.clientY;
  dragStartTime = performance.now();
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function onDragMove(event: PointerEvent) {
  if (!dragging || !panelRef.value) return;
  const delta = event.clientY - dragStart;
  gsap.set(panelRef.value, { y: delta < 0 ? delta * 0.2 : delta });
}

function onDragEnd(event: PointerEvent) {
  if (!dragging || !panelRef.value) return;
  dragging = false;
  const delta = event.clientY - dragStart;
  const velocity = delta / Math.max(performance.now() - dragStartTime, 1);
  if (delta > panelRef.value.offsetHeight * 0.2 || velocity > 0.6) hide();
  else gsap.to(panelRef.value, { y: 0, duration: 0.5, ease: 'expo.out' });
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) hide();
  // Keep Tab inside the dialog while it's open.
  if (event.key === 'Tab' && open.value && panelRef.value) {
    const focusable = panelRef.value.querySelectorAll<HTMLElement>('a[href], button');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  tl?.kill();
  revertSplits();
  if (open.value) lockScroll(false);
});

defineExpose({ show, hide });

const pad = (n: number) => String(n).padStart(2, '0');
</script>

<template>
  <Teleport to="body">
    <div class="xs" :class="{ 'is-open': open }" :aria-hidden="!open">
      <div ref="backdrop" class="xs__backdrop" @click="hide" />

      <section
        v-if="role"
        ref="panel"
        class="xs__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="xs-title"
      >
        <div
          class="xs__grab"
          @pointerdown="onDragStart"
          @pointermove="onDragMove"
          @pointerup="onDragEnd"
          @pointercancel="onDragEnd"
        >
          <span class="xs__handle" aria-hidden="true" />
        </div>

        <header class="xs__head">
          <span class="xs__logo" data-rise>
            <img
              v-if="role.logo"
              :src="role.logo"
              :alt="`${role.company} logo`"
              width="56"
              height="56"
            />
            <span v-else aria-hidden="true">{{ initials(role.company) }}</span>
          </span>
          <div class="xs__titles">
            <p class="xs__eyebrow">
              <span>{{ role.range }}</span
              ><span>{{ role.duration }}</span>
            </p>
            <h2 id="xs-title" class="xs__title">{{ role.title }}</h2>
            <p class="xs__company">
              {{ role.company }}
              <span v-if="!role.end" class="xs__now">Now</span>
            </p>
            <p class="xs__where">
              <span v-if="role.companyNote">{{ role.companyNote }} · </span>{{ role.type }} ·
              {{ role.location }} · {{ role.mode }}
            </p>
          </div>
          <button
            ref="closeButton"
            v-magnetic
            type="button"
            class="xs__close"
            aria-label="Close details"
            @click="hide"
          >
            <span aria-hidden="true" />
          </button>
        </header>

        <div ref="body" class="xs__body" data-lenis-prevent>
          <div class="xs__main">
            <h3 v-if="role.highlights.length" class="xs__label">Highlights</h3>
            <ol v-if="role.highlights.length" class="xs__points">
              <li v-for="(point, i) in role.highlights" :key="point" class="xs__point">
                <span class="xs__rule" data-rule aria-hidden="true" />
                <span class="xs__index" data-rise>{{ pad(i + 1) }}</span>
                <p>{{ point }}</p>
              </li>
            </ol>
            <template v-if="role.about">
              <h3 class="xs__label">About {{ role.company }}</h3>
              <p class="xs__about">{{ role.about }}</p>
            </template>
          </div>

          <aside class="xs__aside">
            <div v-if="role.projects?.length" class="xs__group" data-rise>
              <h3 class="xs__label">Projects</h3>
              <ul class="xs__chips">
                <li v-for="project in role.projects" :key="project">{{ project }}</li>
              </ul>
            </div>
            <div class="xs__group" data-rise>
              <h3 class="xs__label">Stack</h3>
              <ul class="xs__chips">
                <li v-for="tech in role.stack" :key="tech">{{ tech }}</li>
              </ul>
            </div>
            <div v-if="role.links?.length" class="xs__group" data-rise>
              <h3 class="xs__label">Live</h3>
              <ul class="xs__links">
                <li v-for="link in role.links" :key="link.href">
                  <a :href="link.href" target="_blank" rel="noreferrer">
                    <RollText>{{ link.label }}</RollText>
                    <span aria-hidden="true">↗</span>
                    <span class="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.xs {
  --rule: color-mix(in srgb, var(--color-foreground) 14%, transparent);
  --gutter: clamp(20px, 3.2vw, 48px);
  position: fixed;
  inset: 0;
  z-index: 60;
  visibility: hidden;
  pointer-events: none;
}

.xs.is-open {
  visibility: visible;
  pointer-events: auto;
}

.xs__backdrop {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, #000 45%, transparent);
  backdrop-filter: blur(6px);
  opacity: 0;
  cursor: pointer;
}

.xs__panel {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  width: min(100%, 72rem);
  max-height: 88svh;
  margin-inline: auto;
  border-radius: 1.5rem 1.5rem 0 0;
  background: var(--color-background);
  color: var(--color-foreground);
  box-shadow: 0 -30px 80px -20px rgb(0 0 0 / 0.45);
  will-change: transform;
}

.xs__grab {
  flex: none;
  padding: 0.75rem 0 0.25rem;
  cursor: grab;
  touch-action: none;
}

.xs__grab:active {
  cursor: grabbing;
}

.xs__handle {
  display: block;
  width: 2.75rem;
  height: 0.25rem;
  margin: 0 auto;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.2;
}

/* —— Header —— */
.xs__head {
  flex: none;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 1rem clamp(1rem, 2vw, 1.5rem);
  align-items: start;
  padding: 0.75rem var(--gutter) 1.5rem;
  border-bottom: 1px solid var(--rule);
}

.xs__logo {
  display: grid;
  place-items: center;
  width: clamp(2.75rem, 5vw, 3.5rem);
  aspect-ratio: 1;
  overflow: hidden;
  border: 1px solid var(--rule);
  border-radius: 0.75rem;
  font-family: var(--font-mono);
  font-weight: 500;
  color: var(--color-muted);
}

.xs__logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.xs__eyebrow {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  margin: 0 0 0.5rem;
  font-size: 0.6875rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.xs__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 3vw, 2.5rem);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.05;
}

.xs__company {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin: 0.375rem 0 0;
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 300;
  font-size: clamp(1.25rem, 2.2vw, 1.75rem);
}

.xs__now {
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  background: var(--color-primary);
  color: #121821;
  font-family: var(--font-mono);
  font-style: normal;
  font-size: 0.625rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.xs__where {
  margin: 0.5rem 0 0;
  font-size: 0.875rem;
  color: var(--color-muted);
}

.xs__close {
  position: relative;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid var(--rule);
  border-radius: 50%;
  background: transparent;
  color: inherit;
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.xs__close:hover {
  transform: rotate(90deg);
}

.xs__close:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.xs__close span::before,
.xs__close span::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1rem;
  height: 1.5px;
  background: currentColor;
  translate: -50% -50%;
  rotate: 45deg;
}

.xs__close span::after {
  rotate: -45deg;
}

/* —— Body —— */
.xs__body {
  display: grid;
  gap: 2rem;
  padding: 1.5rem var(--gutter) calc(2.5rem + env(safe-area-inset-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
}

@media (min-width: 1024px) {
  .xs__body {
    grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
    gap: clamp(2rem, 4vw, 4rem);
  }
}

.xs__label {
  margin: 0 0 0.75rem;
  font-size: 0.6875rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.xs__points {
  list-style: none;
  margin: 0 0 2rem;
  padding: 0;
}

.xs__point {
  position: relative;
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr);
  gap: 0.75rem;
  padding: 1rem 0;
}

/* Hairline above each highlight, drawn in on open. */
.xs__rule {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--rule);
  transform-origin: left center;
}

.xs__index {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--color-primary-deep);
}

.xs__point p {
  margin: 0;
  font-size: clamp(1rem, 1.3vw, 1.125rem);
  line-height: 1.55;
  color: color-mix(in srgb, var(--color-foreground) 85%, transparent);
}

.xs__about {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-muted);
}

.xs__aside {
  display: grid;
  align-content: start;
  gap: 1.75rem;
}

.xs__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.xs__chips li {
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--rule);
  border-radius: 999px;
  font-size: 0.8125rem;
}

.xs__links {
  display: grid;
  gap: 0.625rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.xs__links a {
  display: inline-flex;
  gap: 0.375rem;
  padding-bottom: 0.125rem;
  border-bottom: 1px solid var(--rule);
  color: inherit;
  text-decoration: none;
  font-size: 0.9375rem;
  font-weight: 500;
}
</style>
