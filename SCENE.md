# SCENE: how to build the sets, light and camera (target look: `references/ref2/`)

This is the spec for `build.ts` / `paint.ts` / `world.ts` / `lights.ts` / `grade.ts` / `lensblur.ts` / `story.ts`. It
replaces the matching rules in SKILL.md where they disagree. Numbers come from `references/ref2/REPORT.md` and were
measured with the same scripts on our Monday short. Design each short's sets for its own story. Never rebuild the
reference's town, saloon or office.

## 1. Plan the sets around light changes
- Use 3–5 sets per short, each held 8–15 s. Change the **light mood with the story beat**, not only the place:
  noon (setup) → golden backlight (escalation) → warm interior (the "why") → night blue or a single lamp (the twist).
- Each set needs: one hero background object that says where we are (a shop front, a scanner, a bed and window),
  dense story props at mid distance, and one foreground framing prop (a post, a door frame, a lamp) in ~1/3 of shots.

## 2. Light presets (`lights.ts` / `LOOK`)
| preset | sky / walls | key | shadows | notes |
|---|---|---|---|---|
| noon | sky top **#1a7cf2** → horizon ~#8fc3ff, puffy white clouds with ink edges | warm white, highlight R−B ≈ +0.20 | neutral-warm, not blue (B−R ≈ 0) | ground colours carry the warmth (sand #a36b55–#b77a60, wood, brick) |
| golden backlit | peach→violet **#c3a2b9 / #7a85b1**, sun disc low behind the subjects | orange from behind | long shadows toward the camera, violet | dust haze, lens glow, rim light on every character |
| warm interior | deep red/brown walls **#602425**, wood | hanging lamps (pools, bloom) | purple/brown, deep | strong vignette, bokeh lights in the background |
| teal interior | green/teal planks, round or arched windows | warm desk lamp + cool window light | teal | windows frame the outside (a second scene seen through them) |
| night | sky **#060f5c**, façades blue | moon from above + warm practical lights | deep blue | a moonlight pool on the ground; heads go #9fb0e8 |
Our old `day` preset (blue shade lift, cool shadows) reads too cold and flat next to this: drop the shade lift to
[.02,.02,.04] and warm the key to about [1.62,1.48,1.26].

## 3. Grade and lens (`grade.ts`, `lensblur.ts`, `dofAt`)
- **Saturation**: target a frame mean of **0.45** (ours was 0.375). Raise `uSat` to ~1.18 and push albedos.
- **Vignette**: corners at **0.82×** the centre luma by day, 0.6× in interiors and at night. Ours had none
  (corners came out brighter). Use a radial multiply in grade.ts, `1 - k*smoothstep(0.45, 1.0, r)`, k = 0.25 by day,
  0.45 at night and indoors.
- **DOF on almost every shot with a character within 6 m**. Background edge energy should be about **0.4×** the
  subject zone (ours was 0.54). cInf at 1080 wide: medium shot 14–18 px, close-up 18–24 px, wide shots 4–6 px
  (never fully sharp unless it is an aerial).
- Bloom on lamps, the sun disc and magic/energy effects only (threshold 1.0).
- Optional atmospheric haze toward the horizon (distant hills in pink/violet).

## 4. World build (`build.ts`, `paint.ts`)
- Painted textures with visible plank and brick lines, wear, posters without real text, and signs with simple
  blocky lettering only when the story needs a word (captions are separate, SCENE.md §8).
