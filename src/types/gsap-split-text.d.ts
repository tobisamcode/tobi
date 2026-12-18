declare module 'gsap/SplitText' {
  export class SplitText {
    readonly chars: Element[];
    readonly lines: Element[];
    readonly words: Element[];
    readonly masks: Element[];
    readonly elements: Element[];
    readonly isSplit: boolean;

    constructor(target: gsap.DOMTarget, vars?: SplitText.Vars);

    static create(target: gsap.DOMTarget, vars?: SplitText.Vars): SplitText;

    kill(): void;
    revert(): void;
    split(vars: SplitText.Vars): SplitText;
  }

  export namespace SplitText {
    type SplitTextTarget = string | Node | NodeList | Element[] | React.ReactNode;
    type PrepareTextFunction = (text: string, element: Element) => string;

    interface Vars {
      type?: string;
      mask?: string | boolean;
      linesClass?: string;
      wordsClass?: string;
      charsClass?: string;
      aria?: 'auto' | 'hidden' | 'none';
      tag?: string;
      propIndex?: boolean;
      deepSlice?: boolean;
      smartWrap?: boolean;
      specialChars?: string[] | RegExp;
      reduceWhiteSpace?: boolean;
      autoSplit?: boolean;
      ignore?: SplitTextTarget;
      prepareText?: PrepareTextFunction;
      onSplit?: (splitText: SplitText) => void;
      onRevert?: (splitText: SplitText) => void;
      overwrite?: boolean;
    }
  }

  export { SplitText as default };
}
