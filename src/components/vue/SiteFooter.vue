<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { email, resume, socials } from '@/lib/contact';
import { getLenis } from '@/lib/lenis';
import LocalClock from '@/components/vue/LocalClock.vue';
import RollText from '@/components/vue/RollText.vue';
import { HIDDEN, revealBlock, revealText } from '@/lib/textReveal';
import { vMagnetic } from '@/lib/magnetic';
import { ArrowUpRight, Check, Copy } from '@lucide/vue';

gsap.registerPlugin(ScrollTrigger);

/* Contact footer for the inner pages (Profile, Experience, Works), laid out
   after dhruvnairportfolio.netlify.app's "Say hello" block: an accent panel
   with rounded top corners, a mono section head, a heavy headline, the email
   between hairlines with a copy button, socials as a row of cells (arrow
   pinned right), and a mono foot. Rises in as it scrolls into view. */

const rootRef = useTemplateRef<HTMLElement>('root');
const year = new Date().getFullYear();
const links = resume ? [...socials, { label: 'Resume', href: resume }] : socials;

const copied = ref(false);
let copiedTimer: number | null = null;
let ctx: gsap.Context | null = null;

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    // Clipboard API blocked (e.g. insecure context) — fall back to a selection copy.
    const field = document.createElement('textarea');
    field.value = email;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    document.execCommand('copy');
    field.remove();
  }
  copied.value = true;
  if (copiedTimer !== null) window.clearTimeout(copiedTimer);
  copiedTimer = window.setTimeout(() => (copied.value = false), 2200);
}

function backToTop() {
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(0, { duration: 1.6 });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}

onMounted(() => {
  const root = rootRef.value;
  if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ctx = gsap.context(() => {
    const inView = { trigger: root, start: 'clamp(top 80%)', once: true };
    // Headline: its two lines are already masks — same motion as revealText.
    gsap.from('[data-foot-line] > span', {
      yPercent: HIDDEN,
      duration: 1,
      ease: 'power4.out',
      stagger: 0.1,
      scrollTrigger: inView,
    });
    revealText('.sf__head > span, .sf__address, .sf__foot > span, .sf__top', {});
    revealBlock('.sf__socials a > .roll', {});
    // The clock re-renders every second, so it fades rather than splits.
    gsap.from('.sf__head .local-clock, .sf__copy, .sf__arrow', {
      y: 16,
      opacity: 0,
      duration: 1,
      ease: 'expo.out',
      stagger: 0.06,
      delay: 0.2,
      scrollTrigger: inView,
    });
  }, root);
});

onBeforeUnmount(() => {
  if (copiedTimer !== null) window.clearTimeout(copiedTimer);
  ctx?.revert();
});
</script>

<template>
  <footer ref="root" class="sf" aria-labelledby="sf-title">
    <div class="sf__inner">
      <div class="sf__head">
        <span>(Contact) — Say hello</span>
        <LocalClock />
      </div>

      <h2 id="sf-title" class="sf__title">
        <span class="sf__line" data-foot-line><span>Have a product</span></span>
        <span class="sf__line" data-foot-line
          ><span>to build? Let’s <span class="serif">talk.</span></span></span
        >
      </h2>

      <div class="sf__mail">
        <a :href="`mailto:${email}`" class="sf__address">{{ email }}</a>
        <button
          v-magnetic
          type="button"
          class="sf__copy"
          :class="{ 'is-copied': copied }"
          :aria-label="copied ? 'Email copied' : `Copy email address ${email}`"
          @click="copyEmail"
        >
          <Check v-if="copied" :size="16" :stroke-width="1.75" aria-hidden="true" />
          <Copy v-else :size="16" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ copied ? 'Copied' : 'Copy email' }}</span>
        </button>
        <span class="sr-only" aria-live="polite">{{ copied ? 'Email address copied' : '' }}</span>
      </div>

      <ul class="sf__socials">
        <li v-for="link in links" :key="link.href">
          <a :href="link.href" target="_blank" rel="noreferrer">
            <RollText>{{ link.label }}</RollText>
            <ArrowUpRight class="sf__arrow" :size="22" :stroke-width="1.5" aria-hidden="true" />
            <span class="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      </ul>

      <div class="sf__foot">
        <span>&copy; {{ year }} Tobi Adesokan</span>
        <span>Lagos, Nigeria</span>
        <button type="button" class="sf__top" @click="backToTop">Back to top ↑</button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* The panel keeps its own palette in both themes: ink on the accent. */
