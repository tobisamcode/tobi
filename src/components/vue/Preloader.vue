<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue';
import gsap from 'gsap';

const emit = defineEmits<{
  complete: [];
}>();

/** Site assets to warm before revealing the landing page. */
const TO_PRELOAD = [
  '/images/profile.png',
  '/images/hero-1.png',
  '/images/hero-2.png',
  '/images/w-1.png',
  '/images/w-1-blur.png',
  '/images/linkedin-gray.png',
  '/images/small-profile.png',
  '/images/shadow-1.png',
  '/images/shadow-2.png',
];

const preloaderRef = useTemplateRef<HTMLElement>('preloader');
const percentageLoaded = ref(0);

function min3Digits(num: number) {
  if (num < 10) return `00${num}`;
  if (num < 99) return `0${num}`;
  return `${num}`;
}

const numbersArr = computed(() =>
  TO_PRELOAD.map((_, index) =>
    min3Digits(Math.floor((100 / TO_PRELOAD.length) * (index + 1))),
  ),
);

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = src;
  });
}

function syncHeight() {
  if (preloaderRef.value) {
    preloaderRef.value.style.height = `${window.innerHeight}px`;
  }
}

async function runPreload() {
  const totalImages = TO_PRELOAD.length;
  let loadedCount = 0;

  await Promise.all(
    TO_PRELOAD.map(async (src) => {
      await preloadImage(src);
      loadedCount += 1;
      const percentage = Math.floor((100 / totalImages) * loadedCount);
      percentageLoaded.value = percentage;

      gsap.to('.c-preloader .p-inner', {
        yPercent: -Math.min(loadedCount * 100, (loadedCount - 2) * 100),
        duration: 4.5,
        ease: 'none',
        onComplete: () => {
          if (percentage !== 100) return;
          playOutro(loadedCount);
        },
      });
    }),
  );
}

function playOutro(loadedCount: number) {
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.to(preloaderRef.value, {
        opacity: 0,
        duration: 1,
        ease: 'power2.out',
        onComplete: () => emit('complete'),
      });
    },
  });

  tl.to('.c-preloader .fake-zero', {
    yPercent: -100,
    duration: 1,
  })
    .to(
      '.c-preloader .p-inner',
      {
        duration: 1,
        yPercent: -(loadedCount * 100),
      },
      '-=1',
    )
    .set('.c-preloader .preloader-images .con-2', { autoAlpha: 1 })
    .from('.c-preloader .preloader-images .con-2', {
      duration: 1.5,
      yPercent: 100,
      ease: 'expo.inOut',
    })
    .from('.c-preloader .preloader-images .image-2', {
      duration: 1.5,
      yPercent: -100,
      delay: -1.5,
      ease: 'expo.inOut',
    })
    .set('.c-preloader .preloader-images .con-1', { autoAlpha: 1 })
    .set('.c-preloader .percentages__container', { opacity: 0 })
    .to('.c-preloader .preloader-images .con-2', {
      duration: 1.5,
      yPercent: -100,
      ease: 'expo.inOut',
    })
    .to('.c-preloader .preloader-images .image-2', {
      duration: 1.5,
      yPercent: 100,
      delay: -1.5,
      ease: 'expo.inOut',
    })
    .to('.c-preloader .preloader-images .con-1', {
      duration: 1.5,
      yPercent: -100,
      ease: 'expo.inOut',
    })
    .to('.c-preloader .preloader-images .image-1', {
      duration: 1.5,
      yPercent: 100,
      delay: -1.5,
      ease: 'expo.inOut',
    })
    .to('.c-preloader .c-preloader__footer', {
      opacity: 0,
      delay: -1,
    });
}

onMounted(() => {
  syncHeight();
  window.addEventListener('resize', syncHeight);
  document.body.style.overflow = 'hidden';
  void runPreload();
});

onUnmounted(() => {
  window.removeEventListener('resize', syncHeight);
  document.body.style.overflow = '';
  gsap.killTweensOf('.c-preloader .p-inner');
});
</script>

<template>
  <div ref="preloader" class="c-preloader">
    <div class="c-preloader__inner">
      <div>
        <div class="percentages__container">
          <h1 class="fraunces heading-1">
            <span class="percentages">
              <div class="mark" aria-hidden="true">‘</div>
              <div class="fake-zero">0</div>
              <span class="p-inner">
                <span class="hide-first">000</span>
                <span
                  v-for="(percentage, index) in numbersArr"
                  :key="index"
                  class="subsequent"
                  :class="{ 'hide-first': index + 1 < numbersArr.length }"
                  :style="{ top: `${(index + 1) * 100}%` }"
                >
                  {{ percentage }}
                </span>
              </span>
            </span>
          </h1>
        </div>

        <div class="preloader-images">
          <div class="image-con con-1">
            <div class="image-1 image" />
          </div>
          <div class="image-con con-2">
            <div class="image-2 image" />
          </div>
        </div>
      </div>

      <h2 class="c-preloader__footer">
        TOBI
        <br />
        ADESOKAN
      </h2>
    </div>
  </div>
</template>

<style scoped>
.c-preloader {
  position: fixed;
  inset: 0 auto auto 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: #000;
  z-index: 40;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.c-preloader__inner {
  height: 100%;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding-left: 24px;
  padding-right: 24px;
}

@media (min-width: 769px) {
  .c-preloader__inner {
    padding-left: 48px;
    padding-right: 48px;
  }
}

.c-preloader__inner > div {
  display: grid;
  width: 100%;
  max-width: 340px;
  height: 380px;
}

@media (min-width: 426px) {
  .c-preloader__inner > div {
    max-width: 382px;
    height: 490px;
  }
}

.c-preloader__inner > div > div {
  grid-area: 1 / 1;
}

.percentages__container {
  display: flex;
  align-items: center;
  justify-content: center;
}

.preloader-images {
  position: relative;
  bottom: 0;
  display: grid;
  z-index: 2;
}

.con-1 {
  opacity: 0;
}

.con-2 {
  opacity: 0;
  z-index: 2;
}

.image-con {
  grid-area: 1 / 1;
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.image {
  width: 100%;
  height: 100%;
}

.image-1 {
  background-image: url('/images/profile.png');
  background-size: cover;
  background-position: 50% 50%;
  z-index: 1;
}

.image-2 {
  background-image: url('/images/hero-1.png');
  background-size: cover;
  background-position: 50% 0%;
}

.heading-1 {
  margin: 0;
  font-family: var(--font-serif);
  font-weight: 400;
  font-style: italic;
  color: #fff;
  letter-spacing: -0.05em;
  line-height: 1;
  font-size: 64px;
}

@media (min-width: 426px) {
  .heading-1 {
    font-size: 88px;
  }
}

.percentages {
  display: inline-flex;
  align-items: center;
  position: relative;
  overflow-y: hidden;
  overflow-x: visible;
  padding-left: 20px;
  margin-left: -20px;
}

.mark {
  position: absolute;
  left: 9px;
}

@media (min-width: 769px) {
  .mark {
    left: 5px;
  }
}

.fake-zero {
  position: absolute;
  z-index: 1;
}

.p-inner {
  display: flex;
  will-change: transform;
}

.subsequent {
  position: absolute;
}

.hide-first {
  letter-spacing: normal;
}

.hide-first::first-letter {
  opacity: 0;
}

.c-preloader__footer {
  margin: 0;
  color: #fff;
  position: absolute;
  left: 32px;
  bottom: 32px;
  font-size: 32px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.06em;
}

@media (min-width: 426px) {
  .c-preloader__footer {
    left: 64px;
    bottom: 105px;
    font-size: 36px;
  }
}
</style>
