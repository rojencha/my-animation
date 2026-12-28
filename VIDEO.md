# VIDEO.md: make another video that looks like ours

The one file to follow for every new short. The master look is **`BalloonShort`** ("Paper Balloons Over America",
`project/src/videos/balloon/`). A new video changes the **story**, never the **look**.

If another file disagrees with this one, this one wins. More detail: `SCRIPTING.md` (writing), `CAST.md` (characters),
`SCENE.md` (sets, camera), `SKILL.md` (gotchas).

## How to ask for a video
Paste this to Claude and fill in the brackets:

> Follow VIDEO.md and make a new short about **[topic]**.
> Tone: **[funny / serious / mysterious]**. Must include: **[facts or scenes, or "nothing special"]**.
> Show me the script first and wait for my OK.

## 1. What never changes
| Part | Fixed value |
|---|---|
| Format | 1080x1920, 30 fps, 45–60 s, H.264 crf 16, AAC 320k |
| Style | Flat 2D ink-outlined cartoon characters inside a colourful 3D world |
| Heads | Cream `#ffe6bf` for everyone; lumpy gumdrop shape, never a perfect circle; no two alike |
| Ink | Plum `#241726` on characters (thin on top, heavy at the jaw); near-black lines on the world |
| Bodies | About 3.4 heads tall, garment torso with 3–5 details, thin ink limbs, 4-finger hands, tiny dark boots |
| Faces | Deadpan "meh" by default; big shock and fear faces saved for the key word |
| Identity | One strong signature per character: a hat, moustache, visor, headband or tool |
| Colour | Saturated and warm, with darkened corners |
| Focus | Character sharp, background blurred; wide shots only slightly soft |
| Camera | New framing every 1.5–2.5 s, snap zooms on punch words, tilted angles, a constant gentle sway, never still |
| Captions | White Montserrat ExtraBold 74 px, black outline, centred at 70.3 % height, 1–3 words, hard swaps |
| Voice | Kokoro `am_michael`, speed 1.40, about 4 words/s, one steady tone |
| Sound | Original synthesized music and effects. Music −10 LU and effects −12 LU against the voice; about −14.5 LUFS, peak at or below −1 dBTP |
| Ending | Ends on the payoff line, then a short fade to black. No "like and subscribe" |

**Do not edit these files in a new video.** They are the look:
`ink.ts`, `lensblur.ts`, `grade.ts`, `lights.ts`, `shade.ts`, `cardshade.ts`, `paint.ts` and
`src/common/Captions.tsx`. In `toon.ts`, only add new hats, props or expressions; leave the head, outline and face code alone.

## 2. What changes every time
| Part | Where |
|---|---|
| Story, facts, jokes | `examples/<slug>/SCRIPT.md` |
| Shots, camera moves, blur per shot, kicks | `story.ts` |
| Characters, costumes, acting | `cast.ts` |
| Places and hero props | a new `sets_<slug>.ts`, posed from `world.ts` |
| Story effects | a new `fx<slug>.ts` |
| Music theme and sound cues | `examples/<slug>/audio/sound.py` |

Story, characters and scenes are always our own. Never reuse the balloon short's, and never copy another channel's.

### Pick a light for each scene
Use 3–5 places and change the light when the story turns.

| Light in `story.ts` | Feels like | Use it for |
|---|---|---|
| `day` | bright blue sky | setup, action, explanation |
| `dawn` | purple and orange | opening, anticipation |
| `room` | warm sunlit interior | people, offices, workshops |
| `lab` | cool, even interior | science, officials, deadpan |
| `night` | deep blue | danger, secrets, the final twist |
| `golden` | low orange sun | endings, emotion |

## 3. The script
| Beat | Time | Job |
|---|---|---|
| Hook + punch | 0–4 s | The strangest true fact in 7–12 words, then a 2–5 word punch |
| Setup | 4–12 s | Who, where, what is at stake |
| Escalation | 12–28 s | 3–4 beats, each bigger |
| Pivot | ~28 s | "Here's the clever part." |
| Explanation | 28–42 s | One idea, shown visually |
| Payoff | 42–50 s | The last line twists back on the hook |

- 180–240 words, no sentence over 18 words, one new picture per sentence.
- Every fact has a source. Leave out anything that can't be verified.
- No "did you know", no filler, and never the words "luckily" or "unluckily".
- Real victims are shown small and respectfully: no gore, no blast, no jokes.

`SCRIPT.md` must contain, in this order: `## Facts`, `## Script`, `### Alternative hooks` (two), `## Beat sheet`.
Put one spoken line per row under `## Script`. The voice tool reads that section and skips rows starting with `Hook` or `**`.

**STOP here. Show the script and wait for approval.** No voice, sets or rendering before that.

