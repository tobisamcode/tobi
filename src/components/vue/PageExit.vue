<template>
  <div class="c-exit" aria-hidden="true">
    <h1 class="ov-h">
      <span class="exit-span">T</span>
      <span class="fraunces exit-span">N</span>
    </h1>
  </div>
</template>

<style>
/* Mirrors korty-eo .c-exit — parked below the viewport until a route leave. */
.ov-h {
  overflow: hidden;
}

.c-exit {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100vh;
  height: 100dvh;
  z-index: -10;
  overflow: hidden;
  background: #161617; /* matches dark --color-background */
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  transform: translate3d(0, 100%, 0);
  transition: transform 1.5s cubic-bezier(0.77, 0, 0.175, 1);
  will-change: transform;
}

.c-exit.is-covering {
  z-index: 40;
  pointer-events: auto;
  transform: translate3d(0, 0, 0);
}

.c-exit.is-uncovering {
  z-index: 40;
  pointer-events: auto;
  transform: translate3d(0, -100%, 0);
  transition: transform 1.5s cubic-bezier(0.77, 0, 0.175, 1);
}

.c-exit h1 {
  margin: 0;
  color: #fff;
  font-family: var(--font-sans);
  font-weight: 300;
  font-style: italic;
  font-size: clamp(4rem, 8vw, 5.5rem);
  letter-spacing: -0.1em;
  line-height: 1;
  padding-right: 10px;
  margin-right: -10px;
}

.c-exit .exit-span {
  display: inline-block;
  /* Invisible until the leave timeline reveals them under .ov-h. */
  opacity: 0;
}

.c-exit .fraunces {
  font-family: var(--font-serif);
}
</style>
