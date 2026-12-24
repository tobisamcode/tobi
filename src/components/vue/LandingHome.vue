<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, useTemplateRef } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import RollText from '@/components/vue/RollText.vue';
import { HIDDEN, revealText } from '@/lib/textReveal';
import CircularLink from '@/components/vue/CircularLink.vue';
import HandUnderline from '@/components/vue/HandUnderline.vue';
import LocalClock from '@/components/vue/LocalClock.vue';
import ThemeToggle from '@/components/vue/ThemeToggle.vue';

const year = new Date().getFullYear();

gsap.registerPlugin(ScrollTrigger);

const rootRef = useTemplateRef<HTMLElement>('root');
let ctx: gsap.Context | null = null;

/* Entrance: masked line rises + clip reveals, staggered like the other pages.
   Both layouts are animated; the hidden one (display: none) is a no-op. */
function enter() {
  const root = rootRef.value;
  if (!root || ctx) return;
  root.classList.add('is-entered');

  ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } });

    // Desktop
    tl.from(
      '.desktop-landing .hero-image',
      { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'expo.inOut' },
      0,
    )
      .from('.desktop-landing .hero-image .c-image', { scale: 1.25, duration: 2.2 }, 0.2)
      .from('.desktop-landing .c-name__image .inner', { scale: 0.6, autoAlpha: 0 }, 0.3)
      .from('.desktop-landing .ov-inner', { yPercent: 110, stagger: 0.12, duration: 1.4 }, 0.5)
      .from('.desktop-landing .c-hoverlink__super', { y: 10, autoAlpha: 0, stagger: 0.12 }, 0.8)
      .from(
        '.desktop-landing .c-model__image',
        { clipPath: 'inset(0 0 100% 0)', ease: 'expo.inOut' },
        0.8,
      )
      .from(
        '.desktop-landing .c-circular-link',
        { scale: 0.8, rotate: -30, autoAlpha: 0, duration: 1.4 },
        0.9,
      )
      .from('.c-landing__meta', { y: -12, autoAlpha: 0, duration: 1 }, 0.6)
      // Mobile / tablet (above the fold)
      .from(
        '.mobile-landing .m-name__line > span',
        { yPercent: HIDDEN, stagger: 0.1, duration: 1, ease: 'power4.out' },
        0.1,
      )
      .from(
        '.mobile-landing .m-intro__image',
        { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut' },
        0.5,
      );

    // Text reveals line by line (textReveal.ts) — the hero copy on the
    // entrance's clock, everything below the fold as it scrolls in.
    revealText('.desktop-landing .details-title, .desktop-landing .details-jd', {
      scroll: false,
      delay: 0.4,
    });
    revealText('.desktop-landing .span-overflow > p', { scroll: false, delay: 0.7 });
    revealText('.mobile-landing .m-meta p', { scroll: false, delay: 0.5 });
    revealText('.mobile-landing .m-intro__bio', { scroll: false, delay: 0.7 });
    revealText(
      '.mobile-landing :is(.m-statement, .m-facts dt, .m-facts dd, .m-more p, .m-footer span)',
    );
    gsap.from('.mobile-landing .m-more .c-circular-link', {
      y: 30,
      autoAlpha: 0,
      duration: 1.1,
      ease: 'expo.out',
      scrollTrigger: { trigger: '.mobile-landing .m-more', start: 'clamp(top 88%)', once: true },
    });
  }, root);
}

onMounted(async () => {
  await nextTick();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    rootRef.value?.classList.add('is-entered');
    return;
  }
  // First visit: the intro preloader covers the page — start as it lifts.
  if (document.documentElement.dataset.intro === 'play') {
    window.addEventListener('intro:done', enter, { once: true });
  } else {
    enter();
  }
});

onUnmounted(() => {
  window.removeEventListener('intro:done', enter);
  ctx?.revert();
});
</script>

