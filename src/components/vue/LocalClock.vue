<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    city?: string;
    timeZone?: string;
  }>(),
  {
    city: 'Lagos',
    timeZone: 'Africa/Lagos',
  },
);

const label = ref('');
const iso = ref('');
let intervalId = 0;

function formatNow(date: Date) {
  const weekday = new Intl.DateTimeFormat('en-GB', {
    timeZone: props.timeZone,
    weekday: 'short',
  }).format(date);

  const dayMonth = new Intl.DateTimeFormat('en-GB', {
    timeZone: props.timeZone,
    day: '2-digit',
    month: 'short',
  }).format(date);

  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: props.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);

  return `${weekday} · ${dayMonth} · ${time} · ${props.city}`.toUpperCase();
}

function tick() {
  const now = new Date();
  label.value = formatNow(now);
  iso.value = now.toISOString();
}

onMounted(() => {
  tick();
  intervalId = window.setInterval(tick, 1000);
});

onBeforeUnmount(() => {
  window.clearInterval(intervalId);
});
</script>

<template>
  <time class="local-clock" :datetime="iso" :title="`${city} · ${timeZone}`">
    {{ label }}
  </time>
</template>

<style scoped>
.local-clock {
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--color-muted);
  letter-spacing: 0.02em;
}

@media (max-width: 1023px) {
  .local-clock {
    font-size: 12px;
  }
}
</style>
