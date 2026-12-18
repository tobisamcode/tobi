<script setup lang="ts">
import {
  Comment,
  Fragment,
  Text,
  cloneVNode,
  h,
  useSlots,
  type FunctionalComponent,
  type VNode,
  type VNodeArrayChildren,
} from 'vue';

/* Per-character roll (after joshwhite.design): every glyph is stacked twice
   in a clipped box; hovering the parent a/button slides each pair up with a
   staggered delay so the label rolls letter by letter. Nested elements
   (e.g. a font-serif "O") keep their wrapper; components such as icons roll
   as a single unit. */
const slots = useSlots();

function roll(nodes: VNodeArrayChildren): VNode[] {
  let index = 0;
  let pendingSpace = false;

  const char = (content: () => string | VNode): VNode[] => {
    const out: VNode[] = [];
    // Collapse runs of whitespace and drop leading/trailing spaces.
    if (pendingSpace && index > 0) out.push(h('span', { class: 'roll__space' }, ' '));
    pendingSpace = false;
    out.push(
      h('span', { class: 'roll__char', style: { '--i': index++ } }, [
        h('span', [content()]),
        h('span', [content()]),
      ]),
    );
    return out;
  };

  const text = (value: string): VNode[] =>
    Array.from(value).flatMap((c) => {
      if (/\s/.test(c)) {
        pendingSpace = true;
        return [];
      }
      return char(() => c);
    });

  const walk = (children: VNodeArrayChildren): VNode[] =>
    children.flatMap((node): VNode[] => {
      if (node == null || typeof node === 'boolean') return [];
      if (typeof node === 'string' || typeof node === 'number') return text(String(node));
      if (Array.isArray(node)) return walk(node);
      if (node.type === Comment) return [];
      if (node.type === Text) return text(String(node.children));
      if (node.type === Fragment) return walk((node.children ?? []) as VNodeArrayChildren);
      if (typeof node.type === 'string') {
        const kids =
          typeof node.children === 'string'
            ? text(node.children)
            : Array.isArray(node.children)
              ? walk(node.children)
              : [];
        return [h(node.type, node.props, kids)];
      }
      return char(() => cloneVNode(node));
    });

  return walk(nodes);
}

const Rolled: FunctionalComponent = () => roll(slots.default?.() ?? []);
</script>

<template>
  <span class="roll">
    <span class="sr-only"><slot /></span>
    <span class="roll__chars" aria-hidden="true"><Rolled /></span>
  </span>
</template>

<!-- Unscoped: the char spans are built in a render function, so scoped
     attributes wouldn't reach them. Everything is namespaced under .roll. -->
<style>
.roll {
  --roll-duration: 0.65s;
  --roll-stagger: 18ms;
  --roll-ease: cubic-bezier(0.16, 1, 0.3, 1);
  display: inline-flex;
}

.roll__chars {
  display: inline-flex;
  white-space: nowrap;
}

.roll__space {
  white-space: pre;
}

.roll__char {
  position: relative;
  display: inline-block;
  overflow-y: clip;
}

.roll__char > span {
  display: block;
  transition: transform var(--roll-duration) var(--roll-ease)
    calc(var(--i) * var(--roll-stagger));
}

.roll__char > span:last-child {
  position: absolute;
  top: 0;
  left: 0;
  transform: translateY(105%);
}

:is(a, button):focus-visible .roll__char > span:first-child {
  transform: translateY(-105%);
}

:is(a, button):focus-visible .roll__char > span:last-child {
  transform: none;
}

@media (hover: hover) {
  :is(a, button):hover .roll__char > span:first-child {
    transform: translateY(-105%);
  }

  :is(a, button):hover .roll__char > span:last-child {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .roll__char > span {
    transition: none;
  }
}
</style>
