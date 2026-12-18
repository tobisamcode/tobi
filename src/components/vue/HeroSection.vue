<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';
import gsap from 'gsap';
import { ArrowDownRight, ExternalLink, Mail } from '@lucide/vue';
import RollText from '@/components/vue/RollText.vue';

const rootRef = useTemplateRef<HTMLElement>('root');

onMounted(() => {
  if (!rootRef.value) return;

  gsap.from(rootRef.value.querySelectorAll('[data-animate]'), {
    y: 24,
    opacity: 0,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
  });
});
</script>

<template>
  <section ref="root" class="flex min-h-screen flex-col justify-center gap-6 px-6">
    <p data-animate class="text-muted text-sm tracking-wide uppercase">Hello, I'm</p>
    <h1 data-animate class="text-5xl font-semibold sm:text-7xl">Tobi Adesokan</h1>
    <p data-animate class="text-muted max-w-prose text-lg">
      Building things for the web. This site is a work in progress.
    </p>
    <div data-animate class="flex items-center gap-4 pt-2">
      <a
        href="mailto:oluwatobiloba.adesokan@leatherback.co"
        class="text-foreground flex items-center gap-2 text-sm"
      >
        <Mail :size="18" />
        <RollText>Email</RollText>
      </a>
      <a
        href="https://github.com"
        target="_blank"
        rel="noreferrer"
        class="text-foreground flex items-center gap-2 text-sm"
      >
        <ExternalLink :size="18" />
        <RollText>GitHub</RollText>
      </a>
      <ArrowDownRight :size="18" class="text-muted" />
    </div>
  </section>
</template>
