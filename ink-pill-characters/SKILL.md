---
name: ink-pill-characters
description: Design and render premium 2D cartoon characters in the user's house "INK-PILL CAST" style (broad oval heads over pill bodies, no nose, chunky wedge brows, doubled ink line, fabric-textured outfits, one signature each) for "2D characters in a 3D world" videos. Builds single characters, whole themed casts of 10+ with researched matching outfits (proven Japan and Nepal tradition casts), cast sheets, expression sets and lit character cards for three.js / Remotion shots. Use when the user asks for a character, a character sheet, a cast for a script, characters from a culture / job / era, outfits, expressions, or to put characters into a 3D shot in the house style.
---

# INK-PILL CAST: house character skill

The user's own character style, matched to their private reference frames one-on-one (construction measured in head
widths, then cinematography in four lit shots). **`STYLE_GUIDE.md` is the only character spec: read it before you draw.**
All numbers are already in the code (`tools/cast2d.js`). Use the library and never redraw a character by hand.

## Files
| Path | What |
|---|---|
| `STYLE_GUIDE.md` | The spec: construction, faces, costume, signatures, palette, pose, API, card lighting, shot recipes, checklist, big casts |
| `tools/cast2d.js` | The drawing library: `figure`, `face`, `FACES`, `litCard`, fabric textures, the house presets `maya`, `dev`, `nani` and `leo` |
| `tools/casts/kit.js` | Shared cast helpers: `g` (the drawing context), `line`, `fillInk`, `circle`, `scatter`, `cap` (a hair cap), `headband`, `HAIR`, `GREY` |
| `tools/casts/_template.js` | **Start every new cast here** (every option annotated) |
| `tools/casts/house.js` `japan.js` `nepal.js` | Finished casts: 4 house characters, 10 Japan tradition characters, 10 Nepal tradition characters |
| `tools/cast.html?cast=<name>` | A sheet for any cast (5 per row) |
| `tools/guide.html` | The one-page visual style guide |
| `tools/shots.html?s=A\|B\|C\|D` | The four lit 3D shot recipes (three.js) |
| `scripts/render.js` | Renders any page above to a PNG. It serves `tools/` itself |
| `sheets/` | The renders: STYLE_GUIDE, house, japan and nepal casts, shot_A..D |

Setup (once): run `npm install` in this folder (playwright), then `npx playwright install chromium` if no Chromium is present.
Lit shots also need `three`: `npm i three`, or run from a project that has it, or set `THREE_DIR`.

## Workflow
1. **Cast list from the script.** One line per character: role, age (a kid gets shorter legs and torso), personality (the idle face),
   their **signature** (one head item that changes the silhouette), a **skin tone**, the outfit, at most one prop, and 2–4 colours.
2. **Research the outfit** when it comes from a real culture, job or era.
   - Get the construction right: kimono collars cross left over right; a daura has tie strings; a doko basket hangs from a namlo strap across the forehead.
   - Faces stay the house face for everyone. **Never caricature ethnic features**: identity comes from the clothes, hair, headwear and props.
   - Avoid flags, religious or military insignia that could be misread, and fake script or text on clothes.
3. **Write the presets.**
   - Copy `tools/casts/_template.js` to `tools/casts/<theme>.js`, export `<THEME>` (the file name in upper case) and `TITLE`.
   - Reuse `kit.js` and the textures in `cast2d.js`. Add cast-specific helpers at the top of the file (see `japan.js`: `yCollar`, `obi`, `kamon`; `nepal.js`: `topi`, `band`, `beads`, `waistcoat`).
4. **Render the sheet:**
   ```bash
   node scripts/render.js 'cast.html?cast=<theme>' sheets/<theme>_cast.png
   ```
5. **Look at the sheet and fix it** (read the PNG; crop to a character to inspect it closely). Check:
   - the STYLE_GUIDE §9 checklist;
   - **brows visible** (headwear stays above −0.27 H);
   - **drawing order**: `prop` draws before the head, `propBack` over the torso, `behind` before the torso;
   - nothing sticking out of the body by mistake;
   - every prop readable at sheet size;
   - silhouettes distinct from each other.

   Re-render until it is clean, then send the sheet to the user.
6. **Into a 3D shot.**
   - Draw the card with `litCard(preset, { ambient, key, keySide, keyAmt, rim, rimSide })`, which returns a 600×900 canvas with the soles at y 880.
   - Use it as a texture on a camera-facing plane.
   - Follow STYLE_GUIDE §8: an overlay key (never screen), no tone mapping on cards, a real cast shadow (alphaTest 0.5), and DOF on the background.
   - Recipes A–D are in `tools/shots.html`. Render one with:
     ```bash
     node scripts/render.js 'shots.html?s=A' out.png --frame
     ```
7. **Consistency.** One preset per character, reused in every shot. Never redraw a character per shot. Vary only `expr`, `pose` and `dir`.

## Quick API
```js
import { useCtx, figure, litCard, FACES } from './tools/cast2d.js';
import { JAPAN } from './tools/casts/japan.js';
useCtx(ctx);                                    // any CanvasRenderingContext2D
figure(cx, soleY, W, { ...JAPAN[1], expr: 'laugh', pose: { lean: 6, step: 0.15, tilt: -4 } });   // W = head width in px
```
Expressions: `cool` (the default), `neutral`, `smug`, `shock`, `angry`, `sad`, `laugh`.
Skin: `skin: 'porcelain' | 'light' | 'warm' | 'tan' | 'brown' | 'deep'` (or a hex). Mix tones in every cast (STYLE_GUIDE §5).

## Rules
- These characters, casts and outfits are the user's own. Never copy another channel's characters, costumes or shots, never name the
  reference channel, and never include reference frames in this skill or in anything published.
- No hate symbols, and no stereotyped features.
