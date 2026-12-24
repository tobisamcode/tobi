<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import contributions from '@/data/contributions.json';
import { vMagnetic } from '@/lib/magnetic';
import { HIDDEN, revealText } from '@/lib/textReveal';

gsap.registerPlugin(ScrollTrigger);

/* GitHub contribution calendar, year by year (like the profile overview on
   github.com). Data is a build-time snapshot — refresh with `pnpm contributions`
   (scripts/fetch-contributions.mjs). Cells fill in column by column when the
   section scrolls into view and whenever the year changes. */

type Day = [date: string, count: number, level: number];
interface YearData {
  total: number;
  weeks: Day[][];
}

const data = contributions as unknown as {
  user: string;
  generatedAt: string;
  years: Record<string, YearData>;
};
const years = Object.keys(data.years)
  .map(Number)
  .sort((a, b) => b - a);
const year = ref(years[0]!);
const current = computed(() => data.years[String(year.value)]!);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};

/* Weeks run Sunday → Saturday; the first and last weeks of a year are partial,
   so pad them with blanks to keep every column seven cells tall. */
const columns = computed(() =>
  current.value.weeks.map((week, i) => {
    const blanks = Array.from({ length: 7 - week.length }, () => null);
    return i === 0 ? [...blanks, ...week] : [...week, ...blanks];
  }),
);

/* Month label above the first column where a new month starts. */
const monthLabels = computed(() => {
  let last = -1;
  return columns.value.map((col) => {
    const first = col.find(Boolean);
    if (!first) return '';
    const month = Number(first[0].slice(5, 7)) - 1;
    if (month === last) return '';
    last = month;
    return MONTHS[month];
  });
});

const stats = computed(() => {
  const days = current.value.weeks.flat();
  let busiest: Day | null = null;
  let streak = 0;
  let best = 0;
  for (const day of days) {
    if (!busiest || day[1] > busiest[1]) busiest = day;
    streak = day[1] > 0 ? streak + 1 : 0;
    best = Math.max(best, streak);
  }
  return { busiest, streak: best };
});

const nf = new Intl.NumberFormat('en-GB');

/* —— Tooltip —— */
const tip = ref<{ text: string; x: number; y: number } | null>(null);
function onHover(event: MouseEvent) {
  const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-date]');
  if (!cell) {
    tip.value = null;
    return;
  }
  const count = Number(cell.dataset.count);
  const rect = cell.getBoundingClientRect();
  tip.value = {
    text: `${count === 0 ? 'No' : nf.format(count)} contribution${count === 1 ? '' : 's'} on ${fmtDate(cell.dataset.date!)}`,
    x: rect.left + rect.width / 2,
    y: rect.top,
  };
}

/* —— Motion —— */
const rootRef = useTemplateRef<HTMLElement>('root');
const gridRef = useTemplateRef<HTMLElement>('grid');
const scrollerRef = useTemplateRef<HTMLElement>('scroller');
let ctx: gsap.Context | null = null;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fillIn() {
  const grid = gridRef.value;
  if (!grid || reduceMotion()) return;
  gsap.fromTo(
    grid.querySelectorAll('.gh__cell'),
    { scale: 0.2, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.45,
      ease: 'back.out(2)',
      stagger: { amount: 0.9, grid: [7, columns.value.length], axis: 'x', from: 'start' },
      overwrite: true,
    },
  );
}

/* On narrow screens the grid scrolls sideways — show the latest weeks first. */
function scrollToEnd() {
  const scroller = scrollerRef.value;
  if (scroller) scroller.scrollLeft = scroller.scrollWidth;
}

/* Values that change per year rise into their clip — they can't be split
   into lines, because Vue has to keep updating their text. */
function swapIn() {
  const root = rootRef.value;
  if (!root || reduceMotion()) return;
  gsap.fromTo(
    root.querySelectorAll('.gh__swap'),
    { yPercent: HIDDEN },
    { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.08, overwrite: true },
  );
}

watch(year, async () => {
  tip.value = null;
  await nextTick();
  scrollToEnd();
  swapIn();
  fillIn();
});

