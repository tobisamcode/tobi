<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reel, shotSrc, shotSrcset, works } from '@/lib/works';
import RollText from '@/components/vue/RollText.vue';
import { revealBlock, revealText } from '@/lib/textReveal';
import { vMagnetic } from '@/lib/magnetic';
import SiteFooter from '@/components/vue/SiteFooter.vue';
import ThemeToggle from '@/components/vue/ThemeToggle.vue';

gsap.registerPlugin(ScrollTrigger);

/* /works — after joshwhite.design's hero: a showreel starts as a thumbnail
   inside the hero and is scrubbed (x / y / scale) up to a full-bleed 4:3 slot
   as you scroll, still playing, then hands off to the project index. The reel
   is a cut-and-zoom player over the mockups rather than a video file. */

const rootRef = useTemplateRef<HTMLElement>('root');
const heroRef = useTemplateRef<HTMLElement>('hero');
const reelWrapRef = useTemplateRef<HTMLElement>('reelWrap');
const reelRef = useTemplateRef<HTMLElement>('reel');
const slotRef = useTemplateRef<HTMLElement>('slot');
const startRef = useTemplateRef<HTMLElement>('start');
const listRef = useTemplateRef<HTMLElement>('list');
const previewRef = useTemplateRef<HTMLElement>('preview');

const year = new Date().getFullYear();
const pad = (n: number, size = 2) => String(n).padStart(size, '0');
const words = ['fintech', 'banking', 'AI', 'marketplaces', 'personal brands'];

/* —— Rotating word —— only the current word (plus the outgoing one while it
   rolls away) is ever in the DOM, so words can't pile up on each other. */
const WORD_MS = 2600;
const wordIndex = ref(0);
let wordTimer: number | null = null;

/* —— Showreel player —— */
/* How long the landed reel stays pinned, in viewport heights of scroll. */
const HOLD = 0.8;
/* Fast cuts, showreel-style — roughly half a second per shot. */
const SHOT_MS = 550;
const current = ref(0);
const playing = ref(true);
let visible = true;
let timer: number | null = null;
const currentShot = computed(() => reel[current.value]!);

function stop() {
  if (timer !== null) window.clearInterval(timer);
  timer = null;
}

function sync() {
  stop();
  if (playing.value && visible) {
    timer = window.setInterval(() => {
      current.value = (current.value + 1) % reel.length;
    }, SHOT_MS);
  }
}

function togglePlay() {
  playing.value = !playing.value;
  sync();
}

/* —— Project index hover preview —— */
const hovered = ref(-1);

let mm: gsap.MatchMedia | null = null;
let reelObserver: IntersectionObserver | null = null;

