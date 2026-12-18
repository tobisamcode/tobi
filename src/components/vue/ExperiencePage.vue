<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createSplit } from '@/lib/create-split';
import {
  careerStart,
  formatDuration,
  formatMonth,
  initials,
  roles,
} from '@/lib/experience';
import RollText from '@/components/vue/RollText.vue';
import ThemeToggle from '@/components/vue/ThemeToggle.vue';

gsap.registerPlugin(ScrollTrigger);

const rootRef = useTemplateRef<HTMLElement>('root');
const titleRef = useTemplateRef<HTMLElement>('title');
const timelineRef = useTemplateRef<HTMLElement>('timeline');
const viewportRef = useTemplateRef<HTMLElement>('viewport');
const trackRef = useTemplateRef<HTMLElement>('track');
const fillRef = useTemplateRef<HTMLElement>('fill');
const counterRef = useTemplateRef<HTMLElement>('counter');

const now = new Date();
const startYear = Number(careerStart.slice(0, 4));
const years = now.getFullYear() - startYear;
const current = roles.find((r) => !r.end);
const pad = (n: number) => String(n).padStart(2, '0');

/* Highlights show in full up to ~this many characters; the rest (plus
   projects / company notes) sit behind a "Show more" toggle so long roles
   don't flood the card. Always keeps at least one point visible. */
const LEAD_BUDGET = 280;

function splitHighlights(highlights: string[]) {
  let used = 0;
  let count = 0;
  for (const point of highlights) {
    if (count > 0 && used + point.length > LEAD_BUDGET) break;
    used += point.length;
    count++;
  }
  return { lead: highlights.slice(0, count), rest: highlights.slice(count) };
}

const items = roles.map((role) => {
  const { lead, rest } = splitHighlights(role.highlights);
  return {
    ...role,
    lead,
    rest,
    hasMore: rest.length > 0 || Boolean(role.about) || Boolean(role.projects?.length),
    year: role.start.slice(0, 4),
    range: `${formatMonth(role.start)} — ${role.end ? formatMonth(role.end) : 'Present'}`,
    duration: formatDuration(role.start, role.end, now),
  };
});

const expanded = ref<boolean[]>(items.map(() => false));

function toggle(index: number) {
  expanded.value[index] = !expanded.value[index];
  // The vertical (mobile) layout changes height — re-measure triggers once
  // the expand transition settles. The desktop rail only grows the card.
  if (window.matchMedia('(max-width: 1023px)').matches) {
    window.setTimeout(() => ScrollTrigger.refresh(), 650);
  }
}

let mm: gsap.MatchMedia | null = null;
let split: ReturnType<typeof createSplit> | null = null;

function setCounter(active: number) {
  if (counterRef.value) counterRef.value.textContent = pad(Math.max(active, 1));
}

