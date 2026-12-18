<script setup lang="ts">
import { ref } from 'vue';
import gsap from 'gsap';
import LandingHome from '@/components/vue/LandingHome.vue';
import Preloader from '@/components/vue/Preloader.vue';

const ready = ref(false);

function onPreloaderComplete() {
  ready.value = true;
  document.body.style.overflow = '';

  requestAnimationFrame(() => {
    const home = document.querySelector('.c-landing');
    if (!home) return;
    gsap.fromTo(
      home,
      { opacity: 0 },
      { opacity: 1, duration: 1.2, ease: 'power2.out' },
    );
  });
}
</script>

<template>
  <Preloader v-if="!ready" @complete="onPreloaderComplete" />
  <LandingHome v-if="ready" />
</template>
