<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Monitor, Moon, Sun } from '@lucide/vue';
import {
  applyThemePreference,
  readThemePreference,
  type ThemePreference,
} from '@/lib/theme';

const preference = ref<ThemePreference>('system');

const options: {
  value: ThemePreference;
  label: string;
  icon: typeof Sun;
}[] = [
  { value: 'light', label: 'Light mode', icon: Sun },
  { value: 'dark', label: 'Dark mode', icon: Moon },
  { value: 'system', label: 'System mode', icon: Monitor },
];

let media: MediaQueryList | null = null;

function onSystemChange() {
  if (preference.value === 'system') {
    applyThemePreference('system');
  }
}

function onStorage(event: StorageEvent) {
  if (event.key !== 'theme') return;
  preference.value = readThemePreference();
  applyThemePreference(preference.value);
}

function setPreference(next: ThemePreference) {
  preference.value = next;
  applyThemePreference(next);
}

onMounted(() => {
  preference.value = readThemePreference();
  applyThemePreference(preference.value);

  media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onSystemChange);
  window.addEventListener('storage', onStorage);
});

onBeforeUnmount(() => {
  media?.removeEventListener('change', onSystemChange);
  window.removeEventListener('storage', onStorage);
});
</script>

<template>
  <div
    class="theme-toggle"
    role="group"
    aria-label="Color theme"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="theme-toggle__btn"
      :aria-label="option.label"
      :aria-pressed="preference === option.value"
      :data-active="preference === option.value ? '' : undefined"
      @click="setPreference(option.value)"
    >
      <component :is="option.icon" :size="14" :stroke-width="2" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.theme-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid color-mix(in srgb, var(--color-foreground) 18%, transparent);
  border-radius: 999px;
}

.theme-toggle__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--color-muted);
  cursor: pointer;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.theme-toggle__btn:hover {
  color: var(--color-foreground);
}

.theme-toggle__btn[data-active] {
  color: var(--color-foreground);
  background: color-mix(in srgb, var(--color-foreground) 10%, transparent);
}

/* Larger tap targets/icons on mobile + tablet, where the toggle anchors the header. */
@media (max-width: 1023px) {
  .theme-toggle {
    gap: 4px;
    padding: 3px;
  }

  .theme-toggle__btn {
    width: 36px;
    height: 36px;
  }

  .theme-toggle__btn :deep(svg) {
    width: 18px;
    height: 18px;
  }
}
</style>