onMounted(async () => {
  await nextTick();
  const root = rootRef.value;
  const timeline = timelineRef.value;
  const viewport = viewportRef.value;
  const track = trackRef.value;
  const fill = fillRef.value;
  if (!root || !timeline || !viewport || !track || !fill) return;

  const entries = gsap.utils.toArray<HTMLElement>('.x-item', track);
  const markActive = (count: number) => {
    entries.forEach((el, i) => el.classList.toggle('is-active', i < count));
    setCounter(count);
  };

  mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
    markActive(entries.length);
    gsap.set(fill, { scale: 1 });
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // —— Hero: masked line rise, then the rest ——
    if (titleRef.value) {
      split = createSplit(titleRef.value, 'lines', 'x-line');
      gsap.from(split.lines, {
        yPercent: 105,
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.09,
        delay: 0.15,
      });
    }
    gsap.from(root.querySelectorAll('[data-hero]'), {
      y: 24,
      opacity: 0,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.08,
      delay: 0.45,
    });
    // —— Generic section reveals ——
    gsap.utils.toArray<HTMLElement>('[data-reveal]', root).forEach((el) => {
      gsap.from(el, {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      });
    });
  });

  // —— Desktop: pinned horizontal timeline ——
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    // Where each node sits along the track, as a share of its width. The fill's
    // tip crosses node i exactly when scroll progress reaches offsets[i].
    let offsets: number[] = [];
    const measure = () => {
      const width = track.scrollWidth;
      offsets = entries.map((el) => {
        const node = el.querySelector<HTMLElement>('.x-item__node');
        return node ? (el.offsetLeft + node.offsetLeft + node.offsetWidth / 2) / width : 0;
      });
    };

    const scrollTween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: timeline,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        onRefresh: measure,
        onUpdate: (self) => {
          markActive(offsets.filter((o) => o <= self.progress).length);
        },
      },
    });

    // The track is translated by p × (W − V) while the fill grows to p × W,
    // so its tip glides from the left edge of the screen to the right.
    gsap.fromTo(
      fill,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top top',
          end: () => `+=${distance()}`,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      },
    );

    entries.forEach((el) => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          containerAnimation: scrollTween,
          start: 'left 92%',
          toggleActions: 'play none none reverse',
        },
      });
      tl.from(el.querySelector('.x-item__date'), {
        yPercent: 30,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
      })
        .from(
          el.querySelector('.x-item__stem'),
          { scaleY: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.6',
        )
        .from(
          el.querySelector('.x-card'),
          { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out' },
          '-=0.4',
        );
    });

    measure();
  });

  // —— Mobile / tablet: vertical timeline ——
  mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      fill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: track, start: 'top 60%', end: 'bottom 60%', scrub: true },
      },
    );

    entries.forEach((el, i) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 60%',
        onEnter: () => markActive(i + 1),
        onLeaveBack: () => markActive(i),
      });
      gsap.from(el.querySelectorAll('.x-item__date, .x-card'), {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      });
    });
  });

  // Webfonts change line breaks and widths — re-measure once they settle.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
});

onUnmounted(() => {
  mm?.revert();
  split?.revert();
});
</script>

