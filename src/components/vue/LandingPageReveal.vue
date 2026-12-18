<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';
import { createSplit } from '@/lib/create-split';

gsap.registerPlugin(CustomEase, SplitText);

const BRAND_NAME = 'Tobi Adesokan';
const PRELOADER_COPY =
  'A fullstack software engineer focused on building scalable products through clean architecture and thoughtful craft.';

function min3Digits(num: number) {
  if (num < 10) return `00${num}`;
  if (num < 100) return `0${num}`;
  return `${num}`;
}

function buildPercentageSteps(count: number) {
  const steps: string[] = [];
  for (let i = 1; i <= count; i++) {
    steps.push(min3Digits(Math.min(100, Math.round((100 / count) * i))));
  }
  if (steps[steps.length - 1] !== '100') steps.push('100');
  return steps;
}

async function preloadRevealFonts() {
  if (!document.fonts?.load) return;
  await Promise.all([
    document.fonts.load('600 7.5rem "Agdasima"'),
    document.fonts.load('550 0.8rem "Manrope"'),
  ]);
}

const phase = ref<'percentage' | 'reveal'>('percentage');
const showPercentageCover = ref(true);
/* Set when the intro is skipped (see BaseLayout's head script): the parked
   TN logo is rendered statically instead of being animated into place. */
const showStaticLogo = ref(false);
const numbersArr = buildPercentageSteps(20);

const percentageRoot = useTemplateRef<HTMLElement>('percentageRoot');
const pInner = useTemplateRef<HTMLElement>('pInner');
const fakeZero = useTemplateRef<HTMLElement>('fakeZero');
const percentagesContainer = useTemplateRef<HTMLElement>('percentagesContainer');
const percentageFooter = useTemplateRef<HTMLElement>('percentageFooter');

const preloaderRef = useTemplateRef<HTMLElement>('preloader');
const progressBarRef = useTemplateRef<HTMLElement>('progressBar');
const preloaderCopyRef = useTemplateRef<HTMLElement>('preloaderCopy');
const preloaderHeaderRef = useTemplateRef<HTMLElement>('preloaderHeader');
const preloaderHeaderLinkRef = useTemplateRef<HTMLElement>('preloaderHeaderLink');

let masterTl: gsap.core.Timeline | null = null;
const splits: ReturnType<typeof createSplit>[] = [];

async function runPercentagePhase() {
  const assetsReady = preloadRevealFonts().catch(() => undefined);

  const inner = pInner.value;
  const zero = fakeZero.value;
  const container = percentagesContainer.value;
  const footer = percentageFooter.value;
  if (!inner || !zero || !container || !footer) return;

  await new Promise<void>((resolve) => {
    const steps = numbersArr.length;
    // Lag by 2 steps like korty-eo until the final snap to 100
    const scrollTo = Math.max(0, steps - 2);

    gsap.to(inner, {
      yPercent: -scrollTo * 100,
      duration: 3.6,
      ease: 'none',
      onComplete: resolve,
    });
  });

  await assetsReady;

  await new Promise<void>((resolve) => {
    const tl = gsap.timeline({ onComplete: resolve });
    tl.to(zero, { yPercent: -100, duration: 0.85, ease: 'power2.inOut' }).to(
      inner,
      { yPercent: -(numbersArr.length * 100), duration: 0.85, ease: 'power2.inOut' },
      '-=0.85',
    );
    tl.to([container, footer], { opacity: 0, duration: 0.45, ease: 'power2.out' }, '-=0.2');
  });
}

