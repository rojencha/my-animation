# Cartoon 3D Shorts: a Claude Code skill

Make 50–70 s vertical animated story shorts with Claude Code: hand-inked 2D cartoon characters acting inside a
colourful 3D world. Everything runs locally:
- **Picture:** three.js inside [Remotion](https://www.remotion.dev/).
- **Narration:** a local TTS model, Kokoro.
- **Music and sound effects:** synthesized in Python.

No AI video generator is involved.

It works in steps:
1. **Script (you review it).** Claude researches the facts and writes a script with a solid hook, two alternative
   hooks, sources and a beat sheet. Then it **stops for your approval** before anything else.
2. **Production.** After approval: voice and word timings, sets and cast, fast and dynamic camera, music and sound
   effects, and burned-in captions.
3. **Delivery.** A 1080x1920 MP4, checked frame by frame.

| | |
|---|---|
| ![style test stills](references/ref2/sheets/styletest_stills.jpg) | ![style test sheet](references/ref2/sheets/styletest_sheet.jpg) |
| 5 s style test: gumdrop heads, brush outlines, charisma faces | every 6th frame of the test |

## House character style: INK-PILL CAST
Every character is drawn with one library (`style/tools/cast2d.js`) to one spec (`style/STYLE_GUIDE.md`):
a broad oval head over a pill body, no nose, chunky wedge brows, a doubled ink line, a fabric texture on every outfit,
and one signature item per character. The same look carries any cast, with outfits researched for accuracy:

| | |
|---|---|
| ![house style guide](style/sheets/STYLE_GUIDE.png) | ![house cast](style/sheets/cast_sheet.png) |
| ![Japan tradition cast](style/sheets/japan_cast.png) | ![Nepal tradition cast](style/sheets/nepal_cast.png) |

A new character is one preset object; a new themed cast is one file in `style/tools/casts/`. See
[style/STYLE_GUIDE.md §10](style/STYLE_GUIDE.md) and the [cast tools README](style/tools/README.md).

## What's in this repo

| Path | What it is |
|---|---|
| `SKILL.md` | The skill Claude follows: pipeline, user rules, look values, gotchas |
| `style/` | **The house character style (wins over CAST.md):** STYLE_GUIDE.md, the drawing library, casts (Japan, Nepal), sheets and lit shot recipes |
| `CAST.md` | Older character spec (gumdrop heads); still used for acting and walk cycles |
| `SCENE.md` | Sets, light moods, grade, depth of field, **fast dynamic camera**, transitions, effects, **caption style** |
| `SCRIPTING.md` | Hook formulas, pacing (3.9–4.1 words/s), beat timing, and what you get at the script gate |
| `templates/ref2/` | **Current starting code** for a new short (characters + warm grade, from the style test) |
| `templates/bridge/` | The original world build: town, painted textures, ink pass, lens blur, grade |
| `templates/audio/` | Synthesized SFX, music, and the ducked mix with loudness targets |
| `templates/scripts/` | Stills, side-by-side sheets, shot merge, QA, `captions.py` (caption cues from word timings) |
| `templates/fonts/` | Montserrat ExtraBold for the captions (SIL Open Font License) |
| `references/` | Measured style reports (numbers, not frames) and the measuring scripts |
| `project/` | A complete Remotion project with 6 compositions (see below) |
| `examples/` | Scripts, sources, production notes, word timings and sound code of four finished shorts |

### Compositions in `project/`
| Composition | Short | Length |
|---|---|---|
| `BridgeShort` | The Bridge That Fell for a Song (the original proof) | 67 s |
| `VoiceShort` | Why Your Recorded Voice Sounds Wrong | ~55 s |
| `AlarmShort` | Why You Wake Up Just Before Your Alarm | 50 s |
| `MondayShort` | The "I'll Start Monday" Illusion | 50 s |
| `BalloonShort` | Paper Balloons Over America (first short in the ref2 look, with captions and fast camera) | 61 s |
| `StyleTestShort` | 5 s style test of the current character look | 5 s |

All are registered in `project/src/Root.tsx`, at 1080x1920, 30 fps.

## Install

### 1. The skill
Clone this repo into your Claude Code skills folder:

```bash
git clone https://github.com/<you>/cartoon-3d-short.git ~/.claude/skills/cartoon-3d-short
```

Or unzip it there and run:

```bash
bash ~/.claude/skills/cartoon-3d-short/install.sh
```

The script also sets up the Remotion project.

### 2. The Remotion project
Requires Node 18+, Python 3.10+ and ffmpeg.

```bash
cd ~/.claude/skills/cartoon-3d-short/project
npm install
npx remotion studio src/index.ts
```

### 3. Python tools (voice, timings, sound)
```bash
pip install numpy scipy soundfile kokoro-onnx faster-whisper
```

- **Kokoro voice model:** download `kokoro-v1.0.onnx` and `voices-v1.0.bin`/`voices.npz` from the kokoro-onnx releases.
- **Word timings:** `faster-whisper` provides them (any speech-to-text with word times works).

## Use
In Claude Code:

> Use the cartoon short skill and make a 50 s video on "Why cats always land on their feet".

Claude follows `SKILL.md`. Useful follow-ups:
- "make the cast and environment match the script"
- "limit to 1080p"
- "don't use the words X in the script"
- "do the stills first"

### Handy commands (inside `project/`)
Stills for a look check:

```bash
COMP=StyleTestShort node scripts/bridge-stills.mjs out/test/x_ 30,100 0.5
```

Full render:

```bash
npx remotion render src/index.ts StyleTestShort out/test.mp4 --codec h264 --crf 16
```

Use `--gl=swangle` on a machine without a GPU.

Frame-by-frame QA:

```bash
python scripts/short_qa.py out/final.mp4 out/qa out/shots.json
```

Mux the voice/music mix:

```bash
ffmpeg -i video.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k out.mp4
```

Long renders can be split into chunks with `--frames=0-374` and joined with ffmpeg concat: see
`project/scripts/render_*_1080.sh`.

## Captions
Captions are burned in like the reference:
- **Look:** one word at a time (articles and prepositions join the next word), white Montserrat ExtraBold with a
  black outline and a short drop shadow.
- **Position:** centred at 70 % of the frame height.
- **Timing:** about 3 swaps a second, hard cuts on each word.

To add them to a short:

```bash
python scripts/captions.py ../examples/start-monday src/videos/monday/captions.json
```

Then put `<Captions cues={CAPS} />` (from `src/common/Captions.tsx`) on top of the composition. `MondayShort`
already shows them.

## The look in one paragraph
- **Heads:** cream `#ffe6bf` gumdrops (broad crown, round jaw, irregular lumps), outlined with a brush stroke that is
  thin on top and heavy at the jaw.
- **Faces:** big features and heavy lids under a big forehead, with one quirk per character (a raised brow, an
  off-centre mouth) and one signature each (a walrus moustache, a headband).
- **Bodies:** short garment torsos with 3–5 details, ink-line limbs, 4-finger hands, tiny dark boots.
- **World:** warm, saturated light, a vignette, and background blur on almost every shot.
- **Camera:** long moving takes with a gentle sway, push-ins on punch words, and crossfade or fly-through transitions
  instead of cuts.

All the numbers are in `CAST.md` and `SCENE.md`.

## Notes
- **Reference footage is not included.** The style numbers were measured from reference videos that are not part of
  this repo (copyright). To study your own reference, extract its frames and run
  `references/ref2/data/measure.py`, `look.py` and `cam.py` on them, then compare with your render.
- **Big files are not included:** rendered MP4s, voice WAVs and the music stems. Re-render them from the code.
- **Disk:** every Remotion bundle copies `public/` to the temp folder. Set `REMOTION_TMP` to a big drive and clean
  `remotion-webpack-bundle-*` folders after a project.
- **Your own content:** story, characters and voice should always be your own. Use references for the look only.

## Credits and license
Based on the free skill from "How to Make Viral Animated Shorts Using Claude (Full Workflow)"
(github.com/mromidev/claude-animated-shorts). It is extended here with four new shorts, the ref2 character and
scene specs, the `templates/ref2` code and the portable project.

MIT, see `LICENSE`.

## Maintaining this skill
- **Edit here, then reinstall:** change files in this repo, then run `bash install.sh` (or `git pull` inside
  `~/.claude/skills/cartoon-3d-short` if you cloned it there). The installed copy is what Claude reads.
- **Render a cast sheet:** serve `style/` (`python3 -m http.server 8766` from `style/`) and open
  `http://127.0.0.1:8766/tools/cast.html?cast=japan` (or `nepal`, or your own `casts/<name>.js`).
- **Never commit** reference footage or frames from other channels (`.gitignore` blocks `references/frames/`, `vids/`, renders and audio).
- Log every change in [CHANGELOG.md](CHANGELOG.md).
