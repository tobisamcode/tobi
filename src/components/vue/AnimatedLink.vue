<template>
  <span class="c-link">
    <span class="c-link__inner">
      <span>
        <slot />
      </span>
      <span class="c-link__animated" aria-hidden="true">
        <slot />
      </span>
    </span>
  </span>
</template>

<style scoped>
/* Mirrors korty-eo AnimatedLink: duplicate the label, clip it, and slide
   the stack up on parent a/button hover so the copy flips into place. */
.c-link {
  display: inline-flex;
  align-items: center;
  position: relative;
  z-index: -1;
  overflow-y: hidden;
}

.c-link__inner {
  display: flex;
  transform: translateY(0);
  transition: transform 0.3s ease-out;
}

.c-link__inner > span {
  margin-right: 2px;
}

.c-link__animated {
  position: absolute;
  top: 100%;
}

.c-bezier .c-link__inner {
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@media (min-width: 769px) {
  a:hover .c-link__inner,
  button:hover .c-link__inner {
    transform: translateY(-100%);
  }
}
</style>