<template>
  <div ref="root" class="c-landing">
    <!-- Desktop — mirrors korty-eo LandingDesktop -->
    <div class="desktop-landing">
      <div class="c-landing__header">
        <!-- Invisible slot: loader parks the animated TN logo here. -->
        <span class="c-landing__logo-target" data-logo-target aria-hidden="true"></span>
        <div class="c-landing__meta">
          <ThemeToggle />
          <LocalClock />
        </div>
      </div>

      <div class="c-landing__desktop">
        <div class="hero-content">
          <div class="hero-image" aria-hidden="true">
            <div class="c-image" />
          </div>

          <div class="c-name__image">
            <div class="inner" />
          </div>

          <div class="c-name__details">
            <h1 class="details-title">Tobi_</h1>
            <p class="details-jd">
              Snr Full Stack<br />
              Software Engineer
            </p>
          </div>
        </div>

        <div class="hero-links">
          <div class="c-hoverlink hover-link-1">
            <div class="span-overflow">
              <p>
                Based in Lagos, Nigeria. Tobi builds end-to-end web products — for web-based
                <HandUnderline variant="a">fintech</HandUnderline>,
                <HandUnderline variant="b">payments</HandUnderline>,
                <HandUnderline variant="c">AI</HandUnderline>, and
                <HandUnderline variant="d">SaaS platforms</HandUnderline>.
              </p>
            </div>
            <div>
              <a href="/works" class="menu__item">
                <span class="menu__item-label">
                  <sup class="c-hoverlink__super">01</sup>
                  <span class="link-overflow">
                    <span class="ov-inner">
                      <RollText> W<span class="font-serif">O</span>RKS </RollText>
                    </span>
                  </span>
                </span>
              </a>
            </div>
          </div>

          <div class="c-hoverlink hover-link-2">
            <div>
              <a href="/experience" class="menu__item">
                <span class="menu__item-label">
                  <sup class="c-hoverlink__super">02</sup>
                  <span class="link-overflow">
                    <span class="ov-inner">
                      <RollText> EXPERIENCE </RollText>
                    </span>
                  </span>
                </span>
              </a>
            </div>
            <div class="span-overflow">
              <p>roles, teams, and the systems behind them — shipped end to end.</p>
            </div>
          </div>

          <div class="c-hoverlink hover-link-3">
            <div class="image-details">
              <div class="span-overflow">
                <p>Tools and languages that power the products he ships daily</p>
              </div>
              <div class="c-image c-model__image">
                <img src="/images/small-profile.png" alt="" width="90" height="90" />
              </div>
            </div>
            <div>
              <a href="#stacks" class="menu__item">
                <span class="menu__item-label">
                  <sup class="c-hoverlink__super">03</sup>
                  <span class="link-overflow">
                    <span class="ov-inner">
                      <RollText>MY STACKS</RollText>
                    </span>
                  </span>
                </span>
              </a>
            </div>
          </div>

          <a href="/profile" class="c-circular-link">
            <CircularLink>View Tobi's Profile</CircularLink>
          </a>
        </div>
      </div>
    </div>

    <!-- Mobile/tablet — intro + bio; navigation is the bottom-sheet MobileMenu (BaseLayout) -->
    <div class="mobile-landing">
      <div class="c-landing__header">
        <!-- Invisible slot: loader parks the animated TN logo here. -->
        <span class="c-landing__logo-target" data-logo-target aria-hidden="true"></span>
        <div class="c-landing__meta">
          <ThemeToggle />
          <LocalClock />
        </div>
      </div>

      <div class="m-wrap">
        <section class="m-hero">
          <h1 class="m-name" aria-label="Tobi Adesokan">
            <span class="m-name__line" aria-hidden="true"
              ><span>T<span class="font-serif">O</span>BI</span></span
            >
            <span class="m-name__line" aria-hidden="true"
              ><span>ADES<span class="font-serif">O</span>KAN</span></span
            >
          </h1>
          <div class="m-meta">
            <p>Snr Full Stack<br />Software Engineer</p>
            <p class="m-meta__end">Based in<br />Lagos, Nigeria</p>
          </div>
        </section>

        <section class="m-intro">
          <div class="m-intro__image">
            <img src="/images/linkedin-gray.png" alt="Tobi Adesokan" />
          </div>
          <p class="m-intro__bio">
            Tobi builds end-to-end web products — for web-based
            <span class="nowrap"><HandUnderline variant="a">fintech</HandUnderline>,</span>{{ ' ' }}
            <span class="nowrap"><HandUnderline variant="b">payments</HandUnderline>,</span
            >{{ ' ' }}
            <span class="nowrap"><HandUnderline variant="c">AI</HandUnderline>,</span> and
            <HandUnderline variant="d">SaaS platforms</HandUnderline>.
          </p>
        </section>

        <p class="m-statement">
          A Lagos based software engineer shaped by
          <span class="font-serif m-statement__accent">mathematics</span> — now deep in systems,
          products, and the craft of shipping software.
        </p>

        <dl class="m-facts">
          <div>
            <dt>Focus</dt>
            <dd>Fintech, Payments, AI &amp; SaaS</dd>
          </div>
          <div>
            <dt>Builds</dt>
            <dd>End-to-end web products</dd>
          </div>
          <div>
            <dt>Background</dt>
            <dd>Mathematics, UNILAG</dd>
          </div>
          <div>
            <dt>Lately</dt>
            <dd>AI-powered products</dd>
          </div>
        </dl>

        <section class="m-more">
          <p>
            The story so far — from theorems and proofs to APIs, interfaces, and life outside work.
          </p>
          <a href="/profile" class="c-circular-link">
            <CircularLink>View Tobi's Profile</CircularLink>
          </a>
        </section>

        <footer class="m-footer">
          <span>&copy; {{ year }} Tobi Adesokan</span>
          <span>Lagos, NG</span>
        </footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Hold the hero hidden until the entrance runs, so nothing flashes before it.
   Falls back to visible after 4s in case scripts never start. */