.sf {
  --ink: #121821;
  --ink-line: rgb(18 24 33 / 0.22);
  --gutter: 24px;
  margin-top: clamp(6rem, 12vw, 11rem);
  border-radius: clamp(16px, 2vw, 28px) clamp(16px, 2vw, 28px) 0 0;
  background: var(--color-primary);
  color: var(--ink);
  overflow: hidden;
}

@media (min-width: 1024px) {
  .sf {
    --gutter: 48px;
  }
}

.sf a {
  color: inherit;
  text-decoration: none;
}

.sf__inner {
  max-width: 1440px;
  margin-inline: auto;
  padding: clamp(5rem, 10vw, 10rem) var(--gutter) 1.5rem;
}

/* Mobile: clear the sticky menu pill inside the panel, not below it. */
@media (max-width: 1023px) {
  .sf__inner {
    padding-bottom: calc(6rem + env(safe-area-inset-bottom));
  }
}

.serif {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 300;
}

.sf__head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--ink-line);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.sf__head :deep(.local-clock) {
  font-size: inherit;
  color: inherit;
}

.sf__title {
  display: flex;
  flex-direction: column;
  margin: clamp(2.5rem, 5vw, 4rem) 0 clamp(2.5rem, 5vw, 5rem);
  font-family: var(--font-display);
  font-size: clamp(3.5rem, 11vw, 12.5rem);
  font-weight: 700;
  font-variation-settings: 'opsz' 96;
  letter-spacing: -0.05em;
  line-height: 0.88;
}

/* Each line is a mask its text rises into. */
.sf__line {
  display: block;
  overflow: clip;
  padding-bottom: 0.08em;
}

.sf__line > span {
  display: block;
}

/* —— Email row —— */
.sf__mail {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.875rem 1.25rem;
  padding: clamp(1.125rem, 2.4vw, 1.875rem) 0;
  border-block: 1px solid var(--ink-line);
}

/* Underline draws in on hover. */
.sf__address {
  font-family: var(--font-display);
  font-size: clamp(1.625rem, 4.6vw, 4.75rem);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1;
  overflow-wrap: anywhere;
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat;
  transition: background-size 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.sf__address:hover,
.sf__address:focus-visible {
  background-size: 100% 2px;
}

.sf__copy {
  --fill: var(--ink);
  --to: var(--color-primary);
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 2.75rem;
  padding: 0 1rem;
  border: 1px solid var(--ink);
  border-radius: 999px;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

/* Stay filled while showing "Copied". */
.sf__copy.is-copied {
  color: var(--color-primary);
}

.sf__copy.is-copied :deep(.mbtn__fill) {
  transform: scale(1);
}

.sf__copy:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 3px;
}

/* —— Socials: a row of cells, label left, arrow pinned right —— */
.sf__socials {
  display: grid;
  grid-template-columns: 1fr;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 768px) {
  .sf__socials {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: clamp(1rem, 3vw, 2.5rem);
  }
}

.sf__socials a {
  overflow: clip;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.375rem 0;
  border-bottom: 1px solid var(--ink-line);
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 2vw, 1.75rem);
  font-weight: 500;
  letter-spacing: -0.03em;
  transition: border-color 0.4s ease;
}

.sf__socials a:hover,
.sf__socials a:focus-visible {
  border-bottom-color: var(--ink);
}

.sf__arrow {
  flex: none;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.sf__socials a:hover .sf__arrow,
.sf__socials a:focus-visible .sf__arrow {
  transform: translate(4px, -4px);
}

/* —— Foot —— */
.sf__foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: clamp(5rem, 12vw, 10rem);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.sf__top {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
}

.sf__top:hover {
  text-decoration: underline;
}

.sf__top:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}

@media (prefers-reduced-motion: reduce) {
  .sf__address,
  .sf__arrow {
    transition: none;
  }
}
</style>
