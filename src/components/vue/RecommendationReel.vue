<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { recommendations } from '@/lib/recommendations';
import { initials } from '@/lib/experience';
import { revealText, type RevealOptions } from '@/lib/textReveal';
import { vMagnetic } from '@/lib/magnetic';
import RecommendationSheet, {
  type SheetRecommendation,
} from '@/components/vue/RecommendationSheet.vue';

gsap.registerPlugin(ScrollTrigger);

/* LinkedIn recommendations as a horizontal reel. Desktop: the section pins and
   the cards travel sideways as you scroll down (same technique as the
   Experience timeline). Below 1024px: a native swipe row with snap points.
   Initials avatars — no photos. */

const props = withDefaults(defineProps<{ index?: string }>(), { index: '05' });

const sectionRef = useTemplateRef<HTMLElement>('section');
const viewportRef = useTemplateRef<HTMLElement>('viewport');
const trackRef = useTemplateRef<HTMLElement>('track');

const active = ref(1);
const pad = (n: number) => String(n).padStart(2, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (iso: string) => {
  const [y, m] = iso.split('-').map(Number) as [number, number];
  return `${MONTHS[m - 1]} ${y}`;
};

type SheetExpose = { show: (rec: SheetRecommendation, from?: HTMLElement | null) => void };
const sheetRef = useTemplateRef<SheetExpose>('sheet');

function seeMore(index: number, event: MouseEvent) {
  const rec = recommendations[index]!;
  sheetRef.value?.show({ ...rec, when: fmtDate(rec.date) }, event.currentTarget as HTMLElement);
}

/* Cards preview a few lines; "See more" shows only where text is cut off. */
const clipped = ref<boolean[]>(recommendations.map(() => true));
let resizeObserver: ResizeObserver | null = null;

function measure() {
  const track = trackRef.value;
  if (!track) return;
  clipped.value = [...track.querySelectorAll<HTMLElement>('.rc-quote p')].map(
    (q) => q.scrollHeight > q.clientHeight + 2,
  );
}

let mm: gsap.MatchMedia | null = null;

/* Mobile: which card is centred in the swipe row. */
function onSwipe() {
  const viewport = viewportRef.value;
  const track = trackRef.value;
  if (!viewport || !track) return;
  const cards = [...track.children] as HTMLElement[];
  const centre = viewport.scrollLeft + viewport.clientWidth / 2;
  let best = 0;
  cards.forEach((card, i) => {
    const mid = card.offsetLeft + card.offsetWidth / 2;
    if (
      Math.abs(mid - centre) <
      Math.abs(cards[best]!.offsetLeft + cards[best]!.offsetWidth / 2 - centre)
    )
      best = i;
  });
  active.value = best + 1;
}

onMounted(async () => {
  await nextTick();
  const section = sectionRef.value;
  const viewport = viewportRef.value;
  const track = trackRef.value;
  if (!section || !viewport || !track) return;
  const cards = gsap.utils.toArray<HTMLElement>('.rc-card', track);
  measure();
  resizeObserver = new ResizeObserver(() => measure());
  resizeObserver.observe(track);
  document.fonts?.ready.then(measure);

  mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    revealText('.rc-label, .rc-title', {}, section);
  });

  // Desktop: pin and scroll the reel sideways.
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        // Child components mount before their page, so this would otherwise be
        // measured before pinned sections above it add their spacing.
        refreshPriority: -1,
        // Active = the card nearest the reading slot. The slot glides from
        // where the first card starts to where the last card ends up, so every
        // card (including the last) takes a turn as it arrives.
        onUpdate: (self) => {
          const x = Number(gsap.getProperty(track, 'x'));
          const last = cards[cards.length - 1]!;
          const start = cards[0]!.offsetLeft;
          const end = last.offsetLeft - distance();
          const slot = start + (end - start) * self.progress;
          let best = 0;
          cards.forEach((card, i) => {
            const d = Math.abs(card.offsetLeft + x - slot);
            if (d < Math.abs(cards[best]!.offsetLeft + x - slot)) best = i;
          });
          active.value = best + 1;
        },
      },
    });

    // Cards on screen when the section arrives reveal on vertical scroll; the
    // rest as they slide in from the right.
    cards.forEach((card) => {
      const onScreen = card.offsetLeft < viewport.clientWidth * 0.92;
      const opts: RevealOptions = onScreen ? {} : { containerAnimation: tween };
      // The clamped preview can't be split into lines (that would break the
      // clamp), so it rises as one block.
      gsap.from(card.querySelectorAll('.rc-quote, .rc-more'), {
        y: 28,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: onScreen
          ? { trigger: card, start: 'clamp(top 85%)', once: true }
          : { trigger: card, containerAnimation: tween, start: 'left 92%', once: true },
      });
      revealText('.rc-name, .rc-meta, .rc-headline', { ...opts, delay: 0.15 }, card);
      gsap.from(card.querySelector('.rc-avatar'), {
        scale: 0.6,
        opacity: 0,
        duration: 0.9,
        ease: 'back.out(1.8)',
        scrollTrigger: onScreen
          ? { trigger: card, start: 'clamp(top 85%)', once: true }
          : { trigger: card, containerAnimation: tween, start: 'left 92%', once: true },
      });
    });
  });

  // Mobile / tablet: swipe row, text reveals as the section scrolls in.
  mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
    cards.forEach((card) => {
      revealText('.rc-name, .rc-meta, .rc-headline', { stagger: 0.04 }, card);
    });
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
});

