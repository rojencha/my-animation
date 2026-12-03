# CAST: how to build the characters (target look: `references/ref2/`)

> **Superseded for character design by `style/STYLE_GUIDE.md` (2026-12-03, the house "ink-pill" cast).** Keep
> using this file for acting, animation timing and costume ideas where the style guide is silent.

This is the spec for the characters in `toon.ts` / `cast.ts` / `cardshade.ts`. It replaces the character rules in
SKILL.md where they disagree. Measured from the user's uploaded reference (`references/ref2/REPORT.md`), compared
against our Monday short (`references/ref2/sheets/ours_vs_ref.jpg`).
Build each short's cast new, for its own story. Never copy the reference's named characters, outfits or gags.

## 0. The two things that make the reference cast look hand-made (read first)
Start every cast from `templates/ref2/toon.ts`, which already does both. The 5 s proof is
`references/ref2/sheets/styletest_*.jpg`.

**A. The head is NOT a perfect circle with a perfect ring around it.**
- **Shape:** a lumpy **gumdrop**, built by `headBlob` in templates/ref2:
  - a broad, flat-ish crown (superellipse nTop 2.4–2.8),
  - a round jaw (nBot 1.9–2.1),
  - wider above than at the chin (egg −0.08),
  - H/W ≈ 1.03,
  - ±3.5° tilt,
  - 3–4 % low-frequency lumps (noise 0.017, cos 2θ/3θ/4θ with per-seed phases).

  Every seed gives a different head. A perfect circle or ellipse is a bug.
- **Outline = a brush stroke** (`Pen.brushRing`), never a constant-width or smoothly tapered ring:
  - width = w0 · (0.42 + 0.5·down + 0.22·|side| + 0.32·shadow) · (1 + 0.17 sin 3θ + 0.1 sin 7θ),
  - w0 = 4.7 % of head width,
  - so the top is thin (~2.5 % W), the jaw and sides are heavy (~6 % W), and the shadow side is heaviest.
  - The centre line also wanders ±0.14·w0 (sin 5θ), so the ring is slightly uneven.
- Use `brushRing` for the torso outline too (w0 4.4 % W). Hats, props and features keep plain ink.
- **Fill:** cream `#ffe6bf` with a warm tan falloff on the far side (`SH_SKIN` [0.95, 0.82, 0.72]) that starts at
  ~0.95 R (`shadedFill(.., 0.4, 0.95, 1.2)`). The edge glows warmer; the face stays flat cream.

**B. Charisma = attitude in the face and body, not detail.**
- **Big, heavy features:**
  - pupils ~0.09 W,
  - half-closed lids as thick 4.6 % W bars that droop to the outside,
  - brows as **rounded ink bars 5 % W thick** with a slight arch (not hairline tapers),
  - shock eyes as thick rings (3.8 % W ring, r 11.5 % W) with a dot pupil,
  - teeth-grid mouth for fear.
- **Asymmetry per character** (`faceFront`, from the seed):
  - one brow sits up to 3.5 % W higher,
  - the mouth is off-centre by up to ±4.5 % W,
  - the features sit a little below the centre under a big forehead.
- **A signature per character:**
  - a walrus moustache (`walrus`, two lobes with comb lines),
  - a headband with knot tails (`hat: "band"`),
  - a bowler (`hat: "bowler"`),
  - a straw, glasses or stubble.

  One strong signature beats many small details.
- **Default attitude:** most characters idle at "meh" (unimpressed lids, small down mouth). Save the big faces
  (ring eyes, teeth, sweat drops) for the beat. The contrast between a deadpan character and a panicking one is
  what sells the joke.
- **Bodies act:**
  - talkers cycle mouths every 5 f, bob the head (`headTilt` 3° sine ~7 f) and gesture with spread 4-finger hands,
  - shock = `armsUp` 0→1 in 5 f, plus a decaying shiver on `tilt`, plus `scared` (rings, teeth, 3 sweat drops),
  - listeners give a slow side-eye (`look`) and a smug head tilt.

## Silhouette checklist (each new character must pass all of them)
1. A cream head, bald or wearing a hat. No helmet of hair.
2. A garment torso: a rounded rectangle, not a bean.
3. Two thin ink-line legs, 1.4 head-heights long, with tiny dark boots.
4. Ink-line arms ending in 4-finger ink hands.
5. One readable identity prop: a hat, apron, headband, glasses, tool or straw.
6. At least 3 clothing details.
7. A face that matches the line being spoken.

## 1. Proportions (design canvas 600x1000, soles at y = 975)
| part | target | old code (Monday/bridge `BUILD`) | change |
|---|---|---|---|
| total height | **3.4 HH** (head ≈ 0.29 of height) | 3.5 HH | ok |
| head H/W | **1.00–1.05**, a lumpy gumdrop (see §0) | 0.93–0.96 smooth blob | done in `templates/ref2/toon.ts` `headBlob` |
| head width | 1.0 W | — | — |
| torso | **0.9–1.0 HH tall, 0.8 W wide**, square shoulders and a square-ish hem, top hidden under the chin | bean blob 1.1 HH, `tw` 0.8, egg 0.12 | ref2: `BUILD.adult` torso 0.9 / legs 1.45 / tw 0.8; torso blob nTop 3.4, nBot 3.8, egg 0.02 |
| legs | **1.4 HH**, straight lines, ~0.05 W thick, feet 0.22 W apart | 1.4 HH, legW 5.8u | legW 5u, keep straight in idle (no knee curve) |
| feet | small dark boot blob ~0.14 W long (ink or dark brown) | white/coloured ovals 7.5u | `footCol` = mix(boots, INK, .6), footW 6u |
| arms | ink lines ~0.045 W, elbow bend, length to mid-thigh | jacket-tinted strokes | colour INK, never a sleeve tube |
| hands | **4 thin ink fingers** (0.02 W strokes, 0.07 W long), spread on gestures, curled around props | ink dot | new `hand4(p, at, dir, spread)` |
| kid | 2.8 HH, torso 0.85, legs 1.0 | same | ok |

