# Infinite Exchange: references

This folder is the single source of truth for building the Great Yarmouth world, so the work can keep growing in one place.
Folder name chosen so box resets don't wipe it (never use dist/build/out/coverage/target for keep files).

## Precise-realism rules (Joe)
1. Build from fetched references only: OSM (IDs noted), satellite (Esri World Imagery / Google, noted with zoom), Street View poses, Historic England listings, Joe's own photos. No guesses. Anything estimated is written down as uncertain.
2. No proportion distortion: true scale, real footprints, heights scaled from known objects (car ~1.5 m, storey ~2.7 m, OSM height/levels where present).
3. Names, house numbers and private homes are allowed (Joe, 13 Dec 2026). Do not invent the names of dead people on gravestones.
4. People are allowed (Joe, 13 Dec 2026). Anyone's likeness only with consent. Tattoos covered unless Joe says otherwise.
4b. Brand logos and real business names are allowed (Joe, 13 Dec 2026).
5. Preview first: every change goes to branch `v131-preview` (PR #21, Netlify deploy-preview-21). Merge to `main` (live) only when Joe says "live".
6. Every version gets its own `assets/js/world-vNNN.js`, a kill switch `window.IE_VNNN=false`, a changelog entry (`docs/WORLD-CHANGELOG.md`), a test line, and a headless render check of the area before it is reported.
7. New work must not override, collide with or remove an earlier fix unless it is clearly better, and then it is listed in the report.
8. Free tiers only; no paid assets (procedural or CC0 only).

## Contents
- `versions.md`: what is live, what is on the preview, commits, kill switches, caveats.
- `roadmap.md`: agreed next builds.
- `areas/`: per-area reference notes (OSM IDs, satellite source, coordinates).
- `arcade/`: Joe's arcade machine / Plug-In Pod concept documents.

## Coordinates
World metres from 52.6035 N, 1.7365 E: `e = (lon - 1.7365) * cos(52.6035°) * 111320`, `n = (lat - 52.6035) * 110540`; three.js x = e, z = -n.