onMounted(() => {
  scrollToEnd();
  const root = rootRef.value;
  if (!root || reduceMotion()) return;
  ctx = gsap.context(() => {
    revealText('.gh__label, .gh__stat dt');
    gsap.set('.gh__swap', { yPercent: HIDDEN });
    gsap.set('.gh__grid .gh__cell', { scale: 0.2, opacity: 0 });
    ScrollTrigger.create({
      trigger: gridRef.value,
      start: 'clamp(top 85%)',
      once: true,
      onEnter: () => {
        swapIn();
        fillIn();
      },
    });
  }, root);
});

onBeforeUnmount(() => ctx?.revert());
</script>

<template>
  <section ref="root" class="gh p-container" aria-labelledby="gh-title">
    <h2 id="gh-title" class="gh__label"><span>04</span> GitHub activity</h2>

    <div class="gh__body">
      <div class="gh__head">
        <p class="gh__total">
          <span :key="year" class="gh__swap"
            >{{ nf.format(current.total) }} contributions in {{ year }}</span
          >
        </p>
        <div class="gh__years" role="group" aria-label="Choose a year">
          <button
            v-for="y in years"
            :key="y"
            v-magnetic
            type="button"
            class="gh__year"
            :class="{ 'is-active': y === year }"
            :aria-pressed="y === year"
            @click="year = y"
          >
            {{ y }}
          </button>
        </div>
      </div>

      <div ref="scroller" class="gh__scroller" data-lenis-prevent>
        <div class="gh__calendar" :style="{ '--cols': columns.length }">
          <div class="gh__months" aria-hidden="true">
            <span v-for="(label, i) in monthLabels" :key="i">{{ label }}</span>
          </div>
          <div class="gh__days" aria-hidden="true">
            <span />
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
          </div>
          <div
            ref="grid"
            class="gh__grid"
            aria-hidden="true"
            @mouseover="onHover"
            @mouseleave="tip = null"
          >
            <template v-for="(col, ci) in columns" :key="ci">
              <span
                v-for="(day, di) in col"
                :key="`${ci}-${di}`"
                class="gh__cell"
                :class="day ? `l${day[2]}` : 'is-blank'"
                :data-date="day?.[0]"
                :data-count="day?.[1]"
              />
            </template>
          </div>
        </div>
      </div>
      <p class="sr-only">{{ nf.format(current.total) }} GitHub contributions in {{ year }}.</p>

      <div class="gh__foot">
        <dl class="gh__stats">
          <div class="gh__stat">
            <dt>Busiest day</dt>
            <dd>
              <span :key="year" class="gh__swap">{{
                stats.busiest
                  ? `${nf.format(stats.busiest[1])} · ${fmtDate(stats.busiest[0])}`
                  : '—'
              }}</span>
            </dd>
          </div>
          <div class="gh__stat">
            <dt>Longest streak</dt>
            <dd>
              <span :key="year" class="gh__swap"
                >{{ stats.streak }} day{{ stats.streak === 1 ? '' : 's' }}</span
              >
            </dd>
          </div>
        </dl>
        <div class="gh__legend" aria-hidden="true">
          <span>Less</span>
          <span v-for="l in 5" :key="l" class="gh__cell" :class="`l${l - 1}`" />
          <span>More</span>
        </div>
        <a
          class="gh__link"
          :href="`https://github.com/${data.user}`"
          target="_blank"
          rel="noreferrer"
        >
          github.com/{{ data.user }} <span aria-hidden="true">↗</span>
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>

    <div
      v-if="tip"
      class="gh__tip"
      role="presentation"
      :style="{ left: `${tip.x}px`, top: `${tip.y}px` }"
    >
      {{ tip.text }}
    </div>
  </section>
</template>

<style scoped>
.gh {
  --rule: color-mix(in srgb, var(--color-foreground) 16%, transparent);
  /* GitHub's greens, tuned per theme. */
  --l0: color-mix(in srgb, var(--color-foreground) 8%, transparent);
  --l1: #9be9a8;
  --l2: #40c463;
  --l3: #30a14e;
  --l4: #216e39;
  display: grid;
  gap: 1.5rem;
  margin-top: clamp(5rem, 11vw, 10rem);
}

