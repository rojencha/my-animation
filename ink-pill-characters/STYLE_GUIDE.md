# INK-PILL CAST · house character style guide (v2, 2026-12-03)

The user's own character style for every "2D characters in a 3D world" video. This is the ONLY character spec.
It was matched to the user's private reference frames one-on-one, first as cut-outs and then as cinematography
(see "How it was made" below). The characters, outfits and sets are OUR OWN. Never copy a reference's characters,
costumes or scenes, never name the reference channel, and never ship reference frames.

- One-page visual guide: `sheets/STYLE_GUIDE.png` (look at it first).
- Cast sheets: `sheets/house_cast.png`, `sheets/japan_cast.png`, `sheets/nepal_cast.png`. The four lit shot recipes: `sheets/shot_A..D.png`.
- Code: `tools/cast2d.js` (the drawing library). Every number below is already in it. Use it, don't redraw.

## 1. Construction (every size in head widths W)
| Part | Spec |
|---|---|
| Head | broad oval, **h/w 0.84**, 4 % narrower at the chin (`eggPath`). Never a circle, never taller than wide. |
| Head fill | skin tone (see §5) + radial shading: lit top-left (white 0.7 on porcelain, softer on deeper tones), shadow at the lower-right rim (`rgba(100,80,105,.42)`). |
| Head over body | the head **overlaps the torso top by 0.12 W**. No neck, ever. |
| Torso | a **pill** (rounded rect, top radius 0.42 tw, bottom 0.5 tw), **0.62–0.72 W wide**, 0.9–1.12 W tall. Never a bean wider than ~0.75 W. |
| Silhouette | a **lollipop**: the head is clearly wider than the body. |
| Legs | 0.92–1.05 W, ink sticks 0.036 W, one knee softly bent, **hooked feet** 0.1 W pointing the facing direction. No shoe blobs. |
| Arms / hands | 0.032 W sticks from the shoulders (±0.46 tw, 24 % down the torso); **round ink hands 0.042 W**. |
| Outline | ink `#1b1517`; head 0.034 W, torso 0.032 W. The outline is drawn twice, the second copy offset (0.008 W, 0.012 W), so it is **heavier on the lower-right shadow side**. |
| Proportion | ~3.1 head-heights tall (kids: shorter legs 0.85–0.92 W, torso 0.8–0.9 W). |

## 2. Faces (the acting lives here)
- **No nose, ever.** Eyes ±0.15 W apart, 0.05 H below the head centre. The mouth sits 0.27 H below centre, 0.12 W wide.
- **Brows are tapered wedges**: 0.23 W long, **0.075 W thick at the inner end**, thin at the outer tip. They carry
  the emotion: an inner end up = sad or shock, an inner end down = angry.
  Hair, fringes and hat brims must **never cover the brows** (black on dark hair disappears).
- **The expression library** (`FACES`):
  - `cool`: half-lid almond eyes. **The house default and idle face.**
  - `neutral`: dot eyes with a highlight.
  - `smug`: one brow up, smirk.
  - `shock`: ring eyes, teeth grid, sweat drop.
  - `angry`, `sad`.
  - `laugh`: happy arcs, open grin, blush.
- Idle at `cool`/`smug` and save `shock`/`laugh` for the beat. The deadpan-versus-panic contrast sells the joke.
- Blush: soft radial at ±0.27 W, radius 0.11 W, pink at 45 %. Use it on friendly characters only.

## 3. Costume = premium
Every torso gets **all three** of these:
1. **A fabric texture** clipped to the pill. Pick one of:
   - `ribbing`: knit or hoodie;
   - `cable`: cardigan;
   - `quilt`: shawl or jacket;
   - `stripes`: tee;
   - `tweed`: caps and coats.
2. **Rounded shading** (`formShade`): left edge dark 25 %, lit core at 30 %, right edge dark 48 %. The head also casts a
   blurred shadow on the chest (ellipse 0.42 × 0.09 W, alpha 0.38).
3. **One cross element** that breaks the pill:
   - a crossbody strap with a buckle,
   - a sash or belt band,
   - a collar or V-neck,
   - plus small hardware: buttons with a highlight, aglets, dashed stitching.

## 4. One signature per character
One strong signature beats many small details. It goes on the head:

