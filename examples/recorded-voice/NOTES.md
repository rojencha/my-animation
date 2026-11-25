# Why Your Recorded Voice Sounds Wrong: production notes

| Step | Where | Notes |
|---|---|---|
| Facts + script | `SCRIPT.md` | 253 words, sources listed at the top |
| Voice | `voice/voice.wav`, `voice/words.json` | Kokoro-82M (ONNX), voice `am_michael`, speed 1.33 → 68.7 s, 3.68 w/s. Word times: Whisper `small.en` mapped onto the script (`tools/words.py`), stacked pairs split by hand (`tools/fixwords.py`) |
| Picture | `src/videos/voice/` (composition `VoiceShort`, 1080×1920, 30 fps, 2070 f) | Copied from the bridge template. New set `buildSquare()` + `buildBunting()` in `build.ts`; shot plan in `story.ts`; cast in `cast.ts`; effect cards in `fxvoice.ts`; new expressions `sing` / `cringe` / `smug` and a held phone in `toon.ts` |
| Sound | `audio/sound.py` → `audio/mix.wav`, stems, `audio/cues.md` | Original music-hall theme (tuba oom-pah, plucks, glockenspiel), synthesized SFX; voice unchanged, music +3 dB / SFX −6 dB vs the template balance, −3 dB duck under speech; −14.7 LUFS, −1.5 dBTP |
| Render | `scripts/render_voice_1080.sh` | 1080p by request (no 2K). Software WebGL (`--gl=swangle`), ~3 s/frame, resumable 4-chunk render, then concat + mux with `-map 0:v:0 -map 1:a:0` |

## Re-making pieces
```bash
# voice (needs the Kokoro ONNX model + voices.npz, and the Whisper model dir)
python tools/tts.py <model.onnx> <voices.npz> am_michael 1.33
python tools/words.py <whisper_dir> && python tools/fixwords.py
# sound (after any picture timing change)
python audio/sound.py
# stills (from the project root)
COMP=VoiceShort REMOTION_GL=swangle node scripts/bridge-stills.mjs out/voice/x_ 100,400 0.5
```

## Gotchas met on this short
- React 19 / fiber 9 / postprocessing 3 render black inside Remotion's ThreeCanvas: the project pins React 18 / fiber 8 / postprocessing 2.
- `--scale 1.3333` makes a 2559.94 px height that Remotion 4.0.546 rejects; use `--scale=1.3333333333333333` for 2K.
- The sight-line culler deletes any house a camera ray passes through, including the steep "up" rays of a high crane. A high crane looking down deleted the house behind Harold; keep crane ends low and look points inside the square.
- Looking toward +z, screen right is world −x (billboards and hand-held props flip sides).
- Kenney GLBs are not installed (kenney.nl blocks automated downloads). The cartoon trees and bushes are drawn in code and work without them.

## Final (1080p)
- `final/why_your_voice_sounds_wrong_1080p.mp4`: 1080x1920, 30 fps, 2070 frames, 69.0 s, H.264 CRF 16 + AAC 320k, 88 MB.
- QA (`final/qa_report.md`): no black, white or frozen frames, no silences; −14.7 LUFS, −1.5 dBTP. The flagged "pops" at 763–768, 903 and 1051–1056 are planned pop-ins (studio bubble, on-air lamp, head diagram).