<template>
  <div ref="root" class="x">
    <header class="x-header x-container">
      <!-- Left column stays clear for the parked TN logo (desktop). -->
      <span aria-hidden="true" />
      <ThemeToggle />
      <nav class="x-header__nav" aria-label="Experience">
        <a href="/works"><RollText>Works</RollText></a>
        <a href="/"><RollText>Close</RollText></a>
      </nav>
    </header>

    <!-- Hero -->
    <section class="x-hero x-container">
      <div class="x-eyebrow" data-hero>
        <span>Experience</span>
        <span>({{ startYear }}—{{ now.getFullYear() }})</span>
      </div>
      <h1 ref="title" class="x-title">
        {{ years }} years building fintech, payments &amp; AI products — end to end.
      </h1>
      <p class="x-lead" data-hero>
        From a React internship in Lagos to leading business-banking frontends and AI tooling for
        teams across the UK, Canada, the UAE, and Nigeria.
      </p>
    </section>

    <!-- Timeline: pinned + horizontal on desktop, vertical below 1024px -->
    <section ref="timeline" class="x-timeline" aria-labelledby="timeline-title">
      <div class="x-timeline__head x-container">
        <h2 id="timeline-title" class="x-label"><span>01</span> Timeline</h2>
        <p class="x-timeline__count" aria-hidden="true">
          <span ref="counter">01</span> / {{ pad(items.length) }}
        </p>
      </div>

      <div ref="viewport" class="x-viewport">
        <div ref="track" class="x-track">
          <div class="x-axis" aria-hidden="true">
            <span ref="fill" class="x-axis__fill" />
          </div>

          <ol class="x-list">
            <li
              v-for="(item, i) in items"
              :key="item.start + item.company"
              class="x-item"
              :class="{ 'is-current': !item.end }"
            >
              <div class="x-item__date">
                <span class="x-item__year">{{ item.year }}</span>
                <span class="x-item__range">{{ item.range }}</span>
              </div>
              <span class="x-item__node" aria-hidden="true" />
              <span class="x-item__stem" aria-hidden="true" />

              <article class="x-card">
                <p class="x-card__meta">
                  <span>{{ item.type }}</span>
                  <span>{{ item.duration }}</span>
                </p>
                <div class="x-card__head">
                  <span class="x-card__logo" :class="{ 'has-image': item.logo }">
                    <img
                      v-if="item.logo"
                      :src="item.logo"
                      :alt="`${item.company} logo`"
                      width="44"
                      height="44"
                      loading="lazy"
                    />
                    <span v-else aria-hidden="true">{{ initials(item.company) }}</span>
                  </span>
                  <div>
                    <h3 class="x-card__title">{{ item.title }}</h3>
                    <p class="x-card__company">
                      {{ item.company }}
                      <span v-if="!item.end" class="x-card__now">Now</span>
                    </p>
                  </div>
                </div>
                <p class="x-card__where">
                  <span v-if="item.companyNote">{{ item.companyNote }} · </span>{{ item.location }}
                  · {{ item.mode }}
                </p>
                <ul v-if="item.lead.length" class="x-card__points">
                  <li v-for="point in item.lead" :key="point">{{ point }}</li>
                </ul>

                <template v-if="item.hasMore">
                  <div
                    :id="`role-more-${i}`"
                    class="x-card__more"
                    :class="{ 'is-open': expanded[i] }"
                    :inert="!expanded[i]"
                  >
                    <div class="x-card__more-inner">
                      <ul v-if="item.rest.length" class="x-card__points">
                        <li v-for="point in item.rest" :key="point">{{ point }}</li>
                      </ul>
                      <p v-if="item.projects?.length" class="x-card__extra">
                        <span>Projects</span>{{ item.projects.join(' · ') }}
                      </p>
                      <p v-if="item.about" class="x-card__extra">
                        <span>About</span>{{ item.about }}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="x-card__toggle"
                    :class="{ 'is-open': expanded[i] }"
                    :aria-expanded="expanded[i]"
                    :aria-controls="`role-more-${i}`"
                    @click="toggle(i)"
                  >
                    <span class="x-card__toggle-icon" aria-hidden="true" />
                    {{
                      expanded[i]
                        ? 'Show less'
                        : item.rest.length
                          ? `Show ${item.rest.length} more`
                          : 'Show details'
                    }}
                  </button>
                </template>
                <ul class="x-card__stack" aria-label="Stack">
                  <li v-for="tech in item.stack" :key="tech">{{ tech }}</li>
                </ul>
                <ul v-if="item.links?.length" class="x-card__links">
                  <li v-for="link in item.links" :key="link.href">
                    <a :href="link.href" class="x-card__link" target="_blank" rel="noreferrer">
                      <RollText>{{ link.label }}</RollText>
                      <span aria-hidden="true">↗</span>
                      <span class="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                </ul>
              </article>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- Now -->
    <section v-if="current" class="x-now x-container" data-reveal>
      <h2 class="x-label"><span>02</span> Now</h2>
      <p class="x-now__statement">
        {{ current.title }} at <span class="serif">{{ current.company }}</span> — building
        regulated, cross-border banking for businesses and people.
      </p>
      <div class="x-now__links">
        <a href="/"><RollText>Back to home</RollText></a>
        <a href="/profile"><RollText>Read the profile</RollText></a>
      </div>
    </section>

    <footer class="x-footer x-container">
      <span>&copy; {{ now.getFullYear() }} Tobi Adesokan</span>
      <span>Lagos, NG</span>
    </footer>
  </div>
</template>

<style scoped>
.x {
  --rule: color-mix(in srgb, var(--color-foreground) 16%, transparent);
  --gutter: 24px;
  --node: 13px;
  min-height: 100svh;
  overflow-x: clip;
  background-color: var(--color-background);
  color: var(--color-foreground);
}