onMounted(async () => {
  await nextTick();
  const root = rootRef.value;
  const hero = heroRef.value;
  const reelWrap = reelWrapRef.value;
  const reelEl = reelRef.value;
  const slot = slotRef.value;
  const start = startRef.value;
  if (!root || !hero || !reelWrap || !reelEl || !slot || !start) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Moving content that runs past 5s must be pausable; start paused when
  // the visitor asked for less motion.
  if (reduceMotion) playing.value = false;

  reelObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    sync();
  });
  reelObserver.observe(reelEl);

  mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // —— Every block of text reveals line by line ——
    revealText('.w-eyebrow span, .w-title__static', { scroll: false, delay: 0.1 }, root);
    revealText('.w-lead', { scroll: false, delay: 0.35 }, root);
    gsap.from('.w-words', {
      yPercent: 30,
      opacity: 0,
      duration: 1.2,
      ease: 'expo.out',
      delay: 0.4,
    });

    revealText('.w-projects__head span, .w-projects__head h2', {}, root);
    revealText('.w-row__index, .w-row__summary, .w-row__cat, .w-row__ctx', { stagger: 0.06 }, root);
    revealBlock('.w-row__title > .roll', {}, root);
    gsap.utils.toArray<HTMLElement>('.w-row__thumb', root).forEach((img) => {
      gsap.from(img, {
        clipPath: 'inset(100% 0 0 0)',
        duration: 1.2,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: img, start: 'clamp(top 88%)', once: true },
      });
    });

    revealText('.w-closing__statement', {}, root);
    revealBlock('.w-closing__links a > .roll', {}, root);
  });

  // Desktop: scrub the reel from the hero thumbnail to the full-bleed slot.
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const target = () => {
      const s = slot.getBoundingClientRect();
      const t = start.getBoundingClientRect();
      return { x: t.left - s.left, y: t.top - s.top, scale: t.width / s.width };
    };
    const setScaleVar = () =>
      reelEl.style.setProperty('--reel-scale', String(gsap.getProperty(reelEl, 'scaleX')));

    gsap.fromTo(
      reelEl,
      { x: () => target().x, y: () => target().y, scale: () => target().scale },
      {
        x: 0,
        y: 0,
        scale: 1,
        ease: 'none',
        onUpdate: setScaleVar,
        scrollTrigger: {
          trigger: reelWrap,
          start: 'top top',
          end: () => `+=${hero.offsetHeight}`,
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: setScaleVar,
        },
      },
    );
    setScaleVar();

    // Once it has landed full-screen, hold the reel in place (still playing)
    // for a stretch of scroll before the project index comes up. Created after
    // the scale tween so ScrollTrigger lays the two out in order.
    ScrollTrigger.create({
      trigger: slot,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * HOLD)}`,
      pin: true,
      pinSpacing: true,
      invalidateOnRefresh: true,
    });

    return () => {
      gsap.set(reelEl, { clearProps: 'transform' });
      reelEl.style.removeProperty('--reel-scale');
    };
  });

  // Fine pointers: a preview card trails the cursor over the project index.
  mm.add('(hover: hover) and (pointer: fine)', () => {
    const list = listRef.value;
    const preview = previewRef.value;
    if (!list || !preview) return;
    const xTo = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });
    const move = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    const enter = (e: MouseEvent) => {
      gsap.set(preview, { x: e.clientX, y: e.clientY });
    };
    list.addEventListener('mousemove', move);
    list.addEventListener('mouseenter', enter);
    return () => {
      list.removeEventListener('mousemove', move);
      list.removeEventListener('mouseenter', enter);
    };
  });

  if (!reduceMotion) {
    wordTimer = window.setInterval(() => {
      if (document.hidden) return;
      wordIndex.value = (wordIndex.value + 1) % words.length;
    }, WORD_MS);
  }

  sync();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
});

onUnmounted(() => {
  stop();
  if (wordTimer !== null) window.clearInterval(wordTimer);
  reelObserver?.disconnect();
  mm?.revert();
});
</script>

<template>
  <div ref="root" class="w">
    <header class="w-header w-container">
      <!-- Left column stays clear for the parked TN logo (desktop). -->
      <span aria-hidden="true" />
      <ThemeToggle />
      <nav class="w-header__nav" aria-label="Works">
        <a href="/experience"><RollText>Experience</RollText></a>
        <a href="/"><RollText>Close</RollText></a>
      </nav>
    </header>

    <div ref="reelWrap" class="w-reel-wrap">
      <!-- Hero -->
      <section ref="hero" class="w-hero w-container">
        <div class="w-eyebrow">
          <span>Works</span>
          <span>(2020—{{ String(year).slice(2) }})</span>
        </div>

        <h1 class="w-title">
          <span class="sr-only">
            Products shipped for fintech, banking, AI, marketplaces, and personal brands
          </span>
          <span class="w-title__static" aria-hidden="true">Products shipped for</span>
          <span class="w-words" aria-hidden="true">
            <Transition name="w-word">
              <span :key="wordIndex" class="w-words__item">{{ words[wordIndex] }}</span>
            </Transition>
          </span>
        </h1>

        <div class="w-hero__row">
          <p class="w-lead">
            {{ works.length }} products — from regulated banking to AI tooling — designed and
            engineered end to end, shipped and live.
          </p>
          <!-- Invisible marker: where the reel sits as a thumbnail. JS measures it. -->
          <div ref="start" class="w-reel-start" aria-hidden="true" />
        </div>
      </section>

      <!-- Full-bleed slot. The reel lives here and is scaled down + moved up
           to the thumbnail on load (desktop), then scrubbed back to fill it. -->
      <div ref="slot" class="w-reel-slot">
        <div
          ref="reel"
          class="w-reel"
          role="group"
          aria-roledescription="carousel"
          aria-label="Showreel of selected work"
        >
          <img
            v-for="(shot, i) in reel"
            :key="shot.file"
            class="w-reel__shot"
            :class="{ 'is-active': i === current }"
            :srcset="shotSrcset(shot.file)"
            :src="shotSrc(shot.file)"
            sizes="100vw"
            :alt="i === current ? `${shot.title} — ${shot.label}` : ''"
            loading="eager"
            decoding="async"
          />

          <div class="w-reel__bar">
            <p class="w-reel__caption" aria-live="off">
              <span>{{ currentShot.title }}</span>
              <span class="w-reel__count">{{ pad(current + 1) }} / {{ pad(reel.length) }}</span>
            </p>
            <button
              v-magnetic
              type="button"
              class="w-reel__toggle"
              style="--fill: #fff; --to: #121821"
              :aria-label="playing ? 'Pause showreel' : 'Play showreel'"
              :aria-pressed="!playing"
              @click="togglePlay"
            >
              <svg v-if="playing" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
              </svg>
              <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Project index -->
    <section class="w-projects w-container" aria-labelledby="projects-title">
      <div class="w-projects__head">
        <span>(Index)</span>
        <h2 id="projects-title">Selected projects</h2>
        <span>({{ pad(works.length) }})</span>
      </div>

      <ol ref="list" class="w-list" @mouseleave="hovered = -1">
        <li v-for="(work, i) in works" :key="work.slug">
          <a
            :href="work.url"
            class="w-row"
            target="_blank"
            rel="noreferrer"
            @mouseenter="hovered = i"
            @focus="hovered = i"
            @blur="hovered = -1"
          >
            <img
              class="w-row__thumb"
              :srcset="shotSrcset(work.shots[0]!.file)"
              :src="shotSrc(work.shots[0]!.file)"
              sizes="(min-width: 1024px) 1px, calc(100vw - 48px)"
              :alt="`${work.title} — ${work.shots[0]!.label}`"
              loading="lazy"
              decoding="async"
            />
            <span class="w-row__index">{{ pad(i + 1, 3) }}</span>
            <span class="w-row__title"
              ><RollText>{{ work.title }}</RollText></span
            >
            <span class="w-row__summary">{{ work.summary }}</span>
            <span class="w-row__cat">{{ work.category }}</span>
            <span class="w-row__ctx">
              {{ work.context }}
              <span aria-hidden="true">↗</span>
              <span class="sr-only"
                >(opens {{ work.url.replace('https://', '') }} in a new tab)</span
              >
            </span>
          </a>
        </li>
      </ol>
    </section>

    <section class="w-closing w-container">
      <p class="w-closing__statement">
        Built across <span class="serif">fintech</span>, banking, and AI — see where.
      </p>
      <div class="w-closing__links">
        <a href="/experience"><RollText>View experience</RollText></a>
        <a href="/"><RollText>Back to home</RollText></a>
      </div>
    </section>

    <SiteFooter />

    <!-- Cursor-trailing preview (fine pointers only). -->
    <div ref="preview" class="w-preview" :class="{ 'is-visible': hovered >= 0 }" aria-hidden="true">
      <div class="w-preview__frame">
        <img
          v-for="(work, i) in works"
          :key="work.slug"
          :src="shotSrc(work.shots[0]!.file)"
          :class="{ 'is-active': i === hovered }"
          alt=""
          loading="lazy"
        />
      </div>
      <span class="w-preview__label">View Project <span>↗</span></span>
    </div>
  </div>
</template>

<style scoped>
.w {
  --rule: color-mix(in srgb, var(--color-foreground) 16%, transparent);
  --gutter: 24px;
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  min-height: 100svh;
  overflow-x: clip;
  background-color: var(--color-background);
  color: var(--color-foreground);
}

@media (min-width: 1024px) {
  .w {
    --gutter: 48px;
  }
}

.w a {
  color: inherit;
  text-decoration: none;
}

.w-container {
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: var(--gutter);
}

.serif {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 300;
  color: var(--color-primary-deep);
}

/* —— Header —— */
.w-header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding-block: 20px;
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: uppercase;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.w-header__nav {
  display: flex;
  gap: 1.5rem;
  justify-self: end;
}

@media (max-width: 1023px) {
  .w-header {
    grid-template-columns: auto 1fr;
  }

  .w-header > span:first-child {
    display: none;
  }
}

/* —— Hero —— */
.w-hero {
  display: flex;
  flex-direction: column;
  padding-top: clamp(1.5rem, 4vw, 3rem);
  padding-bottom: clamp(2rem, 5vw, 4rem);
}

@media (min-width: 1024px) {
  .w-hero {
    min-height: calc(100svh - 76px);
  }
}

.w-eyebrow {
  display: flex;
  justify-content: space-between;
  padding-bottom: 1rem;
  margin-bottom: clamp(1.5rem, 4vw, 3rem);
  border-bottom: 1px solid var(--rule);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.w-title__static {
  display: block;
}

.w-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.75rem, 8vw, 8.5rem);
  font-weight: 500;
  letter-spacing: -0.05em;
  line-height: 0.95;
}

/* Rotating word: stacked items in a one-line clip. */
.w-words {
  display: grid;
  overflow: clip;
  /* Taller line than the heading so descenders (g, p) fit inside the clip;
     the negative margin keeps the visual spacing tight. */
  line-height: 1.3;
  margin-top: -0.12em;
}

.w-words__item {
  grid-area: 1 / 1;
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 300;
  letter-spacing: -0.03em;
  color: var(--color-primary-deep);
}

.w-word-enter-active,
.w-word-leave-active {
  transition: transform 0.9s cubic-bezier(0.76, 0, 0.24, 1);
}

.w-word-enter-from {
  transform: translateY(100%);
}

.w-word-leave-to {
  transform: translateY(-100%);
}

.w-hero__row {
  display: grid;
  gap: 2rem;
  margin-top: auto;
  padding-top: clamp(2.5rem, 6vw, 4rem);
}

@media (min-width: 1024px) {
  .w-hero__row {
    grid-template-columns: 1fr auto;
    align-items: end;
  }
}

.w-lead {
  max-width: 30rem;
  margin: 0;
  font-size: clamp(1.0625rem, 1.5vw, 1.375rem);
  font-weight: 300;
  line-height: 1.35;
  color: color-mix(in srgb, var(--color-foreground) 80%, transparent);
}

.w-reel-start {
  display: none;
}

@media (min-width: 1024px) {
  .w-reel-start {
    display: block;
    width: clamp(15rem, 22vw, 22rem);
    /* Roughly the slot's landed shape, so the scale-up reads as one frame. */
    aspect-ratio: 16 / 10;
    pointer-events: none;
  }
}

/* —— Showreel —— */
.w-reel-slot {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
}

@media (min-width: 1024px) {
  /* Exactly one screen when it lands, so it fills the page while pinned. */
  .w-reel-slot {
    aspect-ratio: auto;
    height: 100svh;
  }
}

.w-reel {
  position: absolute;
  inset: 0;
  z-index: 4;
  overflow: clip;
  transform-origin: 0 0;
  background: var(--color-foreground);
}

.w-reel__shot {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  /* Near-hard cut — a long crossfade would smear shots at this pace. */
  transition: opacity 0.12s linear;
}

.w-reel__shot.is-active {
  opacity: 1;
  animation: w-zoom 0.9s var(--ease) both;
}

@keyframes w-zoom {
  from {
    transform: scale(1.05);
  }
  to {
    transform: scale(1);
  }
}

/* Caption + toggle: counter-scaled so they read at a constant size, and
   faded out while the reel is still a small thumbnail. */
.w-reel__bar {
  --s: var(--reel-scale, 1);
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: calc(1.25rem / var(--s)) calc(var(--gutter) / var(--s));
  opacity: clamp(0, (var(--s) - 0.55) * 3, 1);
  color: #fff;
  background: linear-gradient(to top, rgb(0 0 0 / 0.45), transparent);
}

.w-reel__caption {
  display: flex;
  gap: 1rem;
  margin: 0;
  font-size: calc(0.75rem / var(--s));
  font-weight: 500;
  text-transform: uppercase;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.w-reel__count {
  font-variant-numeric: tabular-nums;
  opacity: 0.7;
}

.w-reel__toggle {
  display: grid;
  place-items: center;
  width: calc(2.75rem / var(--s));
  height: calc(2.75rem / var(--s));
  border: 1px solid rgb(255 255 255 / 0.4);
  border-radius: 50%;
  background: rgb(0 0 0 / 0.25);
  color: inherit;
  cursor: pointer;
}

.w-reel__toggle svg {
  width: 45%;
  height: 45%;
  fill: currentColor;
}

.w-reel__toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .w-reel__shot,
  .w-reel__shot.is-active {
    transition: none;
    animation: none;
  }
}

/* —— Project index —— */
.w-projects {
  padding-top: clamp(4rem, 9vw, 8rem);
}

.w-projects__head {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: last baseline;
  margin-bottom: clamp(2rem, 5vw, 4rem);
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.w-projects__head > span:last-child {
  justify-self: end;
}

.w-projects__head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 4.4vw, 4rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
  text-transform: none;
  color: var(--color-foreground);
}

.w-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--rule);
}

.w-list li {
  border-bottom: 1px solid var(--rule);
}

.w-row {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 1rem;
  row-gap: 0.25rem;
  padding-block: 1.5rem;
  transition: opacity 0.25s linear;
}

.w-row:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: -2px;
}

.w-row__thumb {
  grid-column: 1 / -1;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  margin-bottom: 1rem;
}

.w-row__index,
.w-row__cat,
.w-row__ctx {
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
  font-variant-numeric: tabular-nums;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.w-row__index {
  align-self: center;
}

.w-row__title {
  display: block;
  overflow: clip;
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2.6vw, 2.5rem);
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1.1;
}

.w-row__summary {
  grid-column: 2;
  max-width: 32rem;
  font-size: 0.9375rem;
  line-height: 1.45;
  color: color-mix(in srgb, var(--color-foreground) 75%, transparent);
}

.w-row__cat,
.w-row__ctx {
  grid-column: 2;
}

.w-row__cat {
  margin-top: 0.5rem;
}

/* Desktop: Josh-style index rows; the thumbnail moves to the cursor preview. */
@media (min-width: 1024px) {
  .w-row {
    grid-template-columns: 5rem minmax(0, 1fr) 10rem 14rem;
    align-items: center;
    column-gap: var(--gutter);
    padding-block: clamp(1.25rem, 2vw, 1.75rem);
  }

  .w-row__thumb,
  .w-row__summary {
    display: none;
  }

  .w-row__cat,
  .w-row__ctx {
    grid-column: auto;
    margin: 0;
  }

  .w-row__ctx {
    justify-self: end;
  }

  .w-list:hover .w-row:not(:hover) {
    opacity: 0.3;
  }
}

/* —— Preview (cursor-trailing) —— */
.w-preview {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 30;
  width: clamp(16rem, 24vw, 24rem);
  pointer-events: none;
  opacity: 0;
  translate: -50% -50%;
  scale: 0.85;
  transition:
    opacity 0.3s ease,
    scale 0.5s var(--ease);
}

.w-preview.is-visible {
  opacity: 1;
  scale: 1;
}

@media (hover: none), (pointer: coarse), (max-width: 1023px) {
  .w-preview {
    display: none;
  }
}

.w-preview__frame {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  box-shadow: 0 30px 60px -20px rgb(0 0 0 / 0.5);
}

.w-preview__frame img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.w-preview__frame img.is-active {
  opacity: 1;
}

.w-preview__label {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  padding: 0.625rem 1.125rem;
  border-radius: 999px;
  background: var(--color-background);
  color: var(--color-foreground);
  font-family: var(--font-display);
  font-size: 1.125rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

/* —— Closing —— */
.w-closing {
  margin-top: clamp(5rem, 10vw, 9rem);
}

.w-closing__statement {
  max-width: 18ch;
  margin: 0;
  padding-top: clamp(2rem, 4vw, 3rem);
  border-top: 1px solid var(--rule);
  font-family: var(--font-display);
  font-size: clamp(2.25rem, 6vw, 6rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
}

.w-closing__links {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2.5rem;
  margin-top: clamp(2rem, 4vw, 3rem);
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: uppercase;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.w-closing__links a {
  display: inline-block;
  overflow: clip;
  padding-bottom: 0.25rem;
  border-bottom: 1px solid var(--rule);
}
</style>