onBeforeUnmount(() => {
  mm?.revert();
  resizeObserver?.disconnect();
});
</script>

<template>
  <section ref="section" class="rc" aria-labelledby="rc-title">
    <div class="rc-head rc-container">
      <h2 class="rc-label">
        <span>{{ props.index }}</span> Kind words
      </h2>
      <div class="rc-head__main">
        <p id="rc-title" class="rc-title">What people say about working with Tobi.</p>
        <p class="rc-count" aria-hidden="true">
          <span>{{ pad(active) }}</span> / {{ pad(recommendations.length) }}
        </p>
      </div>
    </div>

    <div ref="viewport" class="rc-viewport" @scroll.passive="onSwipe">
      <ol ref="track" class="rc-track">
        <li
          v-for="(rec, i) in recommendations"
          :key="rec.name"
          class="rc-card"
          :class="{ 'is-active': active === i + 1 }"
        >
          <span class="rc-mark" aria-hidden="true">“</span>
          <blockquote class="rc-quote">
            <p>{{ rec.paragraphs.join(' ') }}</p>
          </blockquote>
          <button
            v-if="clipped[i]"
            v-magnetic
            type="button"
            class="rc-more"
            aria-haspopup="dialog"
            :aria-label="`See the full recommendation from ${rec.name}`"
            @click="seeMore(i, $event)"
          >
            <span>See more</span>
            <span class="rc-more__icon mbtn__ico" aria-hidden="true"
              ><span>↑</span><span>↑</span></span
            >
          </button>
          <footer class="rc-person">
            <span class="rc-avatar" aria-hidden="true">{{ initials(rec.name) }}</span>
            <div class="rc-who">
              <cite class="rc-name">{{ rec.name }}</cite>
              <p class="rc-meta">{{ rec.relationship }} · {{ fmtDate(rec.date) }}</p>
              <p class="rc-headline">{{ rec.headline }}</p>
            </div>
          </footer>
        </li>
      </ol>
    </div>

    <RecommendationSheet ref="sheet" />

    <p class="rc-source rc-container">
      <a href="https://www.linkedin.com/in/tobiadesokan/" target="_blank" rel="noreferrer">
        Recommendations on LinkedIn <span aria-hidden="true">↗</span>
        <span class="sr-only">(opens in a new tab)</span>
      </a>
    </p>
  </section>
</template>

<style scoped>
.rc {
  --rule: color-mix(in srgb, var(--color-foreground) 16%, transparent);
  --gutter: 24px;
  margin-top: clamp(5rem, 11vw, 10rem);
}

@media (min-width: 1024px) {
  .rc {
    --gutter: 48px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 100svh;
    margin-top: clamp(3rem, 6vw, 5rem);
    /* Clears the parked TN logo while pinned. */
    padding-block: 5.5rem 2rem;
  }

  .rc > * {
    width: 100%;
  }
}

/* —— Head —— */
.rc-container {
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: var(--gutter);
}

.rc-head {
  display: grid;
  gap: 1.5rem;
}

@media (min-width: 1024px) {
  .rc-head {
    grid-template-columns: 3fr 9fr;
    gap: var(--gutter);
  }
}

