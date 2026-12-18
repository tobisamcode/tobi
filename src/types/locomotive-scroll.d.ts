declare module 'locomotive-scroll' {
  export interface LocomotiveScrollOptions {
    el?: HTMLElement | null;
    name?: string;
    offset?: number[];
    repeat?: boolean;
    smooth?: boolean;
    smoothMobile?: boolean;
    direction?: 'vertical' | 'horizontal';
    gestureDirection?: string;
    reloadOnContextChange?: boolean;
    lerp?: number;
    class?: string;
    scrollbarContainer?: HTMLElement | false;
    scrollbarClass?: string;
    scrollingClass?: string;
    draggingClass?: string;
    smoothClass?: string;
    initClass?: string;
    getSpeed?: boolean;
    getDirection?: boolean;
    scrollFromAnywhere?: boolean;
    multiplier?: number;
    firefoxMultiplier?: number;
    touchMultiplier?: number;
    resetNativeScroll?: boolean;
    tablet?: Record<string, unknown>;
    smartphone?: Record<string, unknown>;
  }

  export default class LocomotiveScroll {
    constructor(options?: LocomotiveScrollOptions);
    el: HTMLElement;
    scroll: {
      isScrolling: boolean;
      instance: {
        scroll: { x: number; y: number };
        limit: { x: number; y: number };
      };
    };
    on(event: 'scroll' | 'call', callback: (args: unknown) => void): void;
    destroy(): void;
    update(): void;
    init(): void;
    scrollTo(
      target: string | number | HTMLElement,
      offset?: number,
      duration?: number,
      easing?: unknown,
      disableLerp?: boolean,
      callback?: () => void,
    ): void;
  }
}