async function runRevealPhase() {
  phase.value = 'reveal';
  await nextTick();
  // Ensure Agdasima/Manrope are loaded before SplitText measures / we show text
  await preloadRevealFonts().catch(() => undefined);
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  CustomEase.create('hop', '0.9, 0, 0.1, 1');

  const progressBar = progressBarRef.value!;
  const preloader = preloaderRef.value!;
  const preloaderHeader = preloaderHeaderRef.value!;
  const preloaderHeaderLink = preloaderHeaderLinkRef.value!;
  const preloaderCopyEl = preloaderCopyRef.value!;

  // Keep brand/copy invisible until split + initial offsets are applied
  // (prevents a flash of the full name in fallback fonts).
  gsap.set([preloaderHeader, preloaderCopyEl.parentElement], { autoAlpha: 0 });

  const splitPreloaderHeader = createSplit(preloaderHeaderLink, 'chars', 'char');
  const splitPreloaderCopy = createSplit(preloaderCopyEl, 'lines', 'line');
  splits.push(splitPreloaderHeader, splitPreloaderCopy);

  const chars = splitPreloaderHeader.chars ?? [];
  const lines = splitPreloaderCopy.lines ?? [];
  const initialChar = chars[0];
  const lastChar = chars[chars.length - 1];

  chars.forEach((char, index) => {
    gsap.set(char, { yPercent: index % 2 === 0 ? -100 : 100 });
  });
  gsap.set(lines, { yPercent: 100 });

  // Now safe to show — chars are off-screen in their masks
  gsap.set([preloaderHeader, preloaderCopyEl.parentElement], { autoAlpha: 1 });

  const tl = gsap.timeline({ delay: 0.15 });
  masterTl = tl;

  tl.to(progressBar, {
    scaleX: 1,
    duration: 4,
    ease: 'power3.inOut',
  })
    .set(progressBar, { transformOrigin: 'right' })
    .to(progressBar, {
      scaleX: 0,
      duration: 1,
      ease: 'power3.in',
    });

  tl.to(
    lines,
    {
      yPercent: 0,
      duration: 2,
      ease: 'hop',
      stagger: 0.1,
    },
    '-=5.5',
  );

  tl.to(
    chars,
    {
      yPercent: 0,
      duration: 1,
      ease: 'hop',
      stagger: 0.025,
    },
    '-=5',
  );

  tl.to(
    lines,
    {
      y: '-125%',
      duration: 2,
      ease: 'hop',
      stagger: 0.1,
    },
    '-=2',
  );

  if (initialChar && lastChar) {
    tl.to(
      chars,
      {
        yPercent: (index: number) => {
          if (index === 0 || index === chars.length - 1) return 0;
          return index % 2 === 0 ? 100 : -100;
        },
        duration: 1,
        ease: 'hop',
        stagger: 0.025,
        delay: 0.5,
        onStart: () => {
          const initialCharMask = initialChar.parentElement;
          const lastCharMask = lastChar.parentElement;

          if (initialCharMask?.classList.contains('char-mask')) {
            initialCharMask.style.overflow = 'visible';
          }
          if (lastCharMask?.classList.contains('char-mask')) {
            lastCharMask.style.overflow = 'visible';
          }

          const viewportWidth = window.innerWidth;
          const centerX = viewportWidth / 2;
          const initialCharRect = initialChar.getBoundingClientRect();
          const lastCharRect = lastChar.getBoundingClientRect();

          gsap.to([initialChar, lastChar], {
            duration: 1,
            ease: 'hop',
            delay: 0.5,
            x: (i: number) => {
              if (i === 0) {
                return centerX - initialCharRect.left - initialCharRect.width;
              }
              return centerX - lastCharRect.left;
            },
            onComplete: () => {
              // No header logo on mobile/tablet (same 1024px split as LandingHome):
              // fade the TN mark out instead of parking it.
              if (window.matchMedia('(max-width: 1023px)').matches) {
                gsap.to(preloaderHeader, {
                  autoAlpha: 0,
                  duration: 0.6,
                  delay: 0.4,
                  ease: 'power2.out',
                  onComplete: () => preloaderHeader.classList.add('is-parked'),
                });
                return;
              }

              gsap.set(preloaderHeader, { mixBlendMode: 'difference' });

              const logoTarget = () =>
                [...document.querySelectorAll<HTMLElement>('[data-logo-target]')].find((el) => {
                  const rect = el.getBoundingClientRect();
                  return rect.width > 0 && rect.height > 0;
                }) ?? null;

              const visibleLogoBox = () => {
                const tRect = initialChar.getBoundingClientRect();
                const nRect = lastChar.getBoundingClientRect();
                const top = Math.min(tRect.top, nRect.top);
                const bottom = Math.max(tRect.bottom, nRect.bottom);
                return {
                  left: Math.min(tRect.left, nRect.left),
                  midY: (top + bottom) / 2,
                };
              };

              // 1) Settle at center-top (scaled), then 2) shift to the left logo slot
              gsap
                .timeline({ onComplete: () => preloaderHeader.classList.add('is-parked') })
                .to(preloaderHeader, {
                  y: '1.25rem',
                  scale: 0.18,
                  duration: 1.75,
                  ease: 'hop',
                })
                .to(preloaderHeader, {
                  duration: 1.15,
                  ease: 'hop',
                  // Relative pixel deltas from live bounding boxes — avoids rem/scale unit mismatches.
                  x: () => {
                    const target = logoTarget();
                    const logo = visibleLogoBox();
                    if (!target) {
                      const targetLeft = window.innerWidth < 1000 ? 24 : 52;
                      return `+=${targetLeft - logo.left}`;
                    }
                    return `+=${target.getBoundingClientRect().left - logo.left}`;
                  },
                  y: () => {
                    const target = logoTarget();
                    const logo = visibleLogoBox();
                    if (!target) return '+=0';
                    const targetRect = target.getBoundingClientRect();
                    const targetMid = targetRect.top + targetRect.height / 2;
                    return `+=${targetMid - logo.midY}`;
                  },
                });
            },
          });
        },
      },
      '-=2.5',
    );
  }

  tl.to(
    preloader,
    {
      clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
      duration: 1.75,
      ease: 'hop',
    },
    '-=0.5',
  );
  // The page is being uncovered — let it start its own entrance (LandingHome).
  tl.call(
    () => {
      document.documentElement.dataset.intro = 'done';
      window.dispatchEvent(new Event('intro:done'));
    },
    undefined,
    '<',
  );
}

