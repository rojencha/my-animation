"""Re-time words.json against the real audio with faster-whisper word timestamps (eleven_v3 character timestamps drift
by up to ~0.5 s). Script words keep their spelling and line; times come from the matched recognised word; unmatched
words are interpolated between their matched neighbours inside the same line.

Usage: python scripts/realign_words.py <short_dir> [--model small.en]
  reads/writes <short_dir>/voice/words.json and lines.json (backs the old ones up as *_el.json)
"""
import argparse, difflib, glob, json, os, re, shutil
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser(); ap.add_argument("short_dir"); ap.add_argument("--model", default="small.en")
a = ap.parse_args()
V = os.path.join(a.short_dir, "voice")
W = json.load(open(os.path.join(V, "words.json"))); L = json.load(open(os.path.join(V, "lines.json")))
for n in ("words", "lines"):
    b = os.path.join(V, f"{n}_el.json")
    if not os.path.exists(b): shutil.copy(os.path.join(V, f"{n}.json"), b)
paths = glob.glob(f"/tmp/claude-0/kokoro/whisper/models--Systran--faster-whisper-{a.model}/snapshots/*") + \
        glob.glob(os.path.expanduser(f"~/.cache/huggingface/hub/models--Systran--faster-whisper-{a.model}/snapshots/*"))
model = WhisperModel(paths[0] if paths else a.model, device="cpu", compute_type="int8")
prompt = " ".join(w["w"] for w in W)
import numpy as np, soundfile as sf
x, sr = sf.read(os.path.join(V, "voice.wav"))
x16 = np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype(np.float32)
segs, _ = model.transcribe(x16, word_timestamps=True, initial_prompt=prompt[:800], beam_size=5, vad_filter=False)
R = [w for s in segs for w in s.words]
norm = lambda t: re.sub(r"[^a-z0-9]", "", t.lower().replace("’", "'"))
A = [norm(w["w"]) for w in W]; B = [norm(w.word) for w in R]
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
hit = {}
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
        for k in range(i2 - i1): hit[i1 + k] = R[j1 + k]
print(f"matched {len(hit)}/{len(W)} script words ({len(R)} recognised)")
for i, w in enumerate(W):
    if i in hit: w["s"], w["e"] = round(hit[i].start, 3), round(hit[i].end, 3)
# interpolate the rest inside their line
for i, w in enumerate(W):
    if i in hit: continue
    p = next((j for j in range(i - 1, -1, -1) if j in hit), None); n = next((j for j in range(i + 1, len(W)) if j in hit), None)
    t0 = W[p]["e"] if p is not None else w["s"]; t1 = W[n]["s"] if n is not None else w["e"]
    run = [j for j in range((p if p is not None else -1) + 1, n if n is not None else len(W))]
    k = run.index(i); d = (t1 - t0) / len(run)
    w["s"], w["e"] = round(t0 + k * d, 3), round(t0 + (k + 1) * d, 3)
    print("interpolated", w["w"], w["s"], w["e"])
for l in L:
    lw = [w for w in W if w["line"] == l["line"]]; l["start"], l["end"] = lw[0]["s"], lw[-1]["e"]
json.dump(W, open(os.path.join(V, "words.json"), "w"), indent=0); json.dump(L, open(os.path.join(V, "lines.json"), "w"), indent=1)