## 4. Make it
Run every block from the repo root. Replace `mystory` / `MyStory` in all of them.

**Once per machine** (Node 18+, Python 3.10+, ffmpeg):

```bash
(cd project && npm ci) && pip install numpy scipy soundfile pillow kokoro-onnx faster-whisper
```

```bash
mkdir -p ~/models && cd ~/models && for f in kokoro-v1.0.onnx voices-v1.0.bin; do curl -fLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f; done
```

**Step 1. Start the short's folder,** then write its `SCRIPT.md`:

```bash
mkdir -p examples/mystory/{voice,audio} && cp -r examples/balloon-bombs/tools examples/mystory/ && cp examples/balloon-bombs/audio/sound.py examples/mystory/audio/
```

**Step 2. Voice and word timings** (after approval). Aim for 3.9–4.1 words/s:

```bash
(cd examples/mystory && python3 tools/tts.py ~/models/kokoro-v1.0.onnx ~/models/voices-v1.0.bin am_michael 1.40 && python3 tools/words.py ~/models/whisper && python3 tools/fixwords.py)
```

**Step 3. Copy the master video and register it:**

```bash
(cd project && cp -r src/videos/balloon src/videos/mystory && mv src/videos/mystory/Balloon.tsx src/videos/mystory/MyStory.tsx && sed -i 's/BalloonShort/MyStoryShort/g; s/BALLOON_FRAMES/MYSTORY_FRAMES/g' src/videos/mystory/MyStory.tsx)
```

Then in `project/src/Root.tsx`, copy the two `BalloonShort` lines (import and `<Composition>`) and rename them.

**Step 4. Captions:**

```bash
python3 project/scripts/captions.py examples/mystory project/src/videos/mystory/captions.json
```

**Step 5. Picture.** Set `TOTAL` in `story.ts` to the last word's end x 30, plus about 40 frames. Rewrite `SHOTS`,
`CAMS`, `DOF`, `KICKS`, `XFADE` and `balloonAt`, then the cast and sets, all timed to `words.json`. Remove what is left
of the balloon story. Reactions land 0–3 frames before their word.

Check types, then look at a still from every shot:

```bash
(cd project && npx tsc --noEmit && COMP=MyStoryShort node scripts/bridge-stills.mjs out/mystory/x_ 30,150,400 0.5)
```

No GPU, or a cloud session: put `REMOTION_GL=swangle` before `node`. In a cloud session also add
`CHROME_PATH=/opt/pw-browsers/chromium`.

**Step 6. Sound.** Do this only once the timing is final. In `sound.py`, set `TOTAL` to match `story.ts`, and write
new music and cues. `PYTHONPATH` is required, or it fails with "No module named 'dsp'":

```bash
PYTHONPATH=templates/audio python3 examples/mystory/audio/sound.py
```

**Step 7. Render, add the sound, check every frame:**

```bash
(cd project && npx remotion render src/index.ts MyStoryShort out/mystory/video.mp4 --codec h264 --crf 16 --pixel-format yuv420p)
```

```bash
ffmpeg -i project/out/mystory/video.mp4 -i examples/mystory/audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k project/out/mystory/final.mp4
```

```bash
python3 project/scripts/short_qa.py project/out/mystory/final.mp4 project/out/mystory/qa
```

No GPU: add `--gl=swangle --concurrency=1 --timeout=300000` to the render (cloud session: also
`--browser-executable=/opt/pw-browsers/chromium`). It is slow, so render in resumable chunks: copy
`project/scripts/render_balloon_1080.sh`, change the name, output folder and frame ranges, then join the parts with ffmpeg concat.

## 5. Does it match? Check before delivering
Compare your stills side by side with `BalloonShort` stills (for example frames 60, 146, 455, 933, 1099, 1600).

- [ ] Placed next to the balloon short, it looks like the same series
- [ ] Cream lumpy heads, uneven ink outline, one clear signature per character
- [ ] Background is blurred behind characters; corners are darker
- [ ] At least 20 framings, 5 snap zooms and 4 whips or orbits
- [ ] Captions match the voice, and no face or key prop sits behind them (66–75 % of the height)
- [ ] At least 3 different lights
- [ ] Nothing from the balloon story is left in the picture or sound
- [ ] QA: 1080x1920, 30 fps, no unplanned black, white or frozen frames; every "pop" is a planned cut, snap or whip
- [ ] Loudness −14 to −15 LUFS, peak at or below −1 dBTP
- [ ] Every fact in the script has a source

Then send `final.mp4`, write `examples/mystory/NOTES.md`, and commit the code. Videos and WAVs are not committed.

## 6. Changing the look on purpose
Change it here **and** in the balloon code together, so the next video inherits it. Otherwise the series drifts.
