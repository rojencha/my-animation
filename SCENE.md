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
  blocky lettering only when the story needs a word (still no captions).
- Ground is never a flat grey: dirt with tracks, pebbles and grass tufts; floors in warm wood; streets in warm stone.
- The ink on geometry stays as in the bridge build (≈3 px near at 1080 wide, black #0b0a0c, silhouettes and creases).
- Sky dressing: 2–5 chunky white clouds with ink outlines, utility wires or rooftops crossing the frame.

## 5. Camera (`story.ts`)
- **Long takes** of 8–15 s. Inside a take the camera keeps moving:
  - a slow drift plus a **gentle sway** (sine, period 18–24 f, ±1–1.5 % framing, roll ±0.6°),
  - a push-in of 0.3–0.6 %/f on punch words,
  - ease-out whips (peak ≤36 px/f at 720p) to follow a moving object to the next subject.
- About 1 hard cut per short. Change place with an **8 f crossfade** where both shots are already moving, or with
  a move-through: follow an object, fly through a window or porthole, or **zoom into an eye**. In the eye zoom the
  pupil fills the frame over ~20 f, then the next scene opens through a round shape.
- Lens: low (knee to waist height), wide (fov 50–65° vertical), dutch tilt 4–8° on drama and falls.
- Super close-ups for punches: the face fills the frame, or a hand or prop fills the frame. Characters must be drawn
  at high resolution for these (see CAST.md §3).
- Impact kicks: flip-shake decaying over 7 f (unchanged).

## 6. Effects (flat sprites in 3D, `fx*.ts`)
Speed or energy aura (flame tongues around a body), impact ring with sparkles, motion streaks, dust kicks with
pebbles, a flying object with a short trail, sweat drops, sound-less "?" or "!" pops, a dirt imprint, light shafts.
All have ink edges and are lit or emissive to match the scene.

## 7. Check against the reference
Run `python3 -I references/ref2/data/look.py <dir with f/*.jpg>` on frames of your render (scaled to 720x1280). It
reports vignette, background sharpness, saturation and highlight/shadow tint. Targets: vignette 0.75–0.85,
bg/mid edge 0.35–0.45, saturation 0.42–0.50, warm highlights +0.15 to +0.25, shadows −0.05 to +0.05.
