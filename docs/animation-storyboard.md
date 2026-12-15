# Animation storyboard and character concepts

> **Approval status: the two transition characters and the avatar are working concepts, not final character art.**
> The spec asks for designs and storyboards to be approved before final character work. What ships now is a set of original, procedurally drawn SVG / three.js placeholders that implement the full timing, so the transitions work end to end today. After approval, the characters can be replaced by commissioned or self-made art, as SVG layers, a sprite sheet or a rigged GLB, without touching the timelines.
> None of the characters is based on, or meant to resemble, an existing anime/game character or Aryan himself.

Timings below are the real values in the code (`components/intro/IntroSequence.tsx`, `components/transitions/ThemeTransition.tsx`).

---

## 1. Cinematic intro: "System Awakening"

Shown once per browser session (`sessionStorage`), only if `intro_enabled` is on in the admin. **Esc** or the "Skip intro" button skips it. Reduced motion skips it entirely. The "Replay intro" control in the dock replays it. Page content is hidden behind it, so the hero name never appears twice.

Phase 1 lasts as long as the real loading takes, with each line kept on screen for at least 260 ms so it can be read. Phase 2 is a single GSAP timeline of about 5 s.

| Beat | Timing | What happens |
| --- | --- | --- |
| Boot | phase 1 | Black screen. Mono system lines appear one by one: `INITIALIZING ENVIRONMENT`, `LOADING DEVELOPER PROFILE` (the real portfolio fetch), `SYNCHRONIZING EXPERIENCE` (fonts ready plus the 3D chunk downloaded), then `SYSTEM ONLINE`. Each line is ticked off only when its task actually finishes. |
| Crest | +0.25 s, ~1.4 s | The lines fade. The AA crest draws in stroke by stroke, then fades. |
| Sunrise | ~1.6 s | The veil thins to reveal the live 3D world, and the crimson sun rises behind the torii. |
| Katana | +0.3 s | A katana blade extends across the frame. |
| Name | +0.2 s | "ARYAN AGRAWAL" rises in letter by letter (single line, 50 ms stagger). |
| Slash | after the name | One diagonal slash (angle computed from the viewport so it matches the split line), a white flash that also lights the 3D scene, and a synth "shing" if sound is on. |
| Split | +0.9 s | Fragments scatter. The overlay splits along the slash into two halves that fly apart while the sun finishes rising, revealing the hero. |

## 2. Theme transition: dark → light, "Dawn Swordswoman"

**Character concept.** An original swordswoman in a dark haori with a gold obi and long silver-white hair (animated strand ribbons). She is seen in profile at dawn. Her blade is a straight-backed tachi with a gold habaki. Mood: calm, decisive, a single cut.

| Beat | Time | What happens |
| --- | --- | --- |
| Night falls | 0 – 0.7 s | A dark glass pane (three.js plane) covers the page. |
| Entrance | 0.45 – 1.45 s | She steps in from the left out of silhouette. Hair and sleeves sway with a slow push-in. |
| Glint | 1.9 – 2.35 s | Light runs down the blade with a lens-flare pulse. |
| Cut | 2.45 – 2.6 s | The sword arcs (0.16 s) and a bright slash line draws across the screen. **The theme switches at 2.6 s, under cover.** |
| Crack | 2.62 – 2.9 s | Warm light floods in behind. The pane is already split into about 24 convex shards along the slash plus radial cracks (`animations/shatter.ts`). The two sides part and gold edges light up. |
| Shatter | 3.15 – 4.3 s | Shards fly toward the camera with tumbling rotation and fade. She dissolves into the light. |
| Settle | 3.9 – 4.8 s | The light veil fades and the light theme is fully revealed. |

## 3. Theme transition: light → dark, "Shadow Maiden"

**Character concept.** An original shrine-maiden-inspired figure in a black and crimson kimono with seigaiha (wave) embroidery and a dark red cord, with long black hair. She is quiet and graceful, and she pulls night across the world like a curtain.

| Beat | Time | What happens |
| --- | --- | --- |
| Entrance | 0 – 0.9 s | She glides in from the left. |
| Grip | 0.75 – 1.2 s | Her arm reaches up and grips the edge of a dark silk cloth (a WebGL shader: folds, sheen, seigaiha pattern). |
| Pull | 1.15 – 3.15 s | She walks across the screen, dragging the silk over the page. The cloth edge ripples and trails her. **The theme switches under full cover.** |
| Exit | 3.0 – 3.35 s | She leaves the frame and the silk settles. |
| Dissolve | 3.35 – 4.45 s | The silk burns away from its edges (fbm dissolve) into drifting embers (2D canvas), revealing the dark theme. |

## Shared transition rules

- Clicking the theme control again during a transition does nothing; the control shows `aria-busy`.
- **Esc** skips: the timeline jumps to the end and the theme is applied.
- Scroll position is preserved, and scrolling is locked only for the duration.
- With reduced motion (system setting or the dock toggle) the theme switches immediately with no character animation. Without WebGL, a CSS version of the same beats runs (split panels and sliding silk).
- The transition code is a separate lazy chunk, prefetched when the browser is idle so the first click has no delay. GPU resources (renderer, geometries, materials, textures) are disposed when it ends.
- Quality tier controls shard count, DPR and ember count.

## 4. Avatar (Player Profile)

- **Now:** a procedural, clearly labelled placeholder: an original stylised figure with a scarf, headphones, a visor and a katana hilt. It breathes, blinks and turns its head toward the cursor. It is labelled on screen as a temporary avatar.
- **Slot for final art:** set `VITE_AVATAR_GLB_URL`, or `feature_toggles.avatar_glb_url` in the admin, to a `.glb`. It is loaded with `useGLTF` and its clips play through an `AnimationMixer` (idle first). If the file fails to load, the procedural figure is shown instead.
- Suggested final brief: original anime-style developer character, under 3 MB Draco-compressed GLB, under 40k triangles, with an idle clip plus an optional wave clip. It should not depict or claim to depict Aryan unless he supplies and approves his own likeness.

## 5. Other motion

- **Section navigation:** clicking a nav item draws a diagonal katana wipe with the section's kanji (about 1 s). Esc skips it, and reduced motion turns it into a plain smooth scroll.
- **Mission cards:** open with a blade-split (the card cuts along a diagonal and the detail panel slides out between the halves). Only one is open at a time; Esc closes it.
- **Hero:** words rise in after the intro; the katana glint sweeps along the blade continuously; petals and embers drift.