@media (min-width: 1024px) {
  .x {
    --gutter: 48px;
  }
}

/* Clear the sticky MobileMenu pill. */
@media (max-width: 1023px) {
  .x {
    padding-bottom: 5rem;
  }
}

.x a {
  color: inherit;
  text-decoration: none;
}

.x-container {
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

.x-label {
  display: flex;
  gap: 0.75rem;
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: uppercase;
}

.x-label span {
  color: var(--color-muted);
}

/* —— Header —— */
.x-header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding-block: 20px;
  font-size: 0.9375rem;
  font-weight: 500;
  text-transform: uppercase;
}

.x-header__nav {
  display: flex;
  gap: 1.5rem;
  justify-self: end;
}

@media (max-width: 1023px) {
  .x-header {
    grid-template-columns: auto 1fr;
  }

  .x-header > span:first-child {
    display: none;
  }
}

/* —— Hero —— */
.x-hero {
  padding-top: clamp(4rem, 11vw, 8rem);
}

.x-eyebrow {
  display: flex;
  justify-content: space-between;
  padding-bottom: 1rem;
  margin-bottom: clamp(1.5rem, 4vw, 3rem);
  border-bottom: 1px solid var(--rule);
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
}

.x-title {
  max-width: 15ch;
  margin: 0;
  font-family: var(--font-switzer);
  font-size: clamp(2.75rem, 7.4vw, 7.5rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 0.95;
}

.x-lead {
  max-width: 36rem;
  margin: clamp(2rem, 4vw, 3rem) 0 0 auto;
  font-size: clamp(1.125rem, 1.8vw, 1.5rem);
  font-weight: 300;
  letter-spacing: -0.02em;
  line-height: 1.35;
  color: color-mix(in srgb, var(--color-foreground) 80%, transparent);
}

/* —— Timeline (shared) —— */
.x-timeline {
  margin-top: clamp(5rem, 10vw, 8rem);
}

.x-timeline__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.x-timeline__count {
  margin: 0;
  font-family: var(--font-switzer);
  font-size: 0.875rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--color-muted);
}

.x-timeline__count span {
  color: var(--color-foreground);
}

.x-track {
  position: relative;
}

.x-axis {
  position: absolute;
  background: var(--rule);
}

.x-axis__fill {
  position: absolute;
  inset: 0;
  background: var(--color-foreground);
}

.x-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.x-item {
  position: relative;
}

.x-item__year {
  display: block;
  font-family: var(--font-switzer);
  font-size: clamp(3rem, 5.2vw, 5.5rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 0.9;
  color: var(--color-muted);
  transition: color 0.5s ease;
}

.x-item__range {
  display: block;
  margin-top: 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
}

.x-item.is-active .x-item__year {
  color: var(--color-foreground);
}

.x-item__node {
  position: relative;
  z-index: 1;
  display: block;
  width: var(--node);
  height: var(--node);
  border: 1px solid var(--color-muted);
  border-radius: 50%;
  background: var(--color-background);
  transition:
    background-color 0.4s ease,
    border-color 0.4s ease,
    transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.x-item.is-active .x-item__node {
  border-color: var(--color-foreground);
  background: var(--color-foreground);
  transform: scale(1.25);
}

/* Current role: accent node with a soft pulse. */
.x-item.is-current.is-active .x-item__node {
  border-color: var(--color-primary-deep);
  background: var(--color-primary-deep);
}

.x-item.is-current .x-item__node::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: 50%;
  border: 1px solid var(--color-primary-deep);
  animation: x-pulse 2s ease-out infinite;
}

@keyframes x-pulse {
  from {
    transform: scale(1);
    opacity: 0.8;
  }
  to {
    transform: scale(3);
    opacity: 0;
  }
}

.x-item__stem {
  display: block;
  width: 1px;
  background: var(--rule);
  transform-origin: top;
}

.x-card__meta {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin: 0 0 0.875rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--rule);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
}