- Ground is never a flat grey: dirt with tracks, pebbles and grass tufts; floors in warm wood; streets in warm stone.
- The ink on geometry stays as in the bridge build (≈3 px near at 1080 wide, black #0b0a0c, silhouettes and creases).
- Sky dressing: 2–5 chunky white clouds with ink outlines, utility wires or rooftops crossing the frame.

## 5. Camera: FAST and DYNAMIC (user rule, 2026-11-25; replaces the reference's slow long takes)
The picture must keep pace with a 4 words/s voice and captions that change about 3 times a second.
- **Change the framing every 1.5–2.5 s** (20–30 framings in a 50 s short), always on a word. Each sentence gets at
  least one new framing. A cut, a whip or a snap zoom counts as a change; a slow push does not.
- **Never static.** Every hold pushes 0.4–0.8 %/f, or drifts or orbits. The gentle sway (period 18–24 f,
  ±1–1.5 %) stays on top.
- **Snap zoom on punch words:** +15–30 % scale (fov down) in 4–6 f with an ease-out, landing 0–2 f before the
  word, then a slow creep.
- **Whip pans** between subjects or places: 6–8 f, peak ≤ 60 px/f at 720p, ease-out, a flip kick on landing.
  - Optional: a 3-tap directional blur in post while the angular speed is high.
- **Orbits:** 20–40° around a character over 1–2 s on reveals. Low angles (knee height) for power, high angles for
  defeat. Dutch tilt 6–12° on panic, falls and twists.
- **Glides are short:** 8–14 f smootherstep (not 18–40). Hard cuts are fine on beat changes (3–8 per short).
- **Place changes:**
  - follow-the-object whips,
  - fly-through windows or portholes,
  - eye-zoom wipes (push into a pupil over ~12 f, open on the next scene through a round shape),
  - or a 6 f crossfade.
- **Super close-ups** (a face, a hand, a prop filling the frame) on every reveal. Characters are drawn at high
  resolution for these (CAST.md).
- **Impact kicks** (a flip-shake decaying over 7 f) on every hit, drop and reveal sound.
- **Budget check per short:**
  - framings ≥ 20,
  - average framing length ≤ 2.5 s,
  - no camera-static span ≥ 12 f (QA "frozen"),
  - snap zooms ≥ 5,
  - whips/orbits ≥ 4.

## 6. Effects (flat sprites in 3D, `fx*.ts`)
Speed or energy aura (flame tongues around a body), impact ring with sparkles, motion streaks, dust kicks with
pebbles, a flying object with a short trail, sweat drops, sound-less "?" or "!" pops, a dirt imprint, light shafts.
All have ink edges and are lit or emissive to match the scene.

## 7. Check against the reference
Run `python3 -I references/ref2/data/look.py <dir with f/*.jpg>` on frames of your render (scaled to 720x1280). It
reports vignette, background sharpness, saturation and highlight/shadow tint. Targets: vignette 0.75–0.85,
bg/mid edge 0.35–0.45, saturation 0.42–0.50, warm highlights +0.15 to +0.25, shadows −0.05 to +0.05.

## 8. Captions (burned in, reference style; measured in `references/ref2/REPORT.md` §5)
- **Position:** text centre at **70.3 % of the frame height**, horizontally centred, one line. Hold that line in
  every shot; frame shots so faces and key props stay clear of the band 66–75 % H, or lift the action above it.
- **Look:**
  - heavy rounded sans (**Montserrat ExtraBold 800**, bundled at `public/fonts/`, OFL),
  - white fill, a **black outline ~6 px** at 1080x1920 (`-webkit-text-stroke` 12 px with `paint-order: stroke fill`),
  - a short dark drop shadow (3, 5 px, 55 %),
  - font size **74 px** at 1920 tall (ascender height ≈ 54 px).
- **Text:** spoken case with the punctuation kept ("his sides.", "Eddie."). Mostly one word at a time.
  Articles, prepositions, possessives and conjunctions join the next word ("a plan.", "at the start"); max 3 words
  and 14 characters; a cue never crosses a sentence end.
- **Timing:** hard swaps on the word onset (1 frame early), no pop or fade. About **3 swaps per second**, median hold
  8–9 f. The cue holds until the next one, or hides 0.12 s after the word when there is a pause over 0.35 s.
- **Code:** `scripts/captions.py <short_dir> <out.json>` (from `voice/words.json` + `voice/lines.json`), then
  `src/common/Captions.tsx` as the last layer of the composition.
