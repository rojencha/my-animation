"""Narration with ElevenLabs: one request for the whole script (steady tone across lines), character timestamps turned
into word times (no speech-to-text needed), long pauses trimmed so the read is tight.

Usage: python scripts/eleven_tts.py <short_dir> [--voice ID] [--speed 1.2] [--stability 0.6] [--gap 0.14] [--tempo 1.0]
  reads  <short_dir>/voice/script.txt   one caption-friendly sentence per line (the approved script, verbatim)
  writes <short_dir>/voice/voice.wav (48 kHz mono), words.json [{w, s, e, line}], lines.json [{line, text, start, end}],
         el.mp3 + el_align.json (the raw take, for re-cuts without spending characters again)
Then: python scripts/captions.py <short_dir> src/videos/<name>/captions.json

The API key is never in this file: the cloud environment's proxy injects it for api.elevenlabs.io (header xi-api-key),
so the request carries a dummy value. Elsewhere, export ELEVENLABS_API_KEY.
Default voice: Liam (TX3LPaxmHKxFdv7VOQHJ, "energetic social media creator") at speed 1.2, stability 0.6: a quick,
wry, steady narrator. Measured pace with pauses trimmed to 0.14 s: ~3.75 words/s, so 60 s holds ~220 words (~240 with --tempo 1.07).
A uniform --tempo up to ~1.07 (ffmpeg atempo) is inaudible; past ~1.12 it starts to sound rushed.
"""
import argparse, base64, json, os, re, subprocess, urllib.request
import numpy as np, soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("short_dir"); ap.add_argument("--voice", default="TX3LPaxmHKxFdv7VOQHJ")
ap.add_argument("--speed", type=float, default=1.2); ap.add_argument("--stability", type=float, default=0.6)
ap.add_argument("--gap", type=float, default=0.14); ap.add_argument("--maxpause", type=float, default=0.0, help="shorten pauses inside a line to this (s); 0 = keep"); ap.add_argument("--tempo", type=float, default=1.0)
ap.add_argument("--model", default="eleven_multilingual_v2"); ap.add_argument("--reuse", action="store_true", help="re-cut el.mp3 without a new request")
a = ap.parse_args()
V = os.path.join(a.short_dir, "voice"); SR = 48000
raw = [l.strip() for l in open(os.path.join(V, "script.txt")) if l.strip()]
# eleven_v3 audio tags like [whispers] or [flat, bored] are sent to the model but are not words: strip them for counts/captions
TAG = re.compile(r"\[[^\]]*\]\s*")
lines = [TAG.sub("", l).strip() for l in raw]
mp3, alj = os.path.join(V, "el.mp3"), os.path.join(V, "el_align.json")
if not a.reuse:
    body = {"text": " ".join(raw), "model_id": a.model,
            "voice_settings": ({"stability": a.stability, "similarity_boost": 0.8} if "v3" in a.model else {"stability": a.stability, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True, "speed": a.speed})}
    key = os.environ.get("ELEVENLABS_API_KEY", "dummy")
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{a.voice}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": key, "Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=300))
    open(mp3, "wb").write(base64.b64decode(r["audio_base64"])); json.dump(r["alignment"], open(alj, "w"))
al = json.load(open(alj))
af = f"atempo={a.tempo}," if a.tempo != 1.0 else ""
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", f"{af}aresample={SR}", "-ac", "1", os.path.join(V, "el.wav")], check=True)
take, _ = sf.read(os.path.join(V, "el.wav"))
W, cur = [], None  # characters -> words
inside = False
for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
    if ch == "[": inside = True
    if inside:
        if ch == "]": inside = False
        continue
    if ch.isspace():
        if cur: W.append(cur); cur = None
        continue
    if cur is None: cur = {"w": ch, "s": s / a.tempo, "e": e / a.tempo}
    else: cur["w"] += ch; cur["e"] = e / a.tempo
if cur: W.append(cur)
counts = [len(l.split()) for l in lines]
assert sum(counts) == len(W), f"word count mismatch: script {sum(counts)} vs take {len(W)}"
out, words, meta, t, i0, fade = [], [], [], 0.06, 0, int(0.004 * SR)
out.append(np.zeros(int(t * SR)))
for li, (text, c) in enumerate(zip(lines, counts)):
    ws = W[i0:i0 + c]; i0 += c
    # cut the line into runs of words; a pause inside the line longer than --maxpause is shortened to it
    runs, cur = [], [ws[0]]
    for w in ws[1:]:
        if a.maxpause > 0 and w["s"] - cur[-1]["e"] > a.maxpause: runs.append(cur); cur = [w]
        else: cur.append(w)
    runs.append(cur)
    t_line = t
    for ri, run in enumerate(runs):
        s0, s1 = max(0.0, run[0]["s"] - 0.03), run[-1]["e"] + (0.07 if ri == len(runs) - 1 else 0.03)
        seg = take[int(s0 * SR):int(s1 * SR)].copy(); seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        for w in run: words.append({"w": w["w"], "s": round(t + w["s"] - s0, 3), "e": round(t + w["e"] - s0, 3), "line": li})
        pause = a.gap if ri == len(runs) - 1 else a.maxpause - 0.06
        out += [seg, np.zeros(int(pause * SR))]; t += len(seg) / SR + pause
    lw = [w for w in words if w["line"] == li]
    meta.append({"line": li, "text": text, "start": lw[0]["s"], "end": lw[-1]["e"]})

x = np.concatenate(out); pk = np.abs(x).max(); x *= 0.89 / pk if pk > 0.89 else 1
sf.write(os.path.join(V, "voice.wav"), x, SR, subtype="PCM_16")
json.dump(words, open(os.path.join(V, "words.json"), "w"), indent=0)
json.dump(meta, open(os.path.join(V, "lines.json"), "w"), indent=1)
print(f"{len(words)} words, {len(x) / SR:.2f} s, {len(words) / (len(x) / SR):.2f} words/s")