| Character | Signature |
|---|---|
| Maya | a yellow hair clip, a dark gloss bob (`#2d1d17`) |
| Dev | a tweed flat cap and a moustache |
| Nani | a grey bun with a pin, round glasses |
| Leo | a pompom beanie |

- Hair is a dark gloss cap clipped to the head with a clean hairline. Strand lines stay faint (3–8 % white) under
  one soft gloss band.
- A bob goes behind the head as `hairBack`.
- New characters follow the same recipe:
  - one silhouette-changing head item: a hat, a hair shape or glasses;
  - 2–4 main colours, one of them the accent;
  - the house ink and skin.

## 5. Palette
- Ink `#1b1517`.
- **Skin tones** (`o.skin`, from `SKINS` in `cast2d.js`; the face, ink and construction never change with them):

  | name | hex | |
  |---|---|---|
  | `porcelain` | `#f6f2ec` | the house default (also right for maiko white make-up) |
  | `light` | `#f4e2cf` | |
  | `warm` | `#ecc9a6` | |
  | `tan` | `#d8a77c` | |
  | `brown` | `#b07a52` | |
  | `deep` | `#7a4d33` | |

  - Mix tones within every cast, and never tie a tone to a role (a villain, a servant, a poor person).
  - On `brown` and `deep`, keep the hair darker than the skin so the hairline still reads.
  - The blush switches to a deeper rose on darker tones automatically.
  - A bare body part drawn as cloth (the sumo torso) uses the same hex as the skin.
- Cloth: mid-saturated, never neon. Examples:
  - teal `#3fae9e`,
  - brown `#9a6440`,
  - purple `#7d55a6`,
  - red `#e5473b`.
- Accent: `#f2b43c` or `#e8b04a` gold.
- Swatches per character: see the guide image.

## 6. Pose (no stiff A-poses)
- `pose.lean` 2–7° from the hips;
- `pose.tilt` ±3–6° on the head;
- `pose.step` 0.03–0.2: the front knee bends, weight on one leg;
- `pose.arms`: per arm [side, elbow, hand] offsets in W;
- `dir` ±1 sets the facing (feet, head turn).

Action beats use action poses: walking, pointing, holding a prop, arms up for shock.

## 7. Drawing API
```js
import { useCtx, figure, litCard, maya, dev, nani, leo, FACES } from './cast2d.js';
useCtx(ctx); figure(cx, soleY, W, { ...maya, expr: 'shock', pose: { lean: 6, step: 0.15, tilt: -4 } });
const tex = litCard({ ...maya, expr: 'cool' }, { ambient: '#d6dcef', key: '#ffb060', keySide: -1, keyAmt: 0.55, rim: '#ffd9a0', rimSide: -1 });
```
- A new character is a preset object:
  - `cloth`, `tw`, `torso`, `legs`, `expr`, `pose`;
  - `texture` and `detail` (drawn inside the torso clip), `over` (on top);
  - `hair`, `hairBack`, `hat`, `glasses`.
- In a video project (Remotion / three.js), draw the character onto a canvas with `figure` or `litCard` and use it as a texture on a camera-facing card. Keep `cast2d.js` as the source of truth.

## 8. Putting a character into a 3D shot (cinematography rules)
**Card lighting** (`litCard`):
1. Multiply by the shot's ambient colour.
2. Add an **overlay** key from the key-light side (alpha 0.2–0.55). Never use screen: it greys the ink.
3. Add a 2 px blurred rim on the far edge (55 %) when there is a back or practical light.
4. Keep the card out of tone mapping (`NoToneMapping`, or `toneMapped:false` with no tone-mapping output pass).

**Integration**: every card casts a real shadow (`customDepthMaterial` with `alphaTest 0.5`). Use DOF focused on the
character (BokehPass focus = camera distance) and bloom only on practicals.

**Shot recipes** (proven in `tools/shots.html`; 9:16, 1080×1920):

