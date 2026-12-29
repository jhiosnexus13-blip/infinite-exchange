# Arcade handoff — not wired, not live

Dropped here on 29 Dec 2026 from the Grok Build sandbox so 1Bot V2 can wire it into the world.

This branch is `preview/arcade-source-20261229`, taken from `preview/v193-combined` at `f49f827` (v193f station). Nothing here is merged. The world files on this branch are unchanged apart from this `handoff/arcade` folder.

## What is in the folder

- `src/` — the arcade module. TypeScript. Imports `three` 0.187 (the sandbox dependency is `three@^0.187.0`).
- `public-arcade/` — the models and the studio HDR. The code asks for them at `/arcade/cc0/...`, so this folder should be served as `/arcade` (rename or copy to the site root as `arcade`).
- `ui/index.tsx` — the phone screen from the sandbox route. It imports `@/arcade/...` and the TanStack server functions in `src/earn.server.ts`. It will not run inside `world.html` until it is adapted.
- `ui/styles.css` — the sandbox stylesheet, including the phone and card classes.

## What this is not

- Not connected to a Golden Mile cabinet.
- Not a pull request, and not on `main`.
- Not a claim that the games match a shipped app.
- `src/earn.server.ts` talks to the sandbox database. Leave it out of the public world until the credit rules are decided. The games themselves run from `play.ts`, `uk.ts`, `machines.ts`, `stage.ts`, `input.ts`, `catalog.ts` and `credits.ts`.

## Models

See `public-arcade/cc0/README.md`. Kenney CC0, Quaternius models taken from the trebeljahr/quaternius-showcase mirror, Poly Haven `studio_small_09` HDR. No logos, no paid packs.