.x-card__head {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.875rem;
  align-items: start;
}

/* Logo tile — image when we have one, initials otherwise. */
.x-card__logo {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-top: 0.125rem;
  overflow: hidden;
  border: 1px solid var(--rule);
  border-radius: 0.625rem;
  font-family: var(--font-switzer);
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--color-muted);
}

.x-card__logo.has-image {
  border-color: transparent;
}

.x-card__logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.x-card__title {
  margin: 0;
  font-size: clamp(1.25rem, 1.6vw, 1.5rem);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.x-card__company {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin: 0.375rem 0 0;
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 300;
  font-size: clamp(1.25rem, 1.6vw, 1.5rem);
  line-height: 1.2;
}

.x-card__now {
  padding: 0.125rem 0.5rem;
  border-radius: 999px;
  background: var(--color-primary);
  color: #121821;
  font-family: var(--font-sans);
  font-style: normal;
  font-size: 0.6875rem;
  font-weight: 500;
  text-transform: uppercase;
}

.x-card__where {
  margin: 0.5rem 0 0;
  font-size: 0.8125rem;
  color: var(--color-muted);
}

.x-card__points {
  display: grid;
  gap: 0.5rem;
  margin: 1.125rem 0 0;
  padding: 0;
  list-style: none;
}

.x-card__points li {
  position: relative;
  padding-left: 1rem;
  font-size: 0.9375rem;
  line-height: 1.45;
  color: color-mix(in srgb, var(--color-foreground) 78%, transparent);
}

.x-card__points li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.65em;
  width: 0.375rem;
  height: 1px;
  background: currentColor;
}

.x-card__points:first-child {
  margin-top: 0.5rem;
}

/* Collapsible rest: animates 0fr → 1fr so it opens to its natural height. */
.x-card__more {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.x-card__more.is-open {
  grid-template-rows: 1fr;
}

.x-card__more-inner {
  min-height: 0;
  overflow: hidden;
  opacity: 0;
  transition: opacity 0.4s ease;
}

.x-card__more.is-open .x-card__more-inner {
  opacity: 1;
  transition-delay: 0.1s;
}

.x-card__extra {
  margin: 1rem 0 0;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-muted);
}

.x-card__extra span {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.6875rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-foreground);
}

.x-card__toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.375rem 0.875rem 0.375rem 0.625rem;
  border: 1px solid var(--rule);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
}

.x-card__toggle:hover {
  background: var(--color-foreground);
  color: var(--color-background);
}

.x-card__toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Plus → minus */
.x-card__toggle-icon {
  position: relative;
  width: 0.625rem;
  height: 0.625rem;
}

.x-card__toggle-icon::before,
.x-card__toggle-icon::after {
  content: '';
  position: absolute;
  top: calc(50% - 0.5px);
  left: 0;
  width: 100%;
  height: 1px;
  background: currentColor;
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.x-card__toggle-icon::after {
  transform: rotate(90deg);
}

.x-card__toggle.is-open .x-card__toggle-icon::after {
  transform: rotate(0deg);
}

.x-card__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin: 1.125rem 0 0;
  padding: 0;
  list-style: none;
}

.x-card__stack li {
  padding: 0.25rem 0.625rem;
  border: 1px solid var(--rule);
  border-radius: 999px;
  font-size: 0.75rem;
  white-space: nowrap;
}

.x-card__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}

.x-card__link {
  display: inline-flex;
  gap: 0.375rem;
  font-size: 0.8125rem;
  font-weight: 500;
  border-bottom: 1px solid var(--rule);
  padding-bottom: 0.125rem;
}

