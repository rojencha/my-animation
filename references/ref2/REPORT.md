# ref2: frame-by-frame study of the user's uploaded style reference (western duel short, 56.1 s)

Private study only. The user uploaded this file on 2026-11-25 as the style target. Never upload, publish or send these
frames, and never copy the video's story, script, named characters or shots. Take only the construction and look rules.

- Source: 720x1280, 30 fps, 1682 frames, 56.1 s. Every frame was extracted and measured (`data/frames.json`).
- Sheets (frame numbers burned in): `sheets/sheet_<start>.jpg` (every 15 f), `sheets/seq_<start>.jpg` (every 2 f around
  transitions and action), `sheets/detail_*.jpg`, `sheets/crop1005.jpg` (full-res two-shot), `sheets/ours_vs_ref.jpg`
  (our Monday short, left 3, against this reference, right 2).
- Scripts: `data/measure.py` (per-frame luma/sat/diff), `data/look.py` (vignette, blur, tint), `data/cam.py` (pan speed),
  `data/sheet.py` (contact sheets). Run them on our render too and compare the numbers below.

## 1. Numbers: reference vs our Monday short (same scripts, both at 720x1280)

| measure | ref2 | ours (Monday) | what to change |
|---|---|---|---|
| luma median (p10–p90) | 0.44 (0.14–0.65) | ~0.47 | ok |
| saturation mean | **0.45** (0.35–0.63) | 0.375 | +20 % saturation, stronger hue in albedos |
| chroma p90 | 0.37 | 0.35 | ok |
| **vignette** corner/centre luma | **0.82** (p10 0.30) | 1.07 (corners brighter!) | add a vignette, corners −18 % (−40 % at night/interiors) |
| background sharpness, top quarter/middle edge energy | **0.40** | 0.54 | more lens blur behind subjects; DOF on most shots, not 1/3 |
| warm highlights (R−B where L>0.7) | **+0.20** | +0.10 | push highlights and the key light warmer |
| cool shadows (B−R where L<0.3) | −0.03 (neutral/warm) | +0.11 | shadows less blue by day; colour comes from the scene (dirt, wood, red wallpaper) |
| hard cuts | 1 real cut in 56 s (+ dissolves) | 5 camera cuts | prefer move-throughs and dissolves |
| frames with camera translation ≥0.5 px | 22 % | 9 % | the camera drifts more |
| pan speed p99 (720p px/f) | 36 | 80 | slower whips |
| character animation | on ones (every frame changes) | on ones | ok |

## 2. Characters (crop1005, detail_a/b, seq_1040)
- **One head colour for everyone**: warm cream **#ffe6bf** (p10 #f9ddb4, p90 #ffedd3); white heads #f4f1ee for a few.
  No skin-tone variety, no hair helmet. Heads are bald or wear a hat/headband; hair only as small side tufts.
  Characters are told apart by **hat + clothes + facial hair** (moustache, stubble, a straw in the mouth).
- **Head**: near circle, H/W 1.00–1.05 (slightly egg, fuller jaw), ≈0.29 of body height (3.4 head-heights tall).
  Soft shading: warm orange-tan falloff at the rim on the shadow side (×0.88), plus a thin warm rim highlight on the
  lit edge from the scene key. Dirt / stubble speckles as brown dots when the story asks for it.
- **Outline**: dark brown-plum **#1e0100–#241726**, 6 px at 1280 tall = **9 px at 1920** on the head, thicker at the bottom.
  The same ink draws arms, legs, hands, fingers, brows and mouth.
- **Torso = a garment, not a bean**: a rounded rectangle (superellipse n≈3) ~1.0 HH tall and 0.75 W wide, square
  shoulders, the top tucked under the chin. Clothing has 3–5 details: vest over shirt (two colours), short tick fringe
  across the chest, 2–3 gold buttons, belt with a round silver buckle, holster/pouch, piping lines in a lighter tint.
