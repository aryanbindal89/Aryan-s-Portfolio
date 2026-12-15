# Design system — "Beyond the Code"

Concept: a lone ronin-engineer at the edge of a digital world. The influences are Japanese ink painting and Neo-Tokyo HUDs, mixed with the language of an RPG menu. Every visual is original: no characters, logos or assets from existing games or anime.

## Themes

Themes are set through `html[data-theme]` and CSS custom properties in `src/styles/index.css`. The choice persists in `localStorage`. The first paint applies the saved theme before CSS loads (`public/theme-init.js`) to avoid a flash.

| Token | Midnight Ascension (dark) | Celestial Ronin (light) |
| --- | --- | --- |
| `--bg` | `#0A0A0C` | `#F4EFE6` (washi paper) |
| `--panel` | `#111115` | `#E8DFD0` |
| `--accent` | `#E63946` crimson | `#B22222` vermilion |
| `--accent-deep` | `#8B0000` | `#8B0000` |
| `--gold` | `#C9A96E` | `#B89B5E` (text variant `#7a6332` for AA contrast) |
| `--steel` | `#C7CBD1` | — |
| `--fg` | `#F5F5F5` | `#171717` (sumi ink) |

Text/background pairs meet WCAG AA. Gold is used for decoration; `--gold-text` is the darker variant used for small text on light paper.

## Typography

- **Display:** Cormorant Garamond Variable (serif, brush-like contrast): the name, section titles, project titles.
- **Body:** Inter Variable.
- **HUD / code:** JetBrains Mono Variable: labels like `SYS.PROFILE`, chips, the terminal.
- All fonts are self-hosted via `@fontsource-variable` (no Google Fonts requests).

## Motifs and components

| Element | Where | Notes |
| --- | --- | --- |
| AA crest (`Monogram`) | Nav, favicon, intro | Two "A" strokes forming a blade-crossed torii |
| Hanko 創 ("create") | Beside the hero name, footer | SVG stamp with ink texture filter |
| Kamon theme control | Nav | A moon kamon in dark mode, a sun kamon in light mode |
| HUD labels | Section headers | `SYS.PROFILE`, `SYS.LOADOUT`, `MISSION.ARCHIVE`, `ACHIEVEMENT.VAULT`, `JOURNEY.LOG`, `COMMUNICATION.CHANNEL`, each with a kanji |
| `.bracket` | Panels | Corner-bracket frame in accent colour |
| `.btn` | Buttons | Clipped corner with a light glint on hover/focus |
| `.chip` | Tech tags, statuses | Mono, uppercase |
| `.manga-panel` | Mission Archive | Bento grid with halftone, speed lines and a blade-split open animation |
| Katana scroll indicator | Right edge | Read-only progress. It never controls scrolling. |
| Custom cursor | Fine pointers only | Dot + ring. Fast flicks leave a crimson slash (dark) or sumi ink stroke (light). Disabled on touch, in text fields and with reduced motion. |

## Skill statuses

Statuses are shown as words and icons, never as percentages or bars:

- **Practiced**: built exercises or coursework with it
- **Used in Projects**: appears in a published project
- **Currently Learning**: actively studying it, not yet claimed as a working skill
- **Exploring**: early curiosity

## Motion principles

- Motion explains state (a card splitting open, a section arriving) and is never ambient noise on text.
- Durations: micro 150–250 ms; section wipes about 1 s; theme transitions 4–5 s, skippable with Esc and locked against re-triggering.
- `prefers-reduced-motion`, or the "Reduce motion" toggle in the dock, turns these off. The intro is skipped, the theme switches instantly, and the 3D camera stops reacting to the pointer.

## Accessibility

- Semantic landmarks, one `h1`, ordered headings, and a skip link.
- Visible focus rings; every interactive 3D/SVG element has an HTML button equivalent. The skill tree has a text view; Explore has a teleport list and keyboard controls.
- Dialogs (terminal, assistant, intro) close with Esc and are labelled. Live regions announce form and assistant results.
- Audio is off by default.
