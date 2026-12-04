# Why You Wake Up Just Before Your Alarm: production notes

| Step | Where | Notes |
|---|---|---|
| Facts + script | `SCRIPT.md` | 191 words, sources at the top. No "Luckily / Unluckily" lines (user request) |
| Voice | `voice/voice.wav`, `voice/words.json` | Kokoro-82M (ONNX) `am_michael`, speed 1.33 → 49.7 s, 3.84 w/s; Whisper `small.en` word times, all 191 words matched |
| Picture | `src/videos/alarm/` (composition `AlarmShort`, 1080×1920, 30 fps, 1530 f = 51 s) | New sets in `sets.ts`: night street with Mabel's bakery (doubles as the 1930s knocker-upper street in golden light), Mabel's bedroom (also the knocker-upper's room at 4 pm), the 1999 sleep lab, a live twin-bell alarm clock and the knocker-upper's pole. New light presets `night`, `dawn` (blended in shot 6 for "raising the lights"), `lab`, `room`; night grade; stars + moon. New hats (nightcap, baker's toque), apron, glasses, props (loaf, pole, pea shooter, clipboard), faces (sleep, snore, stare); effect cards in `fxalarm.ts`; cat card |
| Sound | `audio/sound.py` → `audio/mix.wav`, stems, `audio/cues.md` | Original lullaby theme (music box), lab pizzicato, 1930s oom-pah for the knocker-uppers; clock ticks, alarm bell, pole taps, peas, mew, snoring. Music +3 dB / SFX −6 dB vs template balance; −14.7 LUFS, −1.4 dBTP |
| Render | `scripts/render_alarm_1080.sh` | 1080p, software WebGL, 4 resumable chunks, then concat + mux `-map 0:v:0 -map 1:a:0` |
| Final | `final/why_you_wake_before_alarm_1080p.mp4` | 1080×1920, 30 fps, 51.0 s, 54 MB. QA: no black/white/frozen frames, no silences, −14.7 LUFS, −1.4 dBTP. Flagged "pops" at f414-418 / 481 are the planned day-dial card pop-in/out |
