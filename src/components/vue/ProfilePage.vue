<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, useTemplateRef } from 'vue';
import gsap from 'gsap';
import NameTicker from '@/components/vue/NameTicker.vue';
import RollText from '@/components/vue/RollText.vue';
import ThemeToggle from '@/components/vue/ThemeToggle.vue';
import { onLenis } from '@/lib/lenis';

type TickerExpose = { setVelocity: (speed: number) => void };

const rootRef = useTemplateRef<HTMLElement>('root');
const tickerRef = useTemplateRef<TickerExpose>('ticker');

const year = new Date().getFullYear();

const facts = [
  { label: 'Role', value: 'Snr Full Stack Software Engineer' },
  { label: 'Based', value: 'Lagos, Nigeria' },
  { label: 'Focus', value: 'Fintech, Payments, AI & SaaS' },
  { label: 'Background', value: 'Mathematics, UNILAG' },
];

const expertise = [
  {
    index: '01',
    name: 'Fintech',
    desc: 'Ledger dashboards, KYC flows, and wallet systems for web-based fintech products.',
  },
  {
    index: '02',
    name: 'Payments',
    desc: 'Checkout rails, settlement tooling, and reconciliation UIs for payment platforms.',
  },
  {
    index: '03',
    name: 'AI',
    desc: 'AI-assisted workflows, model-backed features, and product surfaces that turn complex tools into clear actions.',
  },
  {
    index: '04',
    name: 'SaaS',
    desc: 'Multi-tenant SaaS platforms, admin consoles, and subscription-ready product shells.',
  },
];

const interests = ['Paintball', 'Beach days', 'Hangouts'];

let enterTl: gsap.core.Timeline | null = null;

/* Feed the site-wide smooth scroll's velocity into the name ticker, so
   scrolling speeds the name up. */
let stopTickerSync: (() => void) | null = null;
let offScroll: (() => void) | null = null;
let observer: IntersectionObserver | null = null;