| | Shot | Camera | Light | Card |
|---|---|---|---|---|
| A | night practical, full body ~45 % of the frame | fov 32, h 1.35 m, 4.6 m back | warm street lamp in the upper-left of frame, cool moon + hemisphere, hill on a diagonal | ambient `#d6dcef`, key `#ffb060` from the left at 0.55, warm rim |
| B | hard sun, subject in the left third | fov 40, **low lens 0.7 m**, 3.6 m | sun from the front-left (long shadow back-right), blue sky, building filling the right ⅓ | ambient `#fff7ee`, key 0.2 |
| C | warm two-shot | fov 36, eye level 1.25 m, 3 m | warm lamp + soft key spot, patterned rug | the FG character big and **cropped by the left edge**, the second at centre-right; ambient `#fae8d4` / `#f0dcc6` |
| D | subject + big prop | fov 36, 1.1 m, 3 m | warm pendant + cool window | subject left-centre, the prop behind on the right; ambient `#f2e2cc`, cool rim |

- Headroom: the head top sits 25–45 % down the frame. Captions: one word, white, black stroke, at 66 % height.
- Shot sizes: change every 1.5–2.5 s (fast, dynamic camera rule). Shake only on scripted jolts.

## 9. Checklist before any render
1. Lollipop silhouette: head h/w 0.84, torso ≤ 0.72 W, the head overlapping the body.
2. Faces: brows visible and chunky, no nose, the idle face `cool`.
3. Every torso: texture + rounded shading + a cross element.
4. One signature per character, and the same preset in every shot (one preset per character, never redrawn per shot).
5. Posed: lean, tilt and step. No A-pose.
6. Lit for the shot: ambient + overlay key (+ rim). Black ink stays black.
7. Cast shadow on the ground, DOF on the background, the subject inside the frame on the thirds.
8. Do a **one-on-one check**: put a still next to the reference frame at the same height (two frames side by side at
   900 px) and audit shot size, camera height, key direction, contrast and DOF.

## How it was made (so it can be redone)
- 3D sculpted heads (three.js) were tried first. They reached about 7/10 but are slower and further from the reference.
- **The 2D ink-pill cards in the 3D world won.**
- Construction was matched by measuring the reference in head widths:
  - head h/w 0.80–0.85,
  - torso 0.64–0.72 W,
  - legs about 1.0–1.1 W,
  - line 0.033 W.
- Cinematography was matched one-on-one with four reference frames: same shot size, lens height, lighting and DOF.

Each pass fixed what the comparison showed:
1. Tone mapping greyed the cards.
2. Subjects sat out of frame.
3. The practical lamp was off-frame, then blew out.
4. A flat horizon cut through a character's head.

## 10. Big casts (10+ characters, themed outfits)
Proven with two casts of ten: `sheets/japan_cast.png` (`casts/japan.js`) and `sheets/nepal_cast.png` (`casts/nepal.js`).
- Shared cast helpers live in `casts/kit.js` (`g`, `line`, `fillInk`, `circle`, `scatter`, `cap`, `headband`, `HAIR`, `GREY`).
- Render any cast sheet with `tools/cast.html?cast=<file>` (render it with `node scripts/render.js 'cast.html?cast=<file>' sheets/<file>_cast.png`). The page loads `casts/<file>.js` and draws the export named `<FILE>`.
- Put one file per theme in `tools/casts/<theme>.js` and one preset per character. The face, ink, skin and construction always stay the house ones; never caricature features to show where someone is from.
- Make the characters different through these:
  - **head silhouette:** a topknot, a bun, a hood, a cone hat, a shaved head, long hair;
  - **body width:** `tw` 0.62–0.98; a heavy build gets short legs;
  - **a lower garment** through `skirt` (`{col, len, flare, pleats, hem, texture}`), for a hakama, a kimono hem or a robe;
  - **one prop in the hands** through `prop(hands, W, …)`, plus `propBack` for things worn on the back;
  - **a palette** of 2–4 colours.
- Research the outfit so it is accurate. For example, a kimono collar crosses left over right (`yCollar`).
- Keep a cast sheet of the whole set and use the same preset in every shot.
- `figure(cx, y0, W, o)` options: `o.skirt`, `o.prop`, `o.propBack`, `o.behind`, `o.over`, `o.hairBack`, `o.hairOver`. Shared drawing helpers are exported from `cast2d.js` (`ctx`, `ink`, `glossHair`, `formShade`, `ribbing`, `quilt`, …).
- Gotcha: `prop` draws before the head. A tall prop (a parasol) must clear the hair, or tilt back over the shoulder.
- Gotcha: `propBack` draws OVER the torso (use it for a strap or a sword crossing the body). A load carried behind the back (a doko basket, a backpack) goes in `behind`, which draws before the torso.