onMounted(async () => {
  // Plays only on the first homepage visit of a session; persisted across
  // ClientRouter navigations, so it never replays on page switches.
  if (document.documentElement.dataset.intro === 'skip') {
    showPercentageCover.value = false;
    showStaticLogo.value = true;
    return;
  }

  document.body.style.overflow = 'hidden';
  if (percentageRoot.value) {
    percentageRoot.value.style.height = `${window.innerHeight}px`;
  }

  await runPercentagePhase();
  // Arm the reveal while the percentage layer still covers the page,
  // so the brand name never flashes in fallback fonts between phases.
  await runRevealPhase();
  if (percentageRoot.value) {
    percentageRoot.value.style.pointerEvents = 'none';
    gsap.set(percentageRoot.value, { autoAlpha: 0 });
  }
  showPercentageCover.value = false;
  document.body.style.overflow = '';
});

onUnmounted(() => {
  masterTl?.kill();
  splits.forEach((s) => s.revert());
  document.body.style.overflow = '';
});
</script>

<template>
  <div>
  <!-- Phase 1: Korty-eo percentage loader -->
  <div
    v-show="showPercentageCover"
    ref="percentageRoot"
    class="c-percentage fixed inset-0 z-30 flex items-center justify-center overflow-hidden bg-[#161617]"
  >
    <div class="relative flex h-full w-full items-center justify-center px-8 sm:px-16">
      <div class="relative grid h-[380px] w-full max-w-[340px] sm:h-[490px] sm:max-w-[382px]">
        <div ref="percentagesContainer" class="col-start-1 row-start-1 flex items-center justify-center">
          <h1 class="font-serif text-[64px] leading-none font-light tracking-[-0.08em] text-white italic sm:text-[88px]">
            <span class="percentages relative inline-flex items-center overflow-x-visible overflow-y-hidden py-1 pl-5 -ml-5">
              <span class="mark absolute left-2 top-0 sm:left-1" aria-hidden="true">‘</span>
              <span ref="fakeZero" class="fake-zero absolute z-[1]">0</span>
              <span ref="pInner" class="p-inner relative inline-flex will-change-transform">
                <span class="hide-first">000</span>
                <span
                  v-for="(percentage, index) in numbersArr"
                  :key="index"
                  class="subsequent absolute left-0"
                  :class="{ 'hide-first': index + 1 < numbersArr.length }"
                  :style="{ top: `${(index + 1) * 100}%` }"
                >
                  {{ percentage }}
                </span>
              </span>
            </span>
          </h1>
        </div>
      </div>

      <h2
        ref="percentageFooter"
        class="absolute bottom-8 left-8 text-[32px] leading-none font-medium tracking-[-0.06em] text-white sm:bottom-[105px] sm:left-16 sm:text-[36px]"
      >
        TOBI
        <br />
        ADESOKAN
      </h2>
    </div>
  </div>

  <!-- Phase 2: David Alaba landing-page reveal -->
  <template v-if="phase === 'reveal'">
    <div ref="preloader" class="davidalaba-preloader">
      <div ref="progressBar" class="davidalaba-progress-bar" />

      <div class="davidalaba-preloader-copy">
        <p ref="preloaderCopy">{{ PRELOADER_COPY }}</p>
      </div>
    </div>

    <div ref="preloaderHeader" class="davidalaba-preloader-header">
      <a ref="preloaderHeaderLink" href="#">{{ BRAND_NAME }}</a>
    </div>
  </template>

  <a v-if="showStaticLogo" href="/" class="static-logo" aria-label="Tobi Adesokan — home">TN</a>
  </div>
