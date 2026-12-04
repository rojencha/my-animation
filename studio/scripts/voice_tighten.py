"""Tighten an expressive ElevenLabs take by compressing its real silences (measured in the audio, not the alignment,
which folds pauses into word times on eleven_v3), then an optional uniform tempo. Word times are remapped through the
same cut map, so captions stay in sync.

Usage: python scripts/voice_tighten.py <short_dir> [--maxsil 0.32] [--keep "Six:0.55,It's:0.5"] [--tempo 1.06]
  reads  <short_dir>/voice/el.mp3 + el_align.json + script.txt (audio tags like [whispers] are skipped)
  writes <short_dir>/voice/voice.wav (48 kHz mono), words.json, lines.json
--keep word:sec  lets the silence before a given word (first match at or after a line start) stay longer: a dramatic pause.
"""
import argparse, json, os, re, subprocess
import numpy as np, soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("short_dir"); ap.add_argument("--maxsil", type=float, default=0.32)
ap.add_argument("--keep", default=""); ap.add_argument("--tempo", type=float, default=1.0)
ap.add_argument("--thresh", type=float, default=-42.0, help="silence threshold dBFS (RMS, 20 ms)")
a = ap.parse_args()
V = os.path.join(a.short_dir, "voice"); SR = 48000
TAG = re.compile(r"\[[^\]]*\]\s*")
lines = [TAG.sub("", l).strip() for l in open(os.path.join(V, "script.txt")) if l.strip()]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(V, "el.mp3"), "-af", f"aresample={SR}", "-ac", "1", os.path.join(V, "el.wav")], check=True)
x, _ = sf.read(os.path.join(V, "el.wav"))
al = json.load(open(os.path.join(V, "el_align.json")))
W, cur, inside = [], None, False
for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
    if ch == "[": inside = True
    if inside:
        if ch == "]": inside = False
        continue
    if ch.isspace():
        if cur: W.append(cur); cur = None
        continue
    if cur is None: cur = {"w": ch, "s": s, "e": e}
    else: cur["w"] += ch; cur["e"] = e
if cur: W.append(cur)
counts = [len(l.split()) for l in lines]
assert sum(counts) == len(W), f"word count mismatch: script {sum(counts)} vs take {len(W)}"
li = []
for i, c in enumerate(counts): li += [i] * c
for w, l in zip(W, li): w["line"] = l

# silence map (20 ms RMS)
hop = int(0.02 * SR); n = len(x) // hop
rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
sil = 20 * np.log10(rms) < a.thresh
runs, i = [], 0
while i < n:
    if sil[i]:
        j = i
        while j < n and sil[j]: j += 1
        runs.append((i * hop / SR, j * hop / SR)); i = j
    else: i += 1
keep = {}
for kv in filter(None, a.keep.split(",")):
    k, v = kv.rsplit(":", 1); keep[k] = float(v)
# the allowed length of each silence: --maxsil, or longer before a --keep word
segs, t_prev = [], 0.0  # (src_start, src_end) kept audio spans
cuts = []
for s0, s1 in runs:
    allow = a.maxsil
    nxt = next((w for w in W if w["s"] >= s1 - 0.25), None)
    if nxt and nxt["w"] in keep: allow = keep.pop(nxt["w"])
    if s0 < 0.05: allow = 0.06  # lead-in
    if s1 - s0 > allow:
        c0 = s0 + allow / 2; c1 = s1 - allow / 2
        cuts.append((c0, c1))
# build output and a time map
spans, p = [], 0.0
for c0, c1 in cuts: spans.append((p, c0)); p = c1
spans.append((p, len(x) / SR))
out, fade, tmap = [], int(0.006 * SR), []
t = 0.0
for s0, s1 in spans:
    seg = x[int(s0 * SR):int(s1 * SR)].copy()
    if len(seg) > 2 * fade: seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    tmap.append((s0, s1, t)); out.append(seg); t += len(seg) / SR
y = np.concatenate(out)
def remap(ts):
    for s0, s1, o in tmap:
        if ts <= s1: return o + max(0.0, ts - s0)
    return t
tmp = os.path.join(V, "_tight.wav"); sf.write(tmp, y, SR)
if a.tempo != 1.0:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"atempo={a.tempo}", os.path.join(V, "_tempo.wav")], check=True)
    y, _ = sf.read(os.path.join(V, "_tempo.wav")); os.remove(os.path.join(V, "_tempo.wav"))
os.remove(tmp)
pk = np.abs(y).max(); y = y * (0.89 / pk if pk > 0.89 else 1)
y = np.concatenate([np.zeros(int(0.06 * SR)), y, np.zeros(int(0.3 * SR))])
sf.write(os.path.join(V, "voice.wav"), y, SR, subtype="PCM_16")
words = []
for w in W:
    s, e = remap(w["s"]) / a.tempo + 0.06, remap(w["e"]) / a.tempo + 0.06
    words.append({"w": w["w"], "s": round(s, 3), "e": round(e, 3), "line": w["line"]})
# the alignment pads word ends into the following pause: clamp each end to the next word's start
for k in range(len(words) - 1): words[k]["e"] = min(words[k]["e"], words[k + 1]["s"])
meta = []
for i, text in enumerate(lines):
    lw = [w for w in words if w["line"] == i]
    meta.append({"line": i, "text": text, "start": lw[0]["s"], "end": lw[-1]["e"]})
json.dump(words, open(os.path.join(V, "words.json"), "w"), indent=0)
json.dump(meta, open(os.path.join(V, "lines.json"), "w"), indent=1)
print(f"{len(words)} words, {len(y) / SR:.2f} s, {len(cuts)} pauses shortened, {len(words) / (len(y) / SR):.2f} words/s")
