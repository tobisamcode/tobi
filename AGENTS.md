## Stack

- **Astro 7** (static output, islands architecture) — the site framework
- **Vue 3** (`<script setup lang="ts">`) — interactive islands only, under `src/components/vue/`
- **TypeScript** (strict) everywhere
- **Tailwind v4** (CSS-first `@theme` in `src/styles/global.css`) — styling
- **GSAP** — animation, triggered from Vue islands' `onMounted`
- **@lucide/vue** — icons (the old `lucide-vue-next` is deprecated; don't reinstall it)
- **pnpm** — the only package manager (enforced via `.npmrc` + `packageManager`)

## Fonts

Self-hosted, copied verbatim from the sibling `korty-eo` project so both
sites render identically — files live in `public/fonts/` and are declared
via `@font-face` at the top of `src/styles/global.css`:

- **Grotesk** (HK Grotesk) — weights 300/400/500, normal only. Body/UI font
  (`--font-sans` in the Tailwind `@theme`, Tailwind's default `font-sans`).
- **Fraunces** — weight 300, normal + italic. Display/serif font
  (`--font-serif`, use Tailwind's `font-serif` utility).

Don't swap these for Google Fonts/Fontsource equivalents — HK Grotesk isn't
on Google Fonts, and matching korty-eo exactly (same files/weights) is the
point.

## Custom cursor

`src/components/vue/CustomCursor.vue`, mounted once in `BaseLayout.astro`
(`client:idle`) — same render model and SVG footprint as korty-eo's
`animations/cursor.js` / page markup: 32×32 SVG, `viewBox="0 0 20 20"`,
circle `r="5"` (~16px at rest, ~40px at the shared 2.5× hover scale), same
lerp `amt`s and 0.5 hover opacity. One deliberate departure:

- Fill is `--color-primary-light` (a lighter tint), not the full
  `--color-primary` used everywhere else.

The native OS cursor is **not** hidden — same as korty-eo (its `cursor: none`
is commented out in `_globals.scss`), both cursors are visible at once.

## Golden rules

- **Astro by default; Vue only for interactivity.** A section that never
  changes stays `.astro` (zero JS). Reach for a `.vue` island only when there
  is real client-side behaviour (animation, state, event handling).
- **Hydrate as little, as late as possible.** Prefer `client:idle` /
  `client:visible` over `client:load` once the page has more than one island.
- Path aliases (`@/*`, `@components/*`, `@layouts/*`, `@lib/*`, `@styles/*`)
  are defined in `tsconfig.json` — Astro resolves them automatically.

## Commands

```bash
pnpm dev            # local dev server
pnpm build          # production build
pnpm preview        # serve the build locally
pnpm check          # astro type/diagnostics check
pnpm typecheck      # astro check + vue-tsc
pnpm lint / format  # eslint + prettier
```

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
