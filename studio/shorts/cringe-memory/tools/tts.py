"""Narration with Kokoro-82M (ONNX). Usage: python tools/tts.py <model.onnx> <voices.npz> [voice] [speed]
Reads the spoken lines from SCRIPT.md (## Script section), synthesizes each sentence, joins with short gaps,
writes voice/voice.wav (48 kHz mono) and voice/lines.json (line start/end times)."""
import sys, re, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
model, voices = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "am_michael"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1
s = re.split(r"\n#{2,3} (?:Visual|Alternative|Beat)", open("SCRIPT.md").read().split("## Script")[1])[0]
lines = [l.strip() for l in s.splitlines() if l.strip() and not l.startswith(("**", "Hook"))]
k = Kokoro(model, voices)
GAP_LINE, GAP_SENT, LEAD = 0.12, 0.08, 0.06  # SCRIPTING.md: pauses < 0.15 s
out, meta, t = [np.zeros(int(LEAD * 24000), np.float32)], [], LEAD
for li, line in enumerate(lines):
    sents = [x.replace("A_M", "a.m.") for x in re.findall(r'[^.?!]+[.?!]+"?', line.replace("a.m.", "A_M"))] or [line]
    for si, sent in enumerate(sents):
        a, sr = k.create(sent.strip(), voice=voice, speed=speed, lang="en-us")
        nz = np.where(np.abs(a) > 0.01)[0]  # trim TTS head/tail silence
        a = a[max(0, nz[0] - 240): nz[-1] + 480]
        meta.append({"line": li, "text": sent.strip(), "start": round(t, 3), "end": round(t + len(a) / sr, 3)})
        out.append(a); t += len(a) / sr
        g = GAP_SENT if si < len(sents) - 1 else GAP_LINE
        out.append(np.zeros(int(g * sr), np.float32)); t += g
y = np.concatenate(out)
y = resample_poly(y, 2, 1).astype(np.float32)  # 24k -> 48k
y *= 10 ** (-1 / 20) / max(1e-9, np.abs(y).max())
sf.write("voice/voice.wav", y, 48000, subtype="PCM_24")
json.dump(meta, open("voice/lines.json", "w"), indent=1)
n = sum(len(re.findall(r"[A-Za-z']+", m["text"])) for m in meta)
print(f"{len(y)/48000:.2f} s, {n} words, {n/(len(y)/48000):.2f} w/s")
