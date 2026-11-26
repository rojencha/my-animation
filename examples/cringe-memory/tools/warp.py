"""Fit a natural-speed ElevenLabs take to the locked picture with a smooth time-warp (no voice speed-up).

Each script line is cut from the take and placed after the previous one (min gap GAP); the line keeps its old
offset while there is room and gives back the delay where the old cut had slack (picture at most 1.15x faster).
Anchors (old time -> new time) at every line start and at each punch word drive a monotone cubic warp, so the
picture's reactions still land on their words. Picture (Cringe.tsx) and sound (audio/sound.py) read the warp table.

usage: python warp.py <el_dir> [tempo]   (tempo: uniform atempo on the whole take, e.g. 1.07)
writes voice/voice.wav, words.json, lines.json (Kokoro versions kept as *_kokoro.*) and voice/warp.json
"""
import json, os, re, shutil, sys
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HERE, "..", "voice")
EL = sys.argv[1]; TEMPO = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0; SR = 48000; FPS = 30; OLD_TOTAL = 1830; GAP = 0.14; MAXSPD = 1.15
PUNCH = [(2, "wrong"), (5, "too"), (6, "eating"), (7, "off"), (10, "seahorse"), (10, "save"), (13, "worse"), (17, "weird"),
         (22, "true"), (26, "four"), (29, "you")]
for n in ("voice.wav", "words.json", "lines.json", "captions.json"):
    k = os.path.join(V, n.replace(".", "_kokoro.", 1))
    if not os.path.exists(k): shutil.copy(os.path.join(V, n), k)
lines = json.load(open(os.path.join(V, "lines_kokoro.json")))
oldw = json.load(open(os.path.join(V, "words_kokoro.json")))
W = json.load(open(os.path.join(EL, "el_words.json")))
take, sr = sf.read(os.path.join(EL, "el.wav")); assert sr == SR
if TEMPO != 1.0:
    import subprocess
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(EL, "el.wav"), "-af", f"atempo={TEMPO}", os.path.join(EL, "el_t.wav")], check=True)
    take, _ = sf.read(os.path.join(EL, "el_t.wav"))
    W = [{**w, "s": w["s"] / TEMPO, "e": w["e"] / TEMPO} for w in W]
# old word -> line by time (the Kokoro words.json line numbers drift after the merged "a.m.")
starts = [l["start"] for l in lines] + [1e9]
for w in oldw: w["line"] = max(i for i in range(len(lines)) if w["s"] >= starts[i] - 0.05)
counts = [len(l["text"].split()) for l in lines]
assert sum(counts) == len(W), (sum(counts), len(W))
norm = lambda w: re.sub(r"[^a-z']", "", w.lower())

segs, words, newlines, anchors = [], [], [], [(0.0, 0.0)]
i0, prev_end, prev_old, prev_new = 0, 0.0, 0.0, 0.0
for li, (l, c) in enumerate(zip(lines, counts)):
    ws = W[i0:i0 + c]; i0 += c
    a, b = max(0.0, ws[0]["s"] - 0.03), ws[-1]["e"] + 0.07
    t_old = l["start"]
    keep = prev_new + (t_old - prev_old)                       # same offset as before
    catch = max(prev_new + (t_old - prev_old) / MAXSPD, t_old)  # give delay back, never earlier than the old cut
    t_new = max(prev_end + GAP, min(keep, max(catch, prev_end + GAP)))
    if li == 0: t_new = t_old
    segs.append((t_new, take[int(a * SR):int(b * SR)]))
    for w in ws: words.append({"w": w["w"], "s": round(t_new + w["s"] - a, 3), "e": round(t_new + w["e"] - a, 3), "line": li})
    newlines.append({**l, "start": round(t_new + ws[0]["s"] - a, 3), "end": round(t_new + ws[-1]["e"] - a, 3)})
    anchors.append((t_old, t_new))
    prev_end, prev_old, prev_new = t_new + (b - a), t_old, t_new
# punch-word anchors: old word onset -> new word onset
for li, tok in PUNCH:
    ow = [w for w in oldw if w["line"] == li and norm(w["w"]) == tok]
    nw = [w for w in words if w["line"] == li and norm(w["w"]) == tok]
    if ow and nw: anchors.append((ow[-1]["s"] if tok == "you" else ow[0]["s"], nw[-1]["s"] if tok == "you" else nw[0]["s"]))
    else: print("no anchor for", li, tok)
old_end = OLD_TOTAL / FPS
new_end = max(old_end + (anchors[-1][1] - anchors[-1][0]), prev_end + 1.0)
anchors.append((old_end, new_end))
anchors = sorted(set(anchors))
xo = np.array([a for a, _ in anchors]); yn = np.array([b for _, b in anchors])
assert np.all(np.diff(yn) > 0), "anchors not monotone"

def pchip(x, y, xq):  # Fritsch-Carlson monotone cubic
    h = np.diff(x); d = np.diff(y) / h; m = np.zeros_like(y)
    for k in range(1, len(x) - 1):
        if d[k - 1] * d[k] > 0:
            w1, w2 = 2 * h[k] + h[k - 1], h[k] + 2 * h[k - 1]; m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k])
    m[0], m[-1] = d[0], d[-1]
    k = np.clip(np.searchsorted(x, xq) - 1, 0, len(h) - 1); t = (xq - x[k]) / h[k]
    h00, h10, h01, h11 = 2*t**3 - 3*t**2 + 1, t**3 - 2*t**2 + t, -2*t**3 + 3*t**2, t**3 - t**2
    return h00 * y[k] + h10 * h[k] * m[k] + h01 * y[k + 1] + h11 * h[k] * m[k + 1]

NEW_TOTAL = int(round(new_end * FPS))
fine = np.linspace(0, old_end, OLD_TOTAL * 20 + 1)
newt = pchip(xo, yn, fine)
assert np.all(np.diff(newt) > 0)
old_of_new = np.interp(np.arange(NEW_TOTAL) / FPS, newt, fine) * FPS  # fractional old frame per new frame
spd = np.diff(old_of_new)
print(f"new total {NEW_TOTAL} f ({NEW_TOTAL / FPS:.2f} s); picture speed min {spd.min():.2f} max {spd.max():.2f}")
json.dump({"total": NEW_TOTAL, "oldTotal": OLD_TOTAL, "old": [round(v, 3) for v in old_of_new], "anchors": anchors}, open(os.path.join(V, "warp.json"), "w"))

out = np.zeros(NEW_TOTAL * SR // FPS)
fade = int(0.004 * SR)
for t, s in segs:
    s = s.copy(); s[:fade] *= np.linspace(0, 1, fade); s[-fade:] *= np.linspace(1, 0, fade)
    k = int(t * SR); out[k:k + len(s)] += s[:len(out) - k]
peak = np.abs(out).max(); out *= 0.89 / peak if peak > 0.89 else 1
sf.write(os.path.join(V, "voice.wav"), out, SR, subtype="PCM_16")
json.dump(words, open(os.path.join(V, "words.json"), "w"), indent=0)
json.dump(newlines, open(os.path.join(V, "lines.json"), "w"), indent=1)
for (a, b) in anchors: print(f"  old {a:6.2f} -> new {b:6.2f}  (+{b - a:4.2f})")
