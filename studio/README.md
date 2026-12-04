# remotion-shorts

Remotion project for the `cartoon-3d-short` skill (from mromidev/claude-animated-shorts).
The skill itself is installed at `~/.claude/skills/cartoon-3d-short/`.

## Layout
| Path | What |
|---|---|
| `src/Root.tsx` | Compositions. `BridgeShort` (1080x1920, 30 fps, 2025 frames) is the example; add new shorts next to it. |
| `src/videos/bridge/` | The example short's source, copied from the skill's `templates/bridge/`. Copy it to `src/videos/<name>/` for a new short. |
| `src/sandboxes/` | Isolated entry points for look passes (see the skill's `templates/sandbox_index_example.tsx`). |
| `public/bridge/kenney/` | Kenney CC0 `.glb` models (not included, see below). |
| `voice/` | `voice.wav` + `words.json` for the current short (read by `audio/mix.py`). |
| `audio/` | Synthesized SFX, music and the mix (`python audio/mix.py`). |
| `scripts/` | Stills, side-by-side sheets, QA, sandbox merge. |
| `SCRIPT_example.md` | Example script with facts and sources. |

## Setup
```bash
npm install
pip install numpy scipy pillow   # audio + QA scripts; ffmpeg must be on PATH
```

### Kenney models (optional but recommended)
The world loads these from `public/bridge/kenney/<name>.glb`. Missing ones are skipped, so the
scene renders without them, just with fewer props. Get the GLB files from Kenney's **Nature Kit** and
**Fantasy Town Kit** (kenney.nl, CC0):

tree_oak, tree_default, tree_detailed, tree_fat, tree_cone, tree-high-round, tree, plant_bushLarge,
plant_bushDetailed, plant_bush, hedge, flower_redA, flower_yellowA, flower_purpleA, grass_large, grass,
lily_large, lantern, cart, stall-red, stall-green, stall-bench, banner-red, banner-green, windmill, canoe

## Use
```bash
npm run dev                                          # Remotion Studio
node scripts/bridge-stills.mjs out/x_ 100,400 0.5    # quick stills (env COMP=<id> for another composition)
npm run render:bridge                                # final 2K render (1440x2560)
```

Stills/render environment variables:
- `REMOTION_GL` — `angle` (default, needs a GPU) or `swangle` (software WebGL, for headless Linux; ~15 s per still).
- `CHROME_PATH` — Chrome/Chromium binary; unset lets Remotion download its own headless shell.
- `REMOTION_TMP` — temp folder for bundles (each bundle copies `public/`).

## Version notes
Pinned to **React 18 + @react-three/fiber 8 + @react-three/postprocessing 2**. With React 19 / fiber 9 /
postprocessing 3 the `EffectComposer` output came out black inside Remotion's `ThreeCanvas`, so the whole
ink/lens/grade chain rendered nothing. `Bridge.tsx` was adjusted slightly so its composer children type-check
with postprocessing 2.