</template>

<style>
.hide-first::first-letter {
  opacity: 0;
}

.davidalaba-preloader {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100svh;
  background-color: #161617; /* matches dark --color-background */
  clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%);
  will-change: clip-path;
  overflow: hidden;
  z-index: 20;
}

.davidalaba-progress-bar {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 7px;
  background-color: #fff;
  transform: scaleX(0);
  transform-origin: left;
  will-change: transform;
}

.davidalaba-preloader-copy {
  position: absolute;
  bottom: 5rem;
  left: 50%;
  transform: translateX(-50%);
  width: min(30%, 28rem);
  color: #fff;
  /* Hidden until SplitText + initial y offsets are applied */
  visibility: hidden;
  opacity: 0;
}

.davidalaba-preloader-copy p {
  text-transform: uppercase;
  text-align: center;
  font-size: 0.8rem;
  font-weight: 550;
  font-family: 'Manrope', sans-serif;
  line-height: 1.4;
}

/* Skip path: hide the SSR'd cover before hydration so it never flashes. */
html[data-intro='skip'] .c-percentage {
  display: none;
}

/* Static stand-in for the parked TN mark (same face, size, and blend). */
.static-logo {
  position: fixed;
  /* Matches where the animated mark parks (centre of the header row). */
  top: calc(1.25rem + 7px);
  left: 52px;
  z-index: 25;
  color: #fff;
  font-family: 'Agdasima', sans-serif;
  font-size: 1.35rem;
  font-weight: 600;
  line-height: 0.9;
  text-decoration: none;
  mix-blend-mode: difference;
}

@media (max-width: 1023px) {
  .static-logo {
    display: none;
  }
}

.davidalaba-preloader-header {
  position: fixed;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  transform: translateY(60svh);
  transform-origin: top;
  will-change: transform;
  z-index: 25;
  pointer-events: none;
  /* Hidden until SplitText + initial y offsets are applied —
     prevents a flash of the full name in fallback fonts after 100%. */
  visibility: hidden;
  opacity: 0;
}

.davidalaba-preloader-header a {
  text-decoration: none;
  text-transform: uppercase;
  color: #fff;
  font-family: 'Agdasima', sans-serif;
  font-size: 7.5rem;
  font-weight: 600;
  line-height: 0.9;
  display: block;
  pointer-events: auto;
}

.davidalaba-preloader-header a .char,
.davidalaba-preloader-copy p .line {
  position: relative;
  display: inline-block;
  transform: translateY(0);
  will-change: transform;
}

/* Parked logo is desktop-only — also covers resizing down after it settled. */
@media (max-width: 1023px) {
  .davidalaba-preloader-header.is-parked {
    display: none;
  }
}

@media (max-width: 1000px) {
  .davidalaba-preloader-copy {
    width: 80%;
  }

  .davidalaba-preloader-header {
    transform: translateY(50svh);
  }

  .davidalaba-preloader-header a {
    font-size: 4rem;
  }
}
</style>
