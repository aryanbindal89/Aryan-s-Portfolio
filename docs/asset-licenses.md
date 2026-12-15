# Asset licences

Every visual and sound in the site is original to this project or comes from an open-source package with a permissive licence. No assets were copied from games, anime or stock sites.

## Created for this project (no third-party rights)

| Asset | How it is made |
| --- | --- |
| AA crest, hanko 創, kamon icons, favicon | Hand-written SVG paths (`components/brand/`, `public/favicon.svg`) |
| Hero world: sky, sun, mountains, water, torii, lanterns, katana, embers, petals | Generated in code with three.js geometry and custom GLSL shaders (`src/scenes/`) |
| Avatar placeholder | Procedural three.js primitives (`scenes/Avatar.tsx`) |
| Dawn Swordswoman, Shadow Maiden | Original SVG drawings in code (`components/transitions/characters.tsx`) |
| Silk, shatter and ember effects | Custom shaders and geometry (`shaders/silk.ts`, `animations/shatter.ts`) |
| Mission card art | Generated SVG (`components/sections/MissionArt.tsx`) |
| Developer Realm buildings and labels | Procedural three.js plus canvas text |
| Sound effects and ambient pad | Synthesised live with the Web Audio API (`utils/sound.ts`); no audio files |
| `og-image.png` | Rendered from HTML by `scripts/og-image.mjs` |

## Fonts (SIL Open Font License 1.1)

- Cormorant Garamond: Christian Thalmann / Catharsis Fonts
- Inter: Rasmus Andersson
- JetBrains Mono: JetBrains

These are self-hosted through the `@fontsource-variable/*` packages.

## Libraries

Frontend: React, React Router, TanStack Query, Zustand, three.js, @react-three/fiber, @react-three/drei, @react-three/postprocessing, postprocessing, Motion, Tailwind CSS, Vite, Vitest, Testing Library and Playwright are all MIT licensed. GSAP is covered by GreenSock's "Standard No-Charge License", which permits use on websites including commercial ones (GSAP has been free for all uses since 2025).

Backend: Django, Django REST Framework, django-filter, drf-spectacular, django-cors-headers, WhiteNoise, dj-database-url and python-dotenv are BSD/MIT. Gunicorn is MIT. psycopg is LGPL-3.0, used unmodified as a library. Pillow uses the MIT-CMU (HPND) licence.

## Adding new assets

When adding a GLB avatar, real character art, photos or audio, record the source, author, licence and any attribution requirement in this file. Do not add anything whose licence is unclear.