.rc-label {
  display: flex;
  gap: 0.75rem;
  align-self: start;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.rc-label span {
  color: var(--color-muted);
}

.rc-head__main {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 1rem 2rem;
}

.rc-title {
  max-width: 22ch;
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3.4vw, 2.75rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1.05;
}

.rc-count {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  color: var(--color-muted);
}

.rc-count span {
  color: var(--color-foreground);
}

/* —— Reel —— */
.rc-viewport {
  margin-top: clamp(1.5rem, 4vh, 2.75rem);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: var(--gutter);
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}

.rc-viewport::-webkit-scrollbar {
  display: none;
}

.rc-track {
  display: flex;
  gap: clamp(1rem, 3vw, 2.5rem);
  width: max-content;
  margin: 0;
  padding: 0 var(--gutter);
  list-style: none;
}

@media (min-width: 1024px) {
  /* The pin drives the movement — no native scrolling on desktop. */
  .rc-viewport {
    overflow: hidden;
    scroll-snap-type: none;
  }

  .rc-track {
    padding-right: 20vw;
    will-change: transform;
  }
}

/* Active card: a thin accent outline traces once around the card as it
   arrives, then rests (no looping). It fades away when the card hands over. */
@property --rc-draw {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

.rc-card::before {
  content: '';
  position: absolute;
  inset: -1px;
  padding: 1.5px;
  border-radius: inherit;
  background: conic-gradient(
    from -90deg,
    var(--color-primary-deep) var(--rc-draw),
    transparent var(--rc-draw)
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  opacity: 0;
  transition:
    --rc-draw 0s linear 0.4s,
    opacity 0.4s ease;
  pointer-events: none;
}

.rc-card.is-active::before {
  --rc-draw: 360deg;
  opacity: 1;
  transition:
    --rc-draw 1.2s cubic-bezier(0.65, 0, 0.35, 1),
    opacity 0.2s ease;
}

.rc-card.is-active {
  border-color: transparent;
}

@media (prefers-reduced-motion: reduce) {
  .rc-card::before,
  .rc-card.is-active::before {
    transition: opacity 0.2s ease;
  }
}

.rc-card {
  position: relative;
  transition: border-color 0.4s ease;
  display: flex;
  flex-direction: column;
  width: min(86vw, 34rem);
  padding: clamp(1.5rem, 3vw, 2.25rem);
  border: 1px solid var(--rule);
  border-radius: 1.25rem;
  background: color-mix(in srgb, var(--color-foreground) 3%, transparent);
  scroll-snap-align: start;
}

@media (min-width: 1024px) {
  .rc-card {
    width: clamp(34rem, 44vw, 46rem);
  }
}

.rc-mark {
  display: block;
  height: 2.25rem;
  margin-bottom: 0.5rem;
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 4.5rem;
  line-height: 1;
  color: var(--color-primary-deep);
  opacity: 0.5;
  pointer-events: none;
}

.rc-quote {
  flex: 1;
  margin: 0;
}

/* Preview: a fixed number of lines, the rest lives in the sheet. */
.rc-quote p {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 6;
  line-clamp: 6;
  overflow: hidden;
}

@media (max-width: 1023px) {
  .rc-quote p {
    -webkit-line-clamp: 7;
    line-clamp: 7;
  }
}

.rc-quote p {
  margin: 0 0 1rem;
  font-family: var(--font-display);
  font-size: clamp(1.125rem, 1.6vw, 1.5rem);
  font-weight: 400;
  letter-spacing: -0.015em;
  line-height: 1.45;
  color: color-mix(in srgb, var(--color-foreground) 85%, transparent);
}

.rc-quote p:last-child {
  margin-bottom: 0;
}

/* —— Person —— */
.rc-more {
  --ax: 0;
  --ay: -1;
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 0.625rem;
  margin-top: 1.25rem;
  padding: 0.5rem 0.625rem 0.5rem 1rem;
  border: 1px solid var(--rule);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.rc-more:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.rc-more__icon {
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  background: var(--color-primary);
  color: #121821;
  font-size: 0.8125rem;
}

.rc-person {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
  margin-top: 1.75rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--rule);
}

.rc-avatar {
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: var(--color-foreground);
  color: var(--color-background);
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.04em;
}

.rc-card:nth-child(even) .rc-avatar {
  background: var(--color-primary);
  color: #121821;
}

.rc-name {
  display: block;
  font-family: var(--font-display);
  font-size: 1.125rem;
  font-style: normal;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.rc-meta {
  margin: 0.25rem 0 0;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-muted);
}

.rc-headline {
  margin: 0.5rem 0 0;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: var(--color-muted);
}

/* —— Source link —— */
.rc-source {
  margin: 1.5rem auto 0;
}

.rc-source a {
  color: inherit;
  text-decoration: none;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding-bottom: 0.125rem;
  border-bottom: 1px solid var(--rule);
}

.rc-source a:hover {
  border-bottom-color: currentColor;
}
</style>