onMounted(async () => {
  await nextTick();
  const root = rootRef.value;
  if (!root) return;

  stopTickerSync = onLenis((lenis) => {
    offScroll = lenis.on('scroll', ({ velocity }) => tickerRef.value?.setVelocity(velocity));
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroItems = root.querySelectorAll<HTMLElement>('[data-hero]');
  const sections = root.querySelectorAll<HTMLElement>('[data-reveal]');

  if (reduceMotion) {
    sections.forEach((el) => el.classList.add('is-in'));
    return;
  }

  enterTl = gsap.timeline({ delay: 0.15 });
  enterTl.from(heroItems, {
    yPercent: 40,
    opacity: 0,
    duration: 1.2,
    ease: 'expo.out',
    stagger: 0.08,
  });

  // Locomotive moves content with transforms, which IntersectionObserver
  // still sees — so plain IO drives the section reveals.
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer?.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  sections.forEach((el) => observer?.observe(el));
});

onUnmounted(() => {
  enterTl?.kill();
  observer?.disconnect();
  stopTickerSync?.();
  offScroll?.();
});
</script>

<template>
  <div ref="root" class="p">
    <header class="p-header p-container">
      <!-- Left column stays clear for the parked TN logo (desktop). -->
      <span aria-hidden="true" />
      <ThemeToggle />
      <nav class="p-header__nav" aria-label="Profile">
        <a href="/works"><RollText>Works</RollText></a>
        <a href="/"><RollText>Close</RollText></a>
      </nav>
    </header>

    <!-- Hero -->
    <section class="p-hero">
      <div class="p-container">
        <div class="p-hero__eyebrow" data-hero>
          <span>Profile</span>
          <span>({{ year }})</span>
        </div>
      </div>
      <h1 class="p-name" data-hero>
        <NameTicker ref="ticker" text="Oluwatobiloba Samuel Adesokan" />
      </h1>
      <div class="p-container p-intro">
        <figure class="p-portrait" data-hero>
          <img
            src="/images/linkedin-gray.png"
            alt="Tobi Adesokan"
            width="1254"
            height="1254"
            loading="eager"
          />
        </figure>
        <p class="p-hero__lead" data-hero>
          A Lagos based software engineer shaped by
          <span class="serif">mathematics</span> — once deep in theorems and proofs, now deep in
          systems, products, and the craft of shipping software.
        </p>
      </div>
    </section>

    <dl class="p-facts p-container" data-reveal>
      <div v-for="fact in facts" :key="fact.label">
        <dt>{{ fact.label }}</dt>
        <dd>{{ fact.value }}</dd>
      </div>
    </dl>

    <!-- About -->
    <section class="p-section p-container" data-reveal>
      <h2 class="p-label"><span>01</span> About</h2>
      <div class="p-section__body">
        <p class="p-big">
          The same curiosity that made mathematics feel endless still drives how he builds.
        </p>
        <div class="p-columns">
          <p>
            Tobi moved from a mathematics scholar’s desk into the messy, practical world of
            engineering — APIs, interfaces, and end-to-end products.
          </p>
          <p>
            Lately that path has opened into AI: exploring how models, tools, and thoughtful product
            design can turn complex ideas into something people can actually use.
          </p>
        </div>
      </div>
    </section>

    <!-- Quote -->
    <section class="p-quote p-container" data-reveal>
      <blockquote>
        <p>
          “Problem solving is less about having every answer upfront, and more about staying with
          the question long enough to find a way through. Constraints sharpen the mind — every
          outage, every dead end, every broken assumption is another chance to build something that
          <span class="serif">actually works.</span>”
        </p>
        <footer>— Tobi Adesokan</footer>
      </blockquote>
    </section>

    <!-- Work -->
    <section id="work" class="p-section p-container" data-reveal>
      <h2 class="p-label"><span>02</span> Work</h2>
      <div class="p-section__body">
        <p class="p-big">
          Tobi has shipped across fintech, payments, AI, and SaaS — building products end to end,
          from systems design to the interfaces people actually use.
        </p>
      </div>
    </section>

    <ol class="p-expertise p-container" data-reveal>
      <li v-for="item in expertise" :key="item.name" class="p-expertise__row">
        <span class="p-expertise__index">{{ item.index }}</span>
        <h3 class="p-expertise__name">{{ item.name }}</h3>
        <p class="p-expertise__desc">{{ item.desc }}</p>
      </li>
    </ol>

    <!-- Outside work -->
    <section class="p-section p-container" data-reveal>
      <h2 class="p-label"><span>03</span> Outside work</h2>
      <div class="p-section__body">
        <p class="p-interests">
          <template v-for="(interest, i) in interests" :key="interest">
            <span :class="{ serif: i === 1 }">{{ interest }}</span
            ><span v-if="i < interests.length - 1" class="p-interests__sep">/</span>
          </template>
        </p>
        <p class="p-muted">The other side of the screen.</p>
      </div>
    </section>

    <!-- Closing -->
    <section class="p-closing p-container" data-reveal>
      <p class="p-closing__statement">
        Building the harder way, <span class="serif">learning</span> by doing.
      </p>
      <div class="p-closing__links">
        <a href="/"><RollText>Back to home</RollText></a>
        <a href="/works"><RollText>See works</RollText></a>
      </div>
    </section>

    <footer class="p-footer p-container">
      <span>&copy; {{ year }} Tobi Adesokan</span>
      <span>Lagos, NG</span>
    </footer>
  </div>
</template>

<style scoped>
.p {
  --rule: color-mix(in srgb, var(--color-foreground) 16%, transparent);
  --gutter: 24px;
  min-height: 100svh;
  overflow-x: hidden;
  background-color: var(--color-background);
  color: var(--color-foreground);
}

@media (min-width: 1024px) {
  .p {
    --gutter: 48px;
  }
}

/* Clear the sticky MobileMenu pill. */
@media (max-width: 1023px) {
  .p {
    padding-bottom: 5rem;
  }
}

.p a {
  color: inherit;
  text-decoration: none;
}

.p-container {
  max-width: 1440px;
  margin-inline: auto;
  padding-inline: var(--gutter);
}

.serif {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 300;
}

/* —— Header —— */
.p-header {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding-block: 20px;
  font-size: 0.9375rem;
  font-weight: 500;
  text-transform: uppercase;
}

.p-header__nav {
  display: flex;
  gap: 1.5rem;
  justify-self: end;
}

/* No logo below 1024px: toggle moves into the left column. */
@media (max-width: 1023px) {
  .p-header {
    grid-template-columns: auto 1fr;
  }

  .p-header > span:first-child {
    display: none;
  }
}

/* —— Hero —— */
.p-hero {
  padding-top: clamp(4rem, 12vw, 9rem);
}

.p-hero__eyebrow {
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

.p-name {
  margin: 0;
  font-weight: inherit;
}

/* Portrait (square, no radius) + lead: stacked on mobile, side by side on desktop. */
.p-intro {
  display: grid;
  gap: 2rem;
  margin-top: clamp(2.5rem, 6vw, 5rem);
}

@media (min-width: 1024px) {
  .p-intro {
    grid-template-columns: 5fr 7fr;
    align-items: end;
    gap: var(--gutter);
  }
}

.p-portrait {
  width: min(70%, 22rem);
  margin: 0;
  aspect-ratio: 4 / 5;
  overflow: hidden;
}

@media (min-width: 1024px) {
  .p-portrait {
    width: min(100%, 26rem);
  }
}

.p-portrait img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 20%;
  filter: grayscale(1);
}

.p-hero__lead {
  max-width: 46rem;
  margin: 0 0 0 auto;
  font-size: clamp(1.375rem, 3.2vw, 2.25rem);
  font-weight: 300;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.p-hero__lead .serif,
.p-quote .serif,
.p-closing .serif {
  color: var(--color-primary-deep);
}

/* —— Facts —— */
.p-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.75rem var(--gutter);
  margin-top: clamp(4rem, 9vw, 7rem);
  margin-bottom: 0;
}

.p-facts > div {
  padding-top: 1rem;
  border-top: 1px solid var(--rule);
}

@media (min-width: 1024px) {
  .p-facts {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.p-facts dt {
  margin-bottom: 0.5rem;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
}

.p-facts dd {
  margin: 0;
  font-size: clamp(1rem, 1.6vw, 1.25rem);
  line-height: 1.3;
}

/* —— Labelled sections: label left, body right on desktop —— */
.p-section {
  display: grid;
  gap: 1.5rem;
  margin-top: clamp(5rem, 11vw, 10rem);
}

@media (min-width: 1024px) {
  .p-section {
    grid-template-columns: 3fr 9fr;
    gap: var(--gutter);
  }
}

.p-label {
  display: flex;
  gap: 0.75rem;
  align-self: start;
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: uppercase;
}

.p-label span {
  color: var(--color-muted);
}

.p-big {
  margin: 0;
  font-size: clamp(1.75rem, 4.4vw, 3.5rem);
  font-weight: 300;
  letter-spacing: -0.04em;
  line-height: 1.08;
}

.p-columns {
  display: grid;
  gap: 1.25rem;
  margin-top: clamp(2rem, 4vw, 3rem);
  max-width: 52rem;
}

@media (min-width: 768px) {
  .p-columns {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--gutter);
  }
}

.p-columns p {
  margin: 0;
  font-size: clamp(1rem, 1.3vw, 1.125rem);
  line-height: 1.55;
  color: color-mix(in srgb, var(--color-foreground) 78%, transparent);
}

.p-muted {
  margin: 1rem 0 0;
  font-size: 1rem;
  color: var(--color-muted);
}

/* —— Quote —— */
.p-quote {
  margin-top: clamp(5rem, 11vw, 10rem);
}

.p-quote blockquote {
  margin: 0;
  padding-block: clamp(2.5rem, 6vw, 5rem);
  border-block: 1px solid var(--rule);
}

.p-quote p {
  margin: 0;
  max-width: 68rem;
  font-size: clamp(1.5rem, 3.6vw, 3rem);
  font-weight: 300;
  letter-spacing: -0.035em;
  line-height: 1.15;
}

.p-quote footer {
  margin-top: 2rem;
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
}

/* —— Expertise index —— */
.p-expertise {
  list-style: none;
  margin-top: clamp(3rem, 6vw, 5rem);
  margin-bottom: 0;
}

.p-expertise__row {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 1rem;
  align-items: baseline;
  padding-block: clamp(1.25rem, 2.5vw, 2rem);
  border-top: 1px solid var(--rule);
}

.p-expertise__row:last-child {
  border-bottom: 1px solid var(--rule);
}

.p-expertise__index {
  font-size: 0.8125rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--color-muted);
}

.p-expertise__name {
  margin: 0;
  font-size: clamp(2.5rem, 7vw, 6rem);
  font-weight: 300;
  letter-spacing: -0.05em;
  line-height: 1;
  text-transform: uppercase;
}

.p-expertise__desc {
  grid-column: 2;
  max-width: 26rem;
  margin: 0.75rem 0 0;
  font-size: 1rem;
  line-height: 1.45;
  color: var(--color-muted);
}

@media (min-width: 1024px) {
  .p-expertise__row {
    grid-template-columns: 3fr 5fr 4fr;
    column-gap: var(--gutter);
  }

  .p-expertise__desc {
    grid-column: 3;
    margin: 0;
  }
}

/* —— Interests —— */
.p-interests {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.5em;
  margin: 0;
  font-size: clamp(2rem, 5.5vw, 4.5rem);
  font-weight: 300;
  letter-spacing: -0.045em;
  line-height: 1.05;
}

.p-interests__sep {
  color: var(--color-muted);
}

/* —— Closing —— */
.p-closing {
  margin-top: clamp(6rem, 14vw, 12rem);
  padding-top: clamp(2.5rem, 5vw, 4rem);
  border-top: 1px solid var(--rule);
}

.p-closing__statement {
  margin: 0;
  max-width: 14ch;
  font-size: clamp(3rem, 9vw, 9rem);
  font-weight: 300;
  letter-spacing: -0.055em;
  line-height: 0.95;
}

.p-closing__links {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2.5rem;
  margin-top: clamp(2rem, 4vw, 3.5rem);
  font-size: 0.9375rem;
  font-weight: 500;
  text-transform: uppercase;
}

.p-closing__links a {
  padding-bottom: 0.25rem;
  border-bottom: 1px solid var(--rule);
}

/* —— Footer —— */
.p-footer {
  display: flex;
  justify-content: space-between;
  padding-block: clamp(4rem, 8vw, 6rem) 2rem;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
}

/* —— Scroll reveal —— */
[data-reveal] {
  opacity: 0;
  transform: translateY(2rem);
  transition:
    opacity 0.9s ease,
    transform 1.1s cubic-bezier(0.16, 1, 0.3, 1);
}

[data-reveal].is-in {
  opacity: 1;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  [data-reveal] {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