@media (prefers-reduced-motion: no-preference) {
  .c-landing:not(.is-entered) :is(.hero-content, .hero-links, .c-landing__meta, .m-hero, .m-intro) {
    visibility: hidden;
    animation: landing-fallback 0s linear 4s forwards;
  }
}

@keyframes landing-fallback {
  to {
    visibility: visible;
  }
}

.c-landing {
  overflow: hidden;
  background-color: var(--color-background);
  color: var(--color-foreground);
  min-height: 100svh;
}

.c-landing a {
  color: inherit;
  text-decoration: none;
}

/* —— Desktop —— */
.desktop-landing {
  display: none;
  padding: 4.75rem 52px 1.5rem;
  flex-direction: column;
  height: 100svh;
  max-height: 100svh;
  overflow: hidden;
}

@media (min-width: 1024px) {
  .desktop-landing {
    display: flex;
  }

  .mobile-landing {
    display: none;
  }

  /* Keep theme/clock on the same top row as the parked TN logo. */
  .desktop-landing .c-landing__header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 26;
    margin-bottom: 0;
    padding: 1.25rem 52px;
    box-sizing: border-box;
    pointer-events: none;
  }

  .desktop-landing .c-landing__meta {
    pointer-events: auto;
  }
}

.c-landing__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  /* @include paragraph + font-weight 500 */
  font-size: 13px;
  font-weight: 500;
  letter-spacing: normal;
  line-height: 1.3;
  text-transform: uppercase;
  margin-bottom: 70px;
  min-height: 2rem;
  font-family: var(--font-mono);
}

/* Layout-only stand-in for the loader logo — no visible mark of its own. */
.c-landing__logo-target {
  display: block;
  width: 2rem;
  height: 1.5rem;
  flex-shrink: 0;
  visibility: hidden;
  pointer-events: none;
}

.c-landing__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

@media (max-height: 740px) {
  .desktop-landing .c-landing__header {
    margin-bottom: 25px;
  }
}

.c-landing__desktop {
  width: 100%;
  height: 100%;
  padding: 16px 0;
  display: grid;
}

.c-landing__desktop > div {
  grid-area: 1 / 1;
  display: grid;
  grid-template-columns: repeat(12, calc(100% / 12));
  grid-template-rows: repeat(12, calc(100% / 12));
  grid-auto-flow: row dense;
}

@media (max-height: 700px) {
  .c-landing__desktop > div {
    grid-template-rows: repeat(12, calc(95% / 12));
  }
}

.hero-image {
  grid-column: 6 / 12;
  grid-row: span 11;
  overflow: hidden;
}

.hero-image .c-image {
  width: 100%;
  height: 100%;
  background-image: url('/images/w-1-blur.png');
  background-position: 50% 50%;
  background-size: cover;
}