## 2. Head
- **Fill: one cream for everyone: `#ffe6bf`** (white variant `#f4f1ee` for ghosts, old men and pale "future" versions).
  Drop `SKINS` variety; characters are told apart by costume, not skin.
- **Shading** (cardshade): a soft crescent on the side away from the scene key: ×0.88, warm `#e9b98a` tint by day,
  lavender `#d9cfe6` at night. It ramps from 0.6R to 0.85R. Add a thin 0.03 W warm rim on the lit edge (golden hour /
  lamps); keep it inside the outline, never as an offset copy.
- **Outline**: `INK` #241726 (warms to #1e0100 under orange light), drawn with `brushRing` (§0 A): thin at the top,
  heavy at the jaw and the shadow side, with uneven width. Same ink for all features.
- **Hair**: none by default. Use `hat` for identity: wide-brim, bowler/top hat, cap, headband, nightcap, chef hat,
  hard hat or a bun. If hair is needed (a kid, a scientist), draw small ink-filled tufts above the ears or a short
  quiff. Never a full-scalp helmet (that is what made the Monday cast read as "Lego hair").
- **Facial hair** as solid ink shapes: handlebar, walrus or pencil moustache, chin stubble dots, a straw or pipe
  in the mouth. This is the main way to vary adult men.
- **Dirt / bruises / blush only from the story**: brown speckles after a fall, a band-aid, a black eye. No default blush.

## 3. Face library (`Expr`)
Feature sizes are fractions of W. Eyes sit 0.26 W apart, shifted +0.08 W toward the facing side.

| expr | eyes | brows | mouth | extras |
|---|---|---|---|---|
| neutral / unimpressed | half-lid: flat lid line over a 0.06 W dot | flat bars, 0.08 W thick | short flat line | |
| smug | half-lid, one brow up | one raised | side smirk | |
| shock | **ink rings 0.22 W, dot pupil 0.07 W**, white inside | high arcs | small "o" | |
| scared | rings + tiny pupils | slanted up-in | teeth grid (4×2) | 2–4 cyan sweat drops `#7fd3ff` |
| goofy | rings, pupils crossed | uneven | open, tongue `#e86e78` out | |
| angry | dots | V bars, thick | gritted teeth grid | vein mark |
| dazed (after a hit) | spiral or X eyes | — | wavy | stars / birds circle |
| happy | upside-down U lids | relaxed | wide open smile, dark mouth `#5a1e28` | |
| sleep | U-shaped closed lids | — | small o | z's |
- Blink every 0.5–2.3 s (4 f). The pupils dart toward whoever is speaking or toward the prop.
- For super close-ups the face is drawn at full card resolution, so ring and pupil edges stay clean at 4× zoom
  (render the head canvas at ≥2048 px for CU shots).

## 4. Costume rules
- Each character gets 2 garment colours (shirt + vest/jacket/apron) and 3–5 details from this list: chest tick fringe
  (short lighter strokes), 2–3 gold buttons, a belt with a round buckle, a pocket line, piping in a lighter tint
  (×1.25), a badge, a tie or bandana, a pouch, a name patch without letters.
- Saturated base colours (C* 55–75): red `#da202c`, teal `#2fbfa6`, mustard `#e6b422`, purple `#7a4fc0`, brown vest
  `#8a5a2b`, blue `#2f6fd0`. The two main characters get complementary colours (red vs teal/brown).
- Garments carry their own soft shading (×0.85 on the shadow side) and are lit by the scene like the head.
- Fit a costume to the story (a lab coat, a gym tank and a headband, pyjamas, an apron), but keep the same silhouette.

## 5. Acting and animation (`cast.ts`)
- Animate on ones. During any line someone visibly acts: a head bob or squash of ±3 % every 8–12 f, arms that gesture
  with spread fingers, a lean toward the listener, sweat drops that pop on fear words.
- Reactions land 0–3 f before the key word: the eyes switch to rings, the brows jump, the mouth opens.
- Idle: a weight shift of ±1.5° every ~40 f, blinks, a little head turn. No character stands frozen for more than 12 f.
- Big moments: an energy/flame aura sprite around the body, motion streaks, a dust kick under the feet,
  a squash on landing (0.85/1.15 for 3 f).
- Two-shots: the characters overlap by 10–20 % of a body width, and one stands slightly in front, at a different scale.

## 6. Shadows and integration
- Contact shadow under the feet plus a **long soft shadow** in the sun direction, cool violet `#3a3270` at 35 %
  (golden hour: stretched 3–4× toward the camera).
- Characters take the scene light: lamp pools warm them, night turns them blue (head ≈ `#9fb0e8`), and rim
  light comes from the practical lights behind them.
- Characters stay on layer `NOINK` (they carry their own ink).
