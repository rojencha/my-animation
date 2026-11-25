# Example shorts

Four finished 50–61 s shorts made with this skill. Each folder holds what is needed to rebuild it. The picture code is
in `../project/src/videos/<name>/`.

| Folder | Short | Composition | Code |
|---|---|---|---|
| `recorded-voice/` | Why Your Recorded Voice Sounds Wrong | `VoiceShort` | `project/src/videos/voice/` |
| `wake-alarm/` | Why You Wake Up Just Before Your Alarm | `AlarmShort` | `project/src/videos/alarm/` |
| `start-monday/` | The "I'll Start Monday" Illusion | `MondayShort` | `project/src/videos/monday/` |
| `balloon-bombs/` | Paper Balloons Over America (ref2 look, captions, fast camera; Kokoro speed 1.40) | `BalloonShort` | `project/src/videos/balloon/` |

Each folder contains:
- **`SCRIPT.md`:** the researched facts with sources, the script, and the visual plan.
- **`NOTES.md`:** production notes (timings, fixes, levels, QA results).
- **`tools/`:**
  - `tts.py` (Kokoro narration from the script)
  - `words.py` (word timings via speech-to-text)
  - `fixwords.py` (hand fixes)
- **`voice/*.json`:** line and word timings the picture is synced to.
- **`audio/sound.py`:** synthesizes the music and SFX and writes `mix.wav` plus the stems.

To rebuild one:
1. Recreate `voice/voice.wav`: `python tools/tts.py <model.onnx> <voices.npz> am_michael 1.34`.
2. Run `python audio/sound.py`.
3. Render the composition from `project/` and mux `audio/mix.wav` onto it.

WAVs and MP4s are not included (size).