.c-name__image {
  grid-column: 1 / 3;
  grid-row: 1 / 4;
  width: calc(100% - 40px);
}

.c-name__image .inner {
  width: 100%;
  padding-bottom: 100%;
  border-radius: 50%;
  overflow: hidden;
  background-image: url('/images/linkedin-gray.png');
  background-size: cover;
  background-position: 50% 20%;
  filter: grayscale(1);
}

.c-name__details {
  grid-column: 3 / 5;
}

.details-title {
  /* @include heading-3 */
  font-family: var(--font-sans);
  font-size: 32px;
  font-weight: 500;
  letter-spacing: -2px;
  line-height: 100%;
  margin: 0 0 12px;
}

@media (min-width: 1024px) {
  .details-title {
    font-size: 36px;
  }
}

.details-jd {
  /* @include paragraph with line-height: 1 override */
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 400;
  letter-spacing: normal;
  line-height: 1;
  text-transform: uppercase;
  margin: 0;
}

.hero-links {
  position: relative;
  z-index: 1;
}

.c-hoverlink {
  display: flex;
  align-items: center;
  /* @include heading-2 + variableFonts(25, 64) */
  font-family: var(--font-sans);
  letter-spacing: -5px;
  font-weight: 300;
  line-height: 100%;
  --min-size: 25;
  --max-size: 64;
  font-size: var(--responsive);
}

@media (min-width: 426px) {
  .c-hoverlink {
    /* heading-2 phone bump is overridden by variableFonts on desktop;
       keep base heading-2 for any non-fluid fallback */
    font-size: var(--responsive);
  }
}

@media (min-width: 1201px) {
  .c-hoverlink {
    --min-size: 35;
    --max-size: 68;
  }
}

@media (min-width: 1301px) {
  .c-hoverlink {
    --min-size: 36;
    --max-size: 74;
  }
}

.c-hoverlink p {
  /* @include paragraph */
  font-family: var(--font-sans);
  font-size: 15px;
  font-weight: 400;
  letter-spacing: normal;
  line-height: 1.1;
  max-width: 210px;
  width: 100%;
  margin: 0;
}

.c-hoverlink__super {
  /* Small index, top-left of the label */
  font-family: var(--font-sans);
  font-weight: 500;
  letter-spacing: -2px;
  line-height: 1;
  --min-size: 6;
  --max-size: 10;
  font-size: var(--responsive);
  display: block;
  flex-shrink: 0;
  position: static;
  vertical-align: unset;
  top: auto;
  left: auto;
  margin: 0;
}

.menu__item {
  position: relative;
  display: inline-block;
  white-space: nowrap;
}

.menu__item-label {
  mix-blend-mode: difference;
  white-space: nowrap;
  display: inline-flex;
  align-items: flex-start;
  /* ~one digit width of gap (relative to the large menu size) */
  column-gap: 0.28em;
}

.link-overflow {
  overflow: hidden;
  display: inline-flex;
  white-space: nowrap;
  align-items: flex-start;
}

.ov-inner {
  display: inline-block;
  white-space: nowrap;
  line-height: 100%;
}

/* Keep the rolled label on one line (MY STACKS, etc.) */
.menu__item-label :deep(.roll),
.menu__item-label :deep(.roll__chars) {
  white-space: nowrap;
  align-items: flex-start;
  line-height: 100%;
}

.hover-link-1 {
  grid-column: 3 / 14;
  grid-row: 3 / 4;
}

.hover-link-1 p {
  margin-right: 40px;
  margin-top: 10px;
}

.hover-link-2 {
  grid-column: 2 / 11;
  grid-row: 6 / 7;
}

.hover-link-2 p {
  margin-left: 40px;
}

.hover-link-3 {
  grid-column: 3 / 11;
  grid-row: 9 / 10;
}

.hover-link-3 .image-details {
  display: flex;
  align-items: center;
  margin-right: 40px;
}

.hover-link-3 .image-details p {
  max-width: 140px;
  margin-right: 35px;
}

.hover-link-3 .c-model__image {
  width: 90px;
  height: 90px;
  flex-shrink: 0;
  overflow: hidden;
}

