---
name: cartoon-3d-short
description: Make a ~50-70 s vertical cartoon story short ("2D ink-pill characters in a colourful 3D world": hand-inked 2D character cards, painted 3D sets, depth of field, fast gliding cameras, narration, burned-in captions, synthesized SFX + music), rendered with three.js inside Remotion, and design premium characters in the house INK-PILL CAST style (style/STYLE_GUIDE.md), including whole themed casts of 10+ characters with matching outfits (proven: Japan and Nepal tradition casts). Use when the user asks for a cartoon story short, a video "like the bridge video" or "in that cartoon 3D style", a history/science short with cartoon characters, a character sheet, a cast of characters for a script, or says "use the cartoon short skill".
---

# Cartoon 3D story short (three.js + Remotion)

Proven example: **The Bridge That Fell for a Song**. It is an original 67 s short about the 1831 Broughton bridge and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of your Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Script, voice and sound: `~/bridge-short/`.
- Style research: `references/`.

The style reference is a channel studied privately (`references/`: STYLE_BIBLE.md, reports/*.md, frames/).
- Those videos are private study material. Never upload, publish or send them.
- Never copy their scripts, characters or shots. Story, characters and voice are always OUR OWN.
- Never say the channel's name in a voice-over or description.

**House character style (2026-12-03): `style/STYLE_GUIDE.md`, the user's own "ink-pill" cast. Read it and
look at `style/sheets/STYLE_GUIDE.png` before designing ANY character. It wins over `CAST.md` and every older
character number below.**
- Draw characters with `style/tools/cast2d.js` (`figure`, `litCard`, the presets maya/dev/nani/leo, `FACES`):
  - lollipop silhouette: head h/w 0.84 overlapping a 0.66 W pill torso;
  - wedge brows, no nose, `cool` idle face;
  - fabric texture + rounded shading + a cross element on every torso;
  - one head signature per character;
  - lit per shot (multiply ambient + overlay key + rim, never tone-mapped).
- Stage shots with the four recipes in STYLE_GUIDE §8 and do the one-on-one still check (§9) before rendering.

**Earlier style target (2026-11-25): the user's uploaded reference, studied frame by frame in `references/ref2/`.**
- Read **`CAST.md`** (character construction, faces, costumes, acting) and **`SCENE.md`** (sets, light presets,
  grade, DOF, camera, transitions, effects) before step 4. Where they disagree with older numbers below, they win.
- Biggest changes from the bridge/Monday look:
  - Characters: cream heads `#ffe6bf` for everyone, no hair helmets (hats instead), garment torsos with
    3–5 details, 4-finger ink hands, ring-eye expressions.
  - Picture: +20 % saturation, warm highlights, a vignette, DOF on nearly every shot.
  - Camera: **fast and dynamic** (user rule, SCENE.md §5): a new framing every 1.5–2.5 s, snap zooms on
    punch words, whips, orbits.
  - Burned-in captions in the reference's style (SCENE.md §8).
- **Start new shorts from `templates/ref2/`** (the 5 s style test, 2026-11-25). It is the Monday code plus:
  - lumpy gumdrop heads with a hand-inked `brushRing` outline,
  - charisma faces (heavy lids, rounded brow bars, per-character quirks, ring eyes, sweat drops),
  - garment torsos with vest, fringe and buckle, 4-finger ink hands,
  - bowler and headband hats,
  - the warm, saturated day light with a vignette.

  `templates/bridge/` remains the reference for the world build.
- The ref2 frames are private study material like the rest of `references/`.

## Work in steps (user rule, 2026-11-25)
1. **Script gate.** Research the facts, then write `SCRIPT.md` by `SCRIPTING.md`:
   - facts and sources,
   - the script, word count and estimated length,
   - two alternative hooks,
   - a beat sheet.

   Show it to the user and **STOP**. Do not generate the voice, build sets or render until the user approves the
   script or sends edits. Apply the edits and show it again if they changed the text.
2. **After approval,** carry on with the next steps: voice, picture, sound, render. Commit after each step and
   tell the user briefly what is done. If the user asks to review another step (for example stills), stop there too.
3. Deliver the final MP4 with captions.

User rules that apply:
- **Burned-in captions ON**, in the reference style (SCENE.md §8). Generate them with
  `python scripts/captions.py <short_dir> src/videos/<name>/captions.json` and render with `src/common/Captions.tsx`.
  No other text labels in the picture.
- English only.
- Voice: one steady tone.
- Jokes are researched real facts.
- Standard mix: music +3 dB, SFX -6 dB, voice unchanged.
- Final export 1080x1920 (`--scale 1`); the user limited renders to 1080p (2K only if asked).
- Opus max verifies every check.
- Save after every step.
- After the script is approved, work through the remaining steps without asking at every step (still save after each).
- Do not use the words "luckily" / "unluckily" in scripts (user rule).

## Pipeline
1. **Topic and facts.** Pick one surprising true story with a physical cause and effect (it should be visual), plus a simple everyday analogy that explains it.
   - Write the facts with their source at the top of `SCRIPT.md`.
2. **Script** by **`SCRIPTING.md`**: a solid hook in ≤ 2.5 s, ~3.75 words/s (ElevenLabs, ~220 words per 60 s), 45–60 s, one new picture per
   sentence, a turn every 8–10 s. **Then stop for the user's review** (see "Work in steps").
   The older bridge beat formula below still works as a skeleton, but the hook and pacing rules in SCRIPTING.md win:
   - **Hook:** the absurd fact in one line ("Seventy-four soldiers knocked down an iron bridge just by walking across it.").
   - **Setting:** year, place, pride.
   - **Action:** escalation over three or four beats, each a little bigger.
   - **Snap:** the moment it breaks.
   - **Deadpan double line:** two short flat lines that undercut each other (never "luckily / unluckily").
   - **Explanation:** one physics idea through an everyday analogy (the kid on a swing).
   - **Consequence:** the rule it created.
   - **Callback twist:** the ending.
   - Never describe on screen what the viewer already sees.
3. **Voice: ElevenLabs** (user rule, 2026-11-26). Put the approved script, one sentence per line, in
   `<short_dir>/voice/script.txt` and run `python scripts/eleven_tts.py <short_dir>`: one request for the whole script
   (steady tone), word times straight from the API's character alignment, pauses trimmed to 0.14 s.
   - Default voice Liam (`TX3LPaxmHKxFdv7VOQHJ`) at speed 1.2, stability 0.6; pick another premade voice only when the
     script's tone clearly needs it (list: `GET /v1/voices`). The key comes from the environment's proxy, never a file.
   - Natural pace is ~3.75 words/s: **a 60 s short holds ~220 words** (≤ 240 with `--tempo 1.07`). Never speed a line
     past ~1.1x to fit a picture: re-time the picture instead.
   - Voice comes BEFORE the shot plan, so every frame constant is timed to the final read. Retrofitting a new voice onto
     a finished picture: `shorts/cringe-memory/tools/warp.py` (smooth story->output frame warp anchored on line starts
     and punch words; the composition and sound.py read `voice/warp.json`).
   - Then build the caption cues: `python scripts/captions.py <short_dir> src/videos/<name>/captions.json`, and mount
     `<Captions cues={CAPS} />` as the last layer of the composition (above flashes and crossfades).
   - Put them in the project folder, e.g. `~/bridge-short/voice/`.
   - Hand-fix the word timings. Everything is timed to words.json.
4. **Shot plan** in `story.ts` (camera, transitions and light moods per `SCENE.md`; cast per `CAST.md`): copy `templates/bridge/` (the final bridge source, same as `src/videos/bridge/` of your Remotion project) to `src/videos/<name>/`, register a new composition next to `BridgeShort` in `src/Root.tsx`, and rename it.
   - **Ref2-style shorts: start from `project/src/videos/cringe/`** (latest: `looks.ts` model sheet, no sway, kicks only
     on scripted jolts, time-warp hook). The balloon folder still has the old `swayCam`; do not copy it.
   - `SHOTS`: id, a/b frames, light day/golden, crowd mode, `tau` story time.
   - `XFADE`: crossfades at place/time changes.
   - `FLASH_AT`: a white flash after the hook.
   - `CAMS`: per-shot keys `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`.
   - `KICKS`: impact flip-shakes **only where the script itself is a jolt** (an alarm goes off, a crash, a slam): 0-2
     per short. Punch words get snap zooms or cuts, not shakes (user note 2026-11-26: shakes on every beat read as jitter).
   - **No hand-held sway / float on any shot** (the old `swayCam` wobble is banned). Holds creep with a smooth push-in.
   - `DOF`/`dofAt`: lens blur per beat.
   - `FOREGROUND`: near framing props.
   - Every visual reaction lands 0-3 frames before its word.
5. **World.**
   - `lights.ts`: LIGHTS plus the LOOK sky/river/cloud palette per light.
   - `shade.ts`: two-tone shading and `untone()`.
   - `build.ts`: town, houses and Kenney CC0 kit props, recoloured, with sight-line culling of anything blocking a camera.
   - `paint.ts`: HD Canvas2D painted textures with seams painted in as dark tints.
   - `world.ts`: sky shader, fog = horizon colour, river, per-frame posing, sun frozen per shot and camera-relative.
6. **Characters.** Keep every recurring character identical across shots (user note 2026-11-26):
   - One model sheet file (`looks.ts`): outfit + **one head/face seed per PERSON** (child and adult versions of the same
     person share the seed and hair; a change of clothes keeps the face, moustache, tie).
   - Give each main character a colour and silhouette no one else in the cast has (the dad must not read as the hero).
   - Photos, posters, thought bubbles and screens draw the **same `bodyFront` models**, never separate doodles.
   - Look-check: a contact sheet of every shot each character appears in, side by side, before the render.
   - `toon.ts`: the Canvas2D `Pen` drawing API, 600x1000 design canvas, soles at y = 975, bean heads, stick limbs, plum variable-width outline, face library.
   - `cast.ts`: camera-facing billboards, crowds, effect cards, blinks, walk cycles. All billboards go on the `NOINK` layer.
   - `cardshade.ts`: cards lit by the scene light, no emissive.
7. **Post** (`Bridge.tsx` + `ink.ts` + `lensblur.ts` + `grade.ts`).
   - Composer order: ink → lens pre → lens main → bloom → NEUTRAL tone map → grade (MSAA 4).
   - Every pixel parameter scales with output height / 1920.
8. **Sound** (`~/bridge-short/audio/`: timeline.py, sfx_gen.py, sfx.py, music.py, instruments.py, dsp.py, mix.py).
   - Event table → synthesized SFX plus an original score ducked under the voice.
   - Output: mix.wav (48 kHz, exact length), stems and cues.md.
   - Lock the picture's time constants before the sound is made. Any later timing change means re-running the sound.
9. **Look checks.** Run `node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5`.
   - Set `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx` to render a sandbox copy.
   - Make side-by-sides against reference frames with `python scripts/sbs_sheet.py out.jpg --ours ... --ref ...`.
   - Send them to an Opus max verifier: 1-3 images, a ≤200-word verdict.
10. **Final render.**
    - `npx remotion render src/index.ts <Comp> out/<name>/video.mp4 --codec h264 --crf 16 --scale 1.3333`
    - Mux with `-map 0:v:0 -map 1:a:0` (Remotion writes a silent audio track).
    - QA: `python scripts/short_qa.py final.mp4 out/<name>/qa shots.json` checks every frame for black, white, frozen and pop frames, plus loudness and sheets.
    - Fix anything it finds, then run a deep Opus audit.
11. **Deliver.** SendUserFile the final mp4, update memory, write notes.

## Final look values (bridge after 4 verifier rounds; all in `templates/bridge/`)
Start every new short from `templates/bridge/` (copy to `src/videos/<name>/`): the look lives in these values, the
story lives in story.ts / build.ts layout / cast.ts roles. Opus max scores at the end: colour day 7, golden 5-6,
lighting 5-6, ink 6, textures 5-6, characters 7, depth 6-7, composition 6-7 (from 5/3/4/5/4/7/4/6 at the start).
- **Light presets** (`lights.ts`, sun camera-relative and frozen per shot):
  - day: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11] (cool tint ONLY in shade), sky
    top #3e7fd2 → horizon #b8d0ec, fog = horizon, 25→300 m, uSat 1.08, ~15 % blue haze past 60 m.
  - golden: az 6 / el 7 (backlit low sun), key toward #FFB36B ×1.5, violet-blue shade (facade ≈ #444380), sky
    #ffc47c → #8a6f8a, peach fog only past 50 m, sun disc #ffcf9e + bloom, contact blobs + real card shadows.
- **Albedos** (`paint.ts`/`build.ts`): muted brick / cream / ochre / terracotta houses with plinth, cornice, sills,
  hoods, door step, chimney + pot, heights 7 / 8.4 / 9.8 m; warm grey/beige stone (saturation −35 % from "storybook");
  ochre wood deck C* ~51-58 with near-black seams; iron dark and desaturated. Never lemon, never lavender lit faces.
- **Ink** (`ink.ts`): #030303, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080x1920, creases ×0.8 from 35°, depth
  jumps from 1 %, fog tint 0.3 only far; character cards on layer `NOINK` (they carry their own plum ink).
- **Lens** (`lensblur.ts` + `dofAt` in story.ts): cInf px at 1080: hook/river CU 15-16, close-ups 12-14, MS 10-12,
  park 7, golden sway 5, wides/aerials 0. Focus on the eyes of the front row.
- **Post** (`Bridge.tsx`): ink → lens pre → lens main → bloom (thr 1.0, int .5, 6 levels, radius .6) → NEUTRAL tone
  map → grade; MSAA 4. Film grain exists but is OFF (reference measures no grain; it quadruples the file size).
- **Characters** (`toon.ts`/`cast.ts`/`cardshade.ts`): bean heads h/w .94, plum ink #241726, eyes .26 W apart, no blush,
  14 expressions; adults 3.5 head-heights; walk bob 5 %, lean 1-7°, planted 0.8 m stride; blinks 0.5-2.3 s; tight
  contact shadow ~.5 under the feet + sun-direction tail by day; golden rim inner only (never an offset outer copy).
- **Camera** (`story.ts`): cuts on big jumps, smootherstep glides 18-40 f, every hold creeps (no static hold ≥4 f),
  flip kicks decaying over 7 f only on a scripted jolt (0-2 per short), 4-4.6° rolls, foreground props (`FOREGROUND`) in ~1/3 of shots.

## Look targets (measured from the reference; see references/reports/)
> **Superseded where they conflict** by `references/ref2/REPORT.md` → `CAST.md` / `SCENE.md`:
> - **Characters:** cream heads H/W ~1.0, a rounded-rectangle garment torso, 4-finger ink hands.
> - **Colour:** frame saturation ~0.45, vignette corners 0.82×, warm highlights.
> - **Depth:** DOF on almost every shot, with the background at ~0.4× the subject edge energy.
> - **Camera:** FAST and DYNAMIC per SCENE.md §5: a new framing every 1.5–2.5 s, snap zooms, whips, orbits,
>   8–14 f glides, with a gentle sway on top. The slower glide and push numbers below are out of date.
- **Ink:**
  - World lines: about 3 px at 1080 wide, near-black #0b0a0c, nearly constant with distance. Silhouettes, depth jumps and normal creases only. No line on wall/floor joins or the horizon. Character cards are never outlined by the world ink.
  - Character ink: dark plum #201628-#2f1d28, thicker on the bottom/shadow side.
- **Colour:**
  - Day median luma ~.57. Non-ink p5 ~.23 (no crushed blacks). Lit chroma C* p90 ~55. Day sky top ~#5e93d9, horizon 1.28x brighter.
  - Golden: peach horizon #ffd08a, violet-blue shadows (never brown), backlit sun.
- **Depth:**
  - DOF on about 1/3 of screen time (CU, MS, inserts), cInf 10-16 px at 1080, focus on the eyes. Establishing and wide shots stay sharp.
  - Fog = horizon colour, 25→420 m day, 20→360 m golden.
  - Bloom only on HDR emissives: threshold 1.0.
- **Camera:**
  - Hard cuts on big jumps. Everything else is a smootherstep glide of 18-40 f, peak ≤ 25 px/f at 720p.
  - Every hold pushes in 0.15-0.35 %/f, with 0.6 %/f on punch words.
  - Rolls of 4-5°.
  - No hand-held float. Impact shakes flip sign every frame and decay over 7 f, and only on a scripted jolt (0-2 per short).
- **Characters:**
  - About 3.5 head-heights tall, legs 1.4 HH.
  - Stick limbs about 0.055 of head width, ink-dot hands.
  - Bean head (h/w ~0.93, narrower chin, pointier crown).
  - No blush or eye highlights. Faces at brightness ~.93.
  - Walk bob 3-7 %, lean 1-7°, planted feet.
  - Blinks every 0.5-2.3 s, lasting 4 f.

## Look-match loop (how the bridge look was reached; reuse for any "make it look like X" pass)
1. **Measure the reference first.** One analysis agent per topic (motion, depth, textures, characters, lighting, outlines, grade), each writing numbers, not adjectives, to `references/reports/<topic>.md`. Shared brief: `compare/CONTEXT.md`. Reports are the source of truth for every agent after.
2. **Sandboxes, one owner per file.** Copy the project folder to `src/videos/<name>_{cam,world,mat,char,post}` with entries `src/sandboxes/<n>/index.tsx` (same `index.tsx` as main, only the import path changed). Ownership used for the bridge:
   - cam: story.ts (camera keys, cuts, kicks, DOF table, foreground props)
   - world: world.ts, lights.ts, shade.ts, grade.ts (sun, sky, fog, river, colour, grade)
   - mat: paint.ts, build.ts (painted textures, buildings, props)
   - char: toon.ts, cast.ts, cardshade.ts (character drawing, posing, card lighting, fx cards)
   - post: ink.ts, Bridge.tsx, lensblur.ts (outline pass, composer, lens blur, bloom)
   Agents only edit their own files in their own sandbox and render stills with `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx node scripts/bridge-stills.mjs out/<name>/<n>/x_ <frames> 0.5`.
3. **Merge** with `python scripts/bridge_merge.py [cam,world,mat,char,post]` (backs main up to `backup/bridge_<time>/`, copies owned files only). Then `npx tsc --noEmit` (filter to the project folder), then **re-sync every sandbox from main** (`cp -f src/videos/<name>/* src/videos/<name>_<n>/`) before the next round.
4. **Verify** with a fresh Opus max agent: side-by-side sheets (`python scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`), score each area out of 10 (colour day / golden, lighting, ink, textures, characters, depth, composition) plus a numbered fix list with frame numbers. Map each fix to the file owner and resume that owner's agent with SendMessage (keeps its context). Bridge scores: round 1 5/3/4/5/4/7/4/6 → round 2 5/4/5/6/4/7/6/6 → round 3 see notes.
5. Contracts between owners live in exported constants (e.g. `NOINK` layer from ink.ts, `dofAt`/`FOREGROUND` from story.ts, `LIGHTS`/`LOOK` from lights.ts). Changing a contract means telling every owner that reads it.

## Gotchas
- Kenney nature-kit materials are teal: recolour them by material name in build.ts.
- Cameras end up inside houses: the sight-line culler in build.ts/world.ts removes anything blocking any camera ray.
- Ink in the same merged effect pass as DOF gets overwritten. Ink must be its own pass before the blur.
- Pixel-sized post parameters must scale with resolution: stills are at 0.5, the final at 1.333. R3F clamps dpr to ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- **Disk:** every Remotion bundle copies `public/` (~1.3 GB) into `the temp folder\remotion-webpack-bundle-*` and never deletes it. 60+ GB filled the system drive during the bridge passes and a render died with ENOSPC. Always render with `export TEMP='<big drive>/remotion-tmp' TMP='<big drive>/remotion-tmp'` (bridge-stills.mjs sets it itself) and ask the user before deleting old bundle folders in the shared the temp folder (auto mode blocks the sweep). <big drive>/remotion-tmp fills too (~500 folders / 110 GB after the 4 bridge rounds): when a project is finished and nothing is rendering, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders there.
- In JS strings write `"<big drive>/remotion-tmp"`, never `"<big drive>\remotion-tmp"` (`\r` becomes a carriage return).
- Remotion writes a silent audio track: mux with `-map 0:v:0 -map 1:a:0`.
- **Sets share one world, so keep their ground planes apart.** Every set sits at y = D0 at its own x. A huge plane at D0 (an
  ocean, a cloud sea) that reaches under another set z-fights with that set's floor: in the balloon short the sky's
  5 km ocean ran under the command room, the power plant and the forest, and their floors flickered blue in the final
  render (stills at 0.5 hid it). Keep big planes ≥ 300 m from every other set's x range and 0.3–0.5 m below D0, and
  run `short_qa.py` on the render: z-fight shows as clusters of unplanned POPS inside one shot. Fix, then re-render only
  the hit shots (`project/scripts/render_balloon_fix.sh`) and splice them in with one crf 16 re-encode.
- Sub-agents can't write report files in this harness: ask them for a ≤150-word final message and save it yourself to `out/<name>/<n>/REPORT.md`.
- Scratch `.ts` files inside `out/` break `tsc`: name them `.txt`.
- 2K renders run ~4 fps (≈10 min for 67 s). Stills at 0.5 take 3-8 s each after a ~40 s bundle.
- Film grain at 2.5 % made the 2K file 910 MB instead of ~250 MB and will turn to mush on YouTube; the reference has none. Keep it off.

## Readability traps the verifier caught (check every new prop/shot for these)
- **A swing drawn as one rope that disappears behind the kid reads as a HANGING.** Always two ropes to a wide plank
  with the kid between them (`swingKid` in toon.ts), and a frame whose legs clear the arc (A-frame at each end).
- Props or flotsam closer than ~2 m to a lens become huge cut-off blobs at the frame edge. When a camera moves, re-check
  every prop near its new position (the river cameras moved into the floating hats).
- A foreground bush cut by the frame edge reads as a "green ball"; a foreground prop must be recognisable or gone.
- Flags: red + yellow star/diamond reads as Vietnam's. Use a period-correct flag (St George's cross for England 1831).
- Painted signs lit by a side sun go grey-blue and unreadable: give the sign face an unlit material.
- Golden rim light done as an offset outer copy turns every hat into a picture frame: inner rim only, head/torso only.
- Balcony/railing rails at chest height through characters: put the lens ~2.5 m up so rails cross legs, not torsos.
- Flat holds read as freezes in QA (frozen span ≥12 f): every hold needs a creeping push-in.
