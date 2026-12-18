<template>
  <a
    :href="href || '#'"
    :target="href ? '_blank' : undefined"
    :rel="href ? 'noopener noreferrer' : undefined"
    class="c-animated-arrow"
    @click="onClick"
  >
    <span class="c-link">
      <span class="c-link__inner">
        <span>
          <svg fill="none" viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <g :clip-path="`url(#${clipId})`">
              <path
                d="M18.002 12.34v12.172h-2v-12.17l-5.364 5.362-1.414-1.414 7.778-7.778 7.778 7.778-1.414 1.415-5.364-5.365z"
                fill="currentColor"
              />
            </g>
            <defs>
              <clipPath :id="clipId">
                <path fill="#fff" transform="rotate(-45 20.536 8.465)" d="M0 0h24v24H0z" />
              </clipPath>
            </defs>
          </svg>
        </span>
        <span class="c-link__animated" aria-hidden="true">
          <svg viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g :clip-path="`url(#${clipId2})`">
              <path
                d="M18.002 12.34v12.172h-2v-12.17l-5.364 5.362-1.414-1.414 7.778-7.778 7.778 7.778-1.414 1.415-5.364-5.365z"
                fill="currentColor"
              />
            </g>
            <defs>
              <clipPath :id="clipId2">
                <path fill="#fff" transform="rotate(-45 20.536 8.465)" d="M0 0h24v24H0z" />
              </clipPath>
            </defs>
          </svg>
        </span>
      </span>
    </span>
  </a>
</template>

<script setup lang="ts">
import { useId } from 'vue';

const props = defineProps<{
  href?: string;
}>();

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const clipId = `arrow-clip-${useId()}`;
const clipId2 = `arrow-clip2-${useId()}`;

function onClick(event: MouseEvent) {
  if (!props.href || props.href === '#') {
    event.preventDefault();
  }
  emit('click', event);
}
</script>

<style scoped>
svg {
  max-width: 25px;
  width: 100%;
}

.c-animated-arrow {
  border: 1px solid #abb1ba;
  --size: 72px;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--color-foreground);
  text-decoration: none;
  flex-shrink: 0;
}

@media (min-width: 769px) {
  .c-animated-arrow:hover .c-link__inner {
    transform: translateY(-100%);
  }
}

.c-link {
  display: inline-flex;
  align-items: center;
  position: relative;
  overflow-y: hidden;
  width: 100%;
  height: 100%;
}

.c-link__inner {
  display: flex;
  transform: translateY(0);
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  width: 100%;
  height: 100%;
}

.c-link__inner > span {
  width: 100%;
  height: 100%;
  justify-content: center;
  align-items: center;
  display: flex;
}

.c-link__animated {
  position: absolute;
  top: 100%;
}
</style>