/* —— Desktop: horizontal rail —— */
@media (min-width: 1024px) {
  .x-timeline {
    --date-h: clamp(7rem, 17vh, 10rem);
    /* Drops the rail toward the optical centre of the pinned viewport. */
    --rail-top: clamp(0.5rem, 6vh, 4rem);
    display: flex;
    flex-direction: column;
    height: 100svh;
    margin-top: clamp(5rem, 10vw, 8rem);
    /* Clears the parked TN logo while pinned. */
    padding-top: 5.5rem;
  }

  /* margin-inline:auto would shrink it in this flex column. */
  .x-timeline__head {
    width: 100%;
  }

  .x-viewport {
    flex: 1;
    min-height: 0;
    margin-top: clamp(1.5rem, 4vh, 3rem);
    overflow: hidden;
  }

  .x-track {
    width: max-content;
    height: 100%;
    /* Room at the end so the last role can travel in from the right. */
    padding-inline: var(--gutter) 30vw;
    will-change: transform;
  }

  .x-axis {
    left: 0;
    right: 0;
    top: calc(var(--rail-top) + var(--date-h) + var(--node) / 2);
    height: 1px;
  }

  .x-axis__fill {
    transform-origin: left center;
  }

  .x-list {
    display: flex;
    height: 100%;
    padding-block: var(--rail-top) clamp(1.5rem, 5vh, 3rem);
  }

  .x-item {
    display: flex;
    flex-direction: column;
    flex: 0 0 clamp(24rem, 30vw, 30rem);
    /* Generous gutter between roles along the rail. */
    padding-right: clamp(5rem, 9vw, 9rem);
  }

  .x-item__date {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    height: var(--date-h);
    padding-bottom: 1.25rem;
  }

  .x-item__stem {
    height: clamp(1.5rem, 4vh, 2.75rem);
    margin-left: calc(var(--node) / 2 - 0.5px);
  }

  /* Fills the rest of the pinned column; scrolls if an expanded role is
     taller than the screen. */
  .x-card {
    flex: 1;
    min-height: 0;
    padding: 0.25rem 0.75rem 2rem 0;
    margin-right: -0.75rem;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--rule) transparent;
    /* Soft edge so an expanded, scrollable card reads as "more below". */
    mask-image: linear-gradient(to bottom, #000 calc(100% - 2.5rem), transparent);
  }
}

/* —— Mobile / tablet: vertical rail —— */
@media (max-width: 1023px) {
  .x-viewport {
    margin-top: 2.5rem;
  }

  .x-track {
    max-width: 44rem;
    margin-inline: auto;
    padding-inline: var(--gutter);
  }

  .x-axis {
    top: 0.5rem;
    bottom: 0;
    left: calc(var(--gutter) + var(--node) / 2 - 0.5px);
    width: 1px;
  }

  .x-axis__fill {
    transform-origin: center top;
  }

  .x-item {
    padding: 0 0 3.5rem 2.5rem;
  }

  .x-item__node {
    position: absolute;
    left: 0;
    top: 0.5rem;
  }

  .x-item__stem {
    display: none;
  }

  .x-item__year {
    font-size: clamp(2.5rem, 11vw, 3.5rem);
  }

  .x-card {
    margin-top: 1.5rem;
  }
}

/* —— Now —— */
.x-now {
  margin-top: clamp(5rem, 10vw, 9rem);
}

.x-now .x-label {
  padding-top: clamp(2rem, 4vw, 3rem);
  border-top: 1px solid var(--rule);
}

.x-now__statement {
  max-width: 20ch;
  margin: 1.5rem 0 0;
  font-family: var(--font-switzer);
  font-size: clamp(2.25rem, 6vw, 6rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
}

.x-now__links {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2.5rem;
  margin-top: clamp(2rem, 4vw, 3rem);
  font-size: 0.9375rem;
  font-weight: 500;
  text-transform: uppercase;
}

.x-now__links a {
  padding-bottom: 0.25rem;
  border-bottom: 1px solid var(--rule);
}

/* —— Footer —— */
.x-footer {
  display: flex;
  justify-content: space-between;
  padding-block: clamp(4rem, 8vw, 6rem) 2rem;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
}
</style>