.hover-link-3 .c-model__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.c-circular-link {
  grid-column: 10 / 13;
  grid-row-start: 5;
  position: relative;
  display: block;
  max-width: 220px;
  width: 100%;
  margin-left: auto;
}

.span-overflow {
  overflow: hidden;
}

.font-serif {
  /* korty-eo `.fraunces` — family switch only, no italic */
  font-family: var(--font-serif);
  font-style: normal;
  font-weight: 300;
}

/* —— Mobile / tablet —— */
.mobile-landing {
  /* Clear the sticky menu pill. */
  padding-bottom: 7rem;
}

.mobile-landing .c-landing__header {
  /* Same column as .m-wrap so the header lines up with the content on tablet. */
  max-width: 44rem;
  margin: 0 auto;
  padding: 20px 24px;
}

/* No logo on mobile: drop its spacer and spread toggle (left) / clock (right). */
.mobile-landing .c-landing__logo-target {
  display: none;
}

.mobile-landing .c-landing__meta {
  flex: 1;
  justify-content: space-between;
}

.m-wrap {
  max-width: 44rem;
  margin-inline: auto;
  padding: 0 24px;
}

.m-hero {
  padding-top: clamp(2.5rem, 10vw, 5rem);
}

/* Name set to fill the column — "ADESOKAN" is the widest line. */
.m-name {
  display: flex;
  flex-direction: column;
  margin: 0;
  font-size: min(calc((100vw - 48px) / 4.6), 8.75rem);
  font-weight: 300;
  letter-spacing: -0.065em;
  line-height: 0.86;
  text-transform: uppercase;
}

/* Each line is a mask; its inner span rises into it on entrance. */
.m-name__line {
  display: block;
  overflow: clip;
  padding-bottom: 0.04em;
}

.m-name__line > span {
  display: block;
}

.m-name > span:last-child {
  align-self: flex-end;
}

.m-meta {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 1.75rem;
  padding: 1rem 0;
  border-block: 1px solid color-mix(in srgb, var(--color-foreground) 18%, transparent);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.25;
  text-transform: uppercase;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.m-meta p {
  margin: 0;
}

.m-meta__end {
  text-align: right;
  color: var(--color-muted);
}

.m-intro {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(1.25rem, 5vw, 2.5rem);
  margin-top: 2.5rem;
}

.m-intro__image {
  aspect-ratio: 1;
  border-radius: 50%;
  overflow: hidden;
}

.m-intro__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  filter: grayscale(1);
  display: block;
}

.m-intro__bio {
  margin: 0;
  font-size: clamp(1.0625rem, 4.4vw, 1.375rem);
  line-height: 1.35;
  letter-spacing: -0.01em;
}

.m-statement {
  margin: 3.5rem 0 0;
  font-size: clamp(1.75rem, 8vw, 3rem);
  font-weight: 300;
  letter-spacing: -0.04em;
  line-height: 1.05;
}

.m-statement__accent {
  font-style: italic;
  color: var(--color-primary-deep);
}

.m-facts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.75rem 16px;
  margin: 3rem 0 0;
  padding-top: 1.5rem;
  border-top: 1px solid color-mix(in srgb, var(--color-foreground) 18%, transparent);
}

.m-facts dt {
  margin-bottom: 0.375rem;
  font-size: 0.6875rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}

.m-facts dd {
  margin: 0;
  font-size: clamp(1rem, 4vw, 1.25rem);
  line-height: 1.25;
}

.m-more {
  --circle: clamp(8.5rem, 36vw, 11rem);
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--circle);
  align-items: center;
  gap: 16px;
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid color-mix(in srgb, var(--color-foreground) 18%, transparent);
}

.m-more p {
  margin: 0;
  max-width: 16rem;
  font-size: 0.9375rem;
  line-height: 1.35;
  color: var(--color-muted);
}

/* Reset the desktop grid placement (grid-column 10/13) inherited from
   .c-circular-link, which would spawn implicit tracks in this grid. */
.mobile-landing .c-circular-link {
  grid-column: 2;
  grid-row: 1;
  width: 100%;
  margin: 0;
}

.nowrap {
  white-space: nowrap;
}

.m-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 3rem;
  font-size: 0.6875rem;
  font-weight: 500;
  text-transform: uppercase;
  color: var(--color-muted);
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
}
</style>
