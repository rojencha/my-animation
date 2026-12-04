# Production context (read this first in every new session)

Everything a new session needs to continue making the user's cartoon shorts. Saved 2026-12-04.

## 1. Where things live
| Path (this repo) | What |
|---|---|
| `studio/` | **The Remotion production project** (copy of the container's `~/remotion-shorts`, code only: no mp4/wav). All 17 shorts' picture code (`src/videos/<name>/`), compositions (`src/Root.tsx`), scripts (`scripts/`: render, captions, ElevenLabs, QA), and per-short folders `shorts/<name>/` (SCRIPT.md, NOTES.md, voice timings, audio/sound.py, cue sheets). |
| `style/` | House character style **INK-PILL CAST**: `STYLE_GUIDE.md`, drawing library `tools/cast2d.js`, casts `tools/casts/*.js`, sheets `sheets/` (cast sheets, LINEUP.png, FABRICS.png, `model/` = one model sheet per character). |
| `style/tools/README.md` | How to render cast sheets, model sheets, lineup, fabric sheet; the wardrobe builder API. |
| `SKILL.md`, `CAST.md`, `SCENE.md`, `SCRIPTING.md` | The `cartoon-3d-short` skill (pipeline, look values, gotchas). Also installed at `~/.claude/skills/cartoon-3d-short/`. |
| `ink-pill-characters/` | Standalone character skill (older copy of `style/tools`; `style/tools` is the source of truth). |
| `templates/`, `project/`, `examples/` | Skill templates, the original example project, and early example shorts. |
| `references/` | Private style study. **Never upload, publish, name or copy the reference channel.** |

Restore the working project in a fresh container:
```bash
cp -r ~/my-animation/studio ~/remotion-shorts && cd ~/remotion-shorts && npm install
```
Kenney CC0 models go in `public/bridge/kenney/` (see `studio/README.md`). Renders, mp4s and wavs are not in git: re-create them with `scripts/render_<name>_1080.sh` and each short's `audio/sound.py`.

## 2. The user's standing rules (always apply)
- **Script gate:** research + script first, wait for approval; after approval work autonomously ("just do it").
- **Video:** vertical **1080p** (1080x1920, 30 fps), **burned-in captions**, **English only**.
- **Mix:** music **+3 dB**, SFX **−6 dB**, voice unchanged (relative to the standard mix).
- **Voice:** ElevenLabs (`eleven_v3`), one steady tone. Narrator voice in `studio/scripts/eleven_cast.py` `VOICES`. The API key is injected by the environment's proxy for `api.elevenlabs.io`; never write a key into a file.
- **Jokes are researched real facts**, with sources in SCRIPT.md.
- **Never write "luckily" or "unluckily"** in a script.
- **Commit after each step.** Push only with the user's explicit OK.
- **Characters:** one look per character, the house face for everyone, no stereotyped features (skin is only a fill colour).
- **UI elements / props** (calendars, receipts, bills, phones, UI kits): researched, non-generic, placed in the scene so they don't break the visual flow.
- **Negative moments:** never a red cross; find a creative visual.
- **Couples in one frame:** faces must never overlap.
- Keep the user's personal details private; no secrets in files.
- Never copy, name or publish the reference channel; story, characters and voice are always our own.

## 3. Shorts made so far (`studio/shorts/<folder>`, composition in `studio/src/Root.tsx`)
| Folder | Title | Composition |
|---|---|---|
| (template) | The Bridge That Fell for a Song | BridgeShort |
| recorded-voice | Why Your Recorded Voice Sounds Wrong | VoiceShort |
| wake-alarm | Why You Wake Up Just Before Your Alarm | AlarmShort |
| start-monday | The "I'll Start Monday" Illusion | MondayShort |
| balloon-bombs | Paper Balloons Over America | BalloonShort |
| cringe-memory | You Too: why your brain keeps the cringe in HD | CringeShort |
| yawn | Catching: why yawns spread | YawnShort |
| onion | Onion Attack: why we cry cutting onions | OnionShort |
| seen | Left on Seen | SeenShort |
| tickle | Tickle Robot: why you can't tickle yourself | TickleShort |
| queue | The Slow Line | QueueShort |
| hands | Lending a Hand: a partner's hand is a painkiller | HandsShort |
| lookalike | Born Alike: do couples start to look alike? | LookalikeShort |
| first-night | First Night: why you sleep badly in a new place | FirstNightShort |
| bird-test | The Bird Test | BirdTestShort |
| hug | Hug, Not a Spreadsheet (user's own script) | HugShort |
| style-test | ref2 5 s style test | StyleTestShort |

Each short's `NOTES.md` / `SCRIPT.md` has the facts, sources, timings, fixes and QA results. Don't repeat a topic.

## 4. Pipeline (short version; full detail in SKILL.md)
1. Topic + researched facts with sources → `shorts/<name>/SCRIPT.md` → **user approval**.
2. Voice: `scripts/eleven_tts.py` / `eleven_cast.py` → `voice/` + word timings (`realign_words.py`), captions `scripts/captions.py`.
3. Picture: copy the closest short in `src/videos/` (latest house-style ones: `firstnight`, `birdtest`, `hug`), set shots in `story.ts`, sets, cast cards from `style/tools/cast2d.js`.
4. Look checks (stills, side-by-sides), fix.
5. Sound: `shorts/<name>/audio/sound.py` → mix.wav at the user's levels.
6. Render `scripts/render_<name>_1080.sh`, mux audio, QA `scripts/short_qa.py`, deliver the mp4.

## 5. Character library (80 characters, 11 casts)
`style/tools/roster.js` `CASTS`: house, citylife, hug, birdtest, italy (First Night), japan, nepal, spring, summer, autumn, winter.
- Every character has a model sheet `style/sheets/model/<cast>_<name>.png` (views, palette, 18 expressions, 10 poses).
- Full lineup at one scale: `style/sheets/LINEUP.png`.
- Seasonal casts (SS26/FW26 street-style trends) are built with `style/tools/casts/wardrobe.js` (`person({...})`) and 32 fabrics in `style/tools/fabrics.js` (`FABRICS.png`). New characters: one `person()` entry.
- Expressions (`EXPRS`): neutral, cool, smug, shock, angry, sad, laugh, sleep, tired, surprised, cry, think, embarrassed, worried, determined, wink, love, disgust. There is no "happy". Poses (`POSES`): idle, walk, point, wave, cheer, shrug, think, crossed, hips, clasp.

Render sheets (serve `style/tools` first: `python3 -m http.server 8765 --bind 127.0.0.1`):
```bash
node sheet_full.js 'cast.html?cast=<key>' ../sheets/<key>_cast.png
```
```bash
node render_models.js <cast> [<cast> ...]
```
```bash
VW=2400 node sheet_full.js lineup.html ../sheets/LINEUP.png
```

## 6. Gotchas learned
- A hand drawn on the face is hidden (hands draw before the head): use the `clasp` pose, not a facepalm.
- Hair must stay above −0.27 H (the brows); long hair over the body hides the outfit: keep it shoulder length.
- Necklines/scarves drawn at the torso top hide under the chin: draw them from `top + 0.04 W` down.
- `behind` items are covered by the torso: let them stick out past the silhouette.
- Pages wait for `window.__done`; if a sheet render hangs, check the page for a JS error (e.g. an unknown expression name).
- Remotion temp bundles fill the disk: clear `remotion-webpack-bundle-*` when nothing is rendering.
- The container is ephemeral: anything not committed **and pushed** is lost when the session ends.
