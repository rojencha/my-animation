# The "I'll Start Monday" Illusion: production notes

| Step | Where | Notes |
|---|---|---|
| Facts + script | `SCRIPT.md` | 188 words, sources at the top: Wharton fresh-start effect (2014), Stanford future-self fMRI (2009), Read & van Leeuwen snack study (1998), Strava "Quitter's Day". No "Luckily / Unluckily" lines |
| Voice | `voice/voice.wav`, `voice/words.json` | Kokoro-82M (ONNX) `am_michael`, speed 1.34 → 48.0 s, 3.92 w/s; Whisper `small.en` word times, 186/188 matched (2 interpolated) |
| Picture | `src/videos/monday/` (composition `MondayShort`, 1080×1920, 30 fps, 1500 f = 50 s) | Ted's bedroom with a live wall calendar (Monday circled, torn page, clean page, Friday → next Monday); the lab re-dressed per shot (Wharton search screen + desk, the Stanford scanner, the snack table); a new university gym (treadmills, mirror wall, rack, pennants); the street by day (Future Ted, the January runners). New props apple / chocolate / dumbbell / big dumbbell, headband + stain outfit fields; effect cards in `fxmonday.ts` |
| Sound | `audio/sound.py` → `audio/mix.wav`, stems, `audio/cues.md` | Original "Starting Monday" theme (music box / glock / horn), bounce band that falls apart as the runners quit; pencil, marker squeaks, page rip, firework, scanner knocking, power-down, oofs. Music +3 dB / SFX −6 dB vs template balance; −14.8 LUFS, −1.4 dBTP |
| Render | `scripts/render_monday_1080.sh` | 1080p, software WebGL, 4 resumable chunks, then concat + mux `-map 0:v:0 -map 1:a:0` |

## Final
- `final/i_ll_start_monday_illusion_1080p.mp4`: 1080x1920, 30 fps, 1500 frames, 50.000 s, AAC 320k 48 kHz.
- Loudness -14.8 LUFS integrated, LRA 2.1, peak -1.5 dBFS. No black, white, frozen or held frames.
- QA pops: 106/240/818/1376/1440 = planned camera cuts; 90 = third plan icon settling; 1314/1316 = calendar card entering. All intended.