- **Legs**: two straight ink lines ~0.05 W thick, **1.4 HH**, slightly apart, tiny dark boots (an ink blob, no white shoes).
- **Arms**: ink lines, elbows bend, **hands with 4 thin ink fingers** that spread when gesturing (no mitten balls).
- **Faces (expression library)**: neutral = flat half-lidded eyes (lid line over a dot); shock = big **ink ring eyes
  ~0.22 W with a dot pupil**; scared = ring eyes + cyan sweat drops + teeth grid; thick short brow bars (0.08 W) that
  tilt for emotion; open mouth with a tongue; gritted-teeth grid mouth; moustache shapes as solid ink.
- **Acting**: someone always moves: arms up with spread fingers, head bob and squash every ~10 f during a line, sweat
  drops pop, the head turns toward the listener. Faces change on the key word, 0–3 f before it.
- **Ground shadow**: every character casts a long soft cool-violet shadow in the sun direction (golden hour: toward camera).

## 3. Scenes / environments (sheets 0–1260)
Five looks, each lasting 8–15 s, changing with the story beat:
1. **Noon street**: saturated blue sky #1a7cf2 → paler at the horizon, puffy white cartoon clouds with ink outlines,
   warm sand ground #a36b55–#b77a60 with tracks and pebbles, painted wooden façades (red, blue, brown) with ink lines,
   distant pink mesas in haze, utility wires across the sky. Low camera (knee height), wide angle.
2. **Golden hour backlit**: sun low behind the subjects, peach/violet sky (#7a85b1 → #c3a2b9), dust haze, **long
   shadows running toward the camera**, silhouetted riders.
3. **Warm interior (saloon)**: deep red wallpaper #602425, wood table and floor, hanging lamp pools, purple shadows,
   strong vignette, bokeh lights in the background.
4. **Teal interior (office)**: green planks, round porthole windows that frame the outside, a desk with props
   (telegraph, papers, lamp), warm lamp glow.
5. **Night**: deep saturated blue #060f5c sky, blue-lit façades, a moonlight pool on the ground, warm practical lights.
- Every set is dressed densely with story props (signs, barrels, cards, chips, plates, kettles), all with ink edges.
- DOF on almost every shot: the background is soft behind any character closer than ~6 m.

## 4. Camera, editing, transitions (seq_240, seq_618, seq_1318)
- Shots are long (8–15 s); the camera keeps moving inside a shot: slow drift and **gentle sway** (period ~20 f,
  ±1–2 % framing), push-ins on punch words, fast ease-out whips to follow a moving object (a bullet, a flying hat).
- Place changes: **8-frame crossfade** (frames 250–258, 628–636) with the camera already moving in both shots.
- **Eye-zoom wipe** (1318–1340): push into a character's pupil until the black fills the frame (20 f), then open
  on the next scene through a round shape (porthole). Use iris/portal transitions like this for a "go inside the
  head/explanation" beat.
- Super close-ups for emphasis: face fills the frame (1320), a holster or hand fills the frame (435–450).
- Effects are flat 2D sprites in 3D space: flame/energy aura around a fast character, impact rings and sparkles,
  muzzle flash, motion streaks, dust kicks and pebbles, a flying bullet, sweat drops, the dirt print of a face.

## 5. Text: captions and narration
- **Captions** are burned in on every word:
  - text centre at 70.3 % H (measured 0.702–0.706 on 6 frames), horizontally centred,
  - white heavy sans with a black outline ~4 px at 1280 tall and a short dark drop shadow,
  - ascender height ~36 px at 1280 tall,
  - 164 swaps in 56 s (2.9/s), hold median 9 f (p10 4 f, p90 16 f),
  - 1 word, or a function word plus the next word ("the street", "at noon", "his sides."), punctuation kept,
    hard swaps with no animation.
- **Narration:** 219 words in 55.9 s = **3.9 words/s**, 3.8 s of pauses in total. Hook: a 9-word paradox in 2.2 s,
  then a 3-word rule as the punch line.
- The user now wants captions in our shorts too (SCENE.md §8), and faster camera work than the reference
  (SCENE.md §5).