html[data-theme='dark'] .gh {
  --l1: #0e4429;
  --l2: #006d32;
  --l3: #26a641;
  --l4: #39d353;
}

@media (min-width: 1024px) {
  .gh {
    grid-template-columns: 3fr 9fr;
    gap: var(--gutter);
  }
}

.gh__label {
  display: flex;
  gap: 0.75rem;
  align-self: start;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.gh__label span {
  color: var(--color-muted);
}

.gh__body {
  min-width: 0;
}

.gh__head {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 1.25rem 2rem;
  margin-bottom: 1.75rem;
}

.gh__total,
.gh__stat dd {
  overflow: clip;
}

.gh__swap {
  display: block;
}

.gh__total {
  margin: 0;
  padding-bottom: 0.08em;
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3.6vw, 3rem);
  font-weight: 500;
  letter-spacing: -0.04em;
  line-height: 1;
}

.gh__years {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.gh__year {
  height: 2.25rem;
  padding: 0 0.875rem;
  border: 1px solid var(--rule);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
}

.gh__year.is-active {
  border-color: var(--color-foreground);
  background: var(--color-foreground);
  color: var(--color-background);
}

.gh__year:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* —— Calendar —— */
.gh__scroller {
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--rule) transparent;
  padding-bottom: 0.5rem;
}

.gh__calendar {
  --gap: 3px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  grid-template-rows: auto auto;
  column-gap: 0.5rem;
  row-gap: 0.375rem;
  /* Below this the cells get too small — the scroller takes over. */
  min-width: calc(var(--cols) * 13px + 2.5rem);
}

.gh__months {
  grid-column: 2;
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: var(--gap);
}

.gh__months span,
.gh__days span,
.gh__legend > span:not(.gh__cell),
.gh__stat dt {
  font-family: var(--font-mono);
  font-size: 0.625rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-muted);
  white-space: nowrap;
}

.gh__days {
  display: grid;
  grid-template-rows: repeat(7, minmax(0, 1fr));
  gap: var(--gap);
}

.gh__days span {
  display: flex;
  align-items: center;
}

.gh__grid {
  display: grid;
  grid-auto-flow: column;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  grid-template-rows: repeat(7, auto);
  gap: var(--gap);
}

.gh__cell {
  display: block;
  aspect-ratio: 1;
  border-radius: 2px;
  background: var(--l0);
}

.gh__cell.is-blank {
  visibility: hidden;
}

.gh__cell.l1 {
  background: var(--l1);
}

.gh__cell.l2 {
  background: var(--l2);
}

.gh__cell.l3 {
  background: var(--l3);
}

.gh__cell.l4 {
  background: var(--l4);
}

.gh__grid .gh__cell:not(.is-blank):hover {
  outline: 1px solid var(--color-foreground);
  outline-offset: 1px;
}

/* —— Foot —— */
.gh__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 1.25rem 2rem;
  margin-top: 1.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--rule);
}

.gh__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2.5rem;
  margin: 0;
}

.gh__stat dd {
  margin: 0.375rem 0 0;
  font-size: 1rem;
}

.gh__legend {
  display: flex;
  align-items: center;
  gap: 4px;
}

.gh__legend .gh__cell {
  width: 12px;
}

.gh__legend > span:first-child {
  margin-right: 4px;
}

.gh__legend > span:last-child {
  margin-left: 4px;
}

.gh__link {
  color: inherit;
  text-decoration: none;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding-bottom: 0.125rem;
  border-bottom: 1px solid var(--rule);
}

.gh__link:hover {
  border-bottom-color: currentColor;
}

/* —— Tooltip —— */
.gh__tip {
  position: fixed;
  z-index: 40;
  padding: 0.375rem 0.625rem;
  border-radius: 6px;
  background: var(--color-foreground);
  color: var(--color-background);
  font-size: 0.75rem;
  white-space: nowrap;
  pointer-events: none;
  translate: -50% calc(-100% - 8px);
}
</style>
