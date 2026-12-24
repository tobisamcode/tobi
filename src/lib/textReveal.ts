import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

/* Line-by-line text reveal, after CodeGrid's GSAP "text reveal" demo
   (gsap-demos-seven.vercel.app/text-reveal-animation): each block is split
   into lines, every line sits in its own mask, and the lines slide up into
   place with a stagger as the block scrolls into view.

   Call inside a gsap.context / gsap.matchMedia so a page's revert() also
   restores the original markup. `autoSplit` re-splits (and rebuilds the
   tween) after webfonts load or the width changes, so line breaks stay
   right. Skipped entirely for reduced motion. */

/* Hidden lines start this far down. More than 100% because each mask has a
   little bottom padding for descenders (global.css .reveal-line-mask) — at
   100% the tops of the letters would peek through it. */
export const HIDDEN = 120;

export interface RevealOptions {
  /** Seconds before the first line moves. */
  delay?: number;
  /** Seconds between lines. */
  stagger?: number;
  /** Play when scrolled into view (default) or straight away. */
  scroll?: boolean;
  /** ScrollTrigger start. Default is clamped so text near the very bottom
      of a short page still plays. */
  start?: string;
  /** For text inside a horizontally scrolled track. */
  containerAnimation?: gsap.core.Animation;
}

type Targets = string | Element | Element[] | NodeListOf<Element>;

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Text that already animates its own way (rolling links, the rotating word,
   the name ticker) is left alone. */
function skip(el: Element) {
  return Boolean(el.closest('[data-no-reveal], .roll, .sr-only') || el.querySelector('.roll'));
}

export function revealText(targets: Targets, options: RevealOptions = {}, scope?: Element) {
  if (reduceMotion()) return [];
  const { delay = 0, stagger = 0.1, scroll = true, start, containerAnimation } = options;
  const elements = gsap.utils
    .toArray<Element>(targets, scope)
    .filter((el) => !skip(el) && el.textContent?.trim());

  return elements.map((el) =>
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'reveal-line',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: HIDDEN,
          duration: 1,
          stagger,
          ease: 'power4.out',
          delay,
          scrollTrigger: scroll
            ? {
                trigger: el,
                start: start ?? (containerAnimation ? 'left 92%' : 'clamp(top 88%)'),
                once: true,
                containerAnimation,
              }
            : undefined,
        });
      },
    }),
  );
}

/* Same motion for one block that can't be split (e.g. a rolling-link title):
   the element rises inside its parent, which should clip (overflow: clip). */
export function revealBlock(targets: Targets, options: RevealOptions = {}, scope?: Element) {
  if (reduceMotion()) return;
  const { delay = 0, stagger = 0.1, scroll = true, start, containerAnimation } = options;
  gsap.utils.toArray<Element>(targets, scope).forEach((el) => {
    gsap.from(el, {
      yPercent: HIDDEN,
      duration: 1,
      ease: 'power4.out',
      delay,
      stagger,
      scrollTrigger: scroll
        ? {
            trigger: el.parentElement ?? el,
            start: start ?? (containerAnimation ? 'left 92%' : 'clamp(top 88%)'),
            once: true,
            containerAnimation,
          }
        : undefined,
    });
  });
}
