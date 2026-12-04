"""Comp an expressive narration from several ElevenLabs takes, like a session engineer:
per line, pick the take that stays closest to the narrator's own register (eleven_v3 tags can jump an octave into
falsetto), then level-match every line, nudge leftover pitch drift with a formant-preserving shift, tighten pauses,
and finish with a gentle compressor + de-esser. Word times are carried through every step (captions stay in sync).

Usage: python scripts/voice_comp.py <short_dir> --takes A,B,C,D [--tempo 1.06] [--maxsil 0.22] [--gap 0.16]
         [--pause "10:0.5,15:0.4"] [--maxdev 2.0] [--lufs -23] [--force "1:C,5:D"]
  takes live in <short_dir>/voice/takes/<name>/{el.mp3, el_align.json, script.txt}
  writes voice.wav, words.json, lines.json and comp_report.md in <short_dir>/voice
"""
import argparse, json, os, re, subprocess, tempfile
import numpy as np, soundfile as sf, librosa, pyloudnorm as pyln

ap = argparse.ArgumentParser()
ap.add_argument("short_dir"); ap.add_argument("--takes", required=True)
ap.add_argument("--tempo", type=float, default=1.06); ap.add_argument("--maxsil", type=float, default=0.22)
ap.add_argument("--gap", type=float, default=0.16); ap.add_argument("--pause", default="")
ap.add_argument("--maxdev", type=float, default=2.0, help="semitones a line may sit from the narrator's median before it is shifted")
ap.add_argument("--lufs", type=float, default=-23.0); ap.add_argument("--force", default="")
a = ap.parse_args()
V = os.path.join(a.short_dir, "voice"); SR = 48000; TAG = re.compile(r"\[[^\]]*\]\s*")
TK = a.takes.split(",")
pause = {int(k): float(v) for k, v in (kv.split(":") for kv in filter(None, a.pause.split(",")))}
force = {int(k): v for k, v in (kv.split(":") for kv in filter(None, a.force.split(",")))}
meter = pyln.Meter(SR, block_size=0.2)


def words_of(al):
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
    return W


def voiced_mask(x, thresh=-40):
    hop = int(0.01 * SR); n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(rms) > thresh, hop


def f0_stats(x):
    y = librosa.resample(x, orig_sr=SR, target_sr=16000)
    f0, vf, _ = librosa.pyin(y, fmin=65, fmax=420, sr=16000, frame_length=1024, hop_length=160)
    v = f0[vf]
    return (np.median(v), np.percentile(v, 10), np.percentile(v, 90)) if len(v) > 5 else (np.nan, np.nan, np.nan)


lines = None
cand = {}   # line -> take -> dict(audio, words(rel), f0...)
for tk in TK:
    d = os.path.join(V, "takes", tk)
    raw = [l.strip() for l in open(os.path.join(d, "script.txt")) if l.strip()]
    L = [TAG.sub("", l).strip() for l in raw]
    if lines is None: lines = L
    nq = lambda l: l.replace('"', '')
    # a take may cover only some lines (a pickup): map each of its lines to the master line with the same words
    idx_map = [next(i for i, m in enumerate(lines) if nq(m) == nq(l)) for l in L]
    wav = os.path.join(d, "el.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(d, "el.mp3"), "-af", f"aresample={SR}", "-ac", "1", wav], check=True)
    x, _ = sf.read(wav)
    W = words_of(json.load(open(os.path.join(d, "el_align.json"))))
    counts = [len(l.split()) for l in L]; assert sum(counts) == len(W), f"take {tk}: word count"
    i0 = 0
    for k, c in enumerate(counts):
        li = idx_map[k]
        ws = W[i0:i0 + c]; i0 += c
        nxt = W[i0]["s"] if i0 < len(W) else len(x) / SR
        s0, s1 = max(0.0, ws[0]["s"] - 0.12), min(len(x) / SR, ws[-1]["e"] + 0.25)
        s1 = min(s1, nxt - 0.02) if i0 < len(W) else s1
        seg = x[int(s0 * SR):int(s1 * SR)]
        vm, hop = voiced_mask(seg)
        idx = np.where(vm)[0]
        if len(idx) == 0: continue
        a0, a1 = max(0, idx[0] * hop - int(0.02 * SR)), min(len(seg), (idx[-1] + 1) * hop + int(0.05 * SR))
        seg = seg[a0:a1]; off = s0 + a0 / SR
        rel = [{"w": w["w"], "s": max(0.0, w["s"] - off), "e": max(0.0, w["e"] - off)} for w in ws]
        med, p10, p90 = f0_stats(seg)
        cand.setdefault(li, {})[tk] = {"x": seg, "w": rel, "f0": med, "p10": p10, "p90": p90, "lufs": meter.integrated_loudness(seg) if len(seg) > 0.45 * SR else -30}
# the narrator's own register: median of all line medians across takes
allm = np.array([c["f0"] for L in cand.values() for c in L.values() if np.isfinite(c["f0"])])
REF = float(np.median(allm))
st = lambda f: 12 * np.log2(f / REF)
rep = [f"# Voice comp report\n\nnarrator median F0 {REF:.0f} Hz across {len(TK)} takes; target: every line within ±{a.maxdev} st, {a.lufs} LUFS per line\n",
       "| line | take | F0 dev before (st) | range (st) | shift (st) | LUFS before → after | text |", "|---|---|---|---|---|---|---|"]


def shift(x, semis):
    if abs(semis) < 0.05: return x
    with tempfile.TemporaryDirectory() as td:
        i, o = os.path.join(td, "i.wav"), os.path.join(td, "o.wav"); sf.write(i, x, SR)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", i, "-af", f"rubberband=pitch={2 ** (semis / 12):.5f}:formant=preserved:pitchq=quality", o], check=True)
        y, _ = sf.read(o)
    return y[: len(x)] if len(y) >= len(x) else np.pad(y, (0, len(x) - len(y)))


def tighten(x, ws, maxsil):
    vm, hop = voiced_mask(x, -42)
    n = len(vm); runs, i = [], 0
    while i < n:
        if not vm[i]:
            j = i
            while j < n and not vm[j]: j += 1
            runs.append((i * hop / SR, j * hop / SR)); i = j
        else: i += 1
    cuts = [(s0 + maxsil / 2, s1 - maxsil / 2) for s0, s1 in runs if s1 - s0 > maxsil and s0 > 0.05 and s1 < n * hop / SR - 0.05]
    spans, p = [], 0.0
    for c0, c1 in cuts: spans.append((p, c0)); p = c1
    spans.append((p, len(x) / SR))
    out, tm, t, fade = [], [], 0.0, int(0.005 * SR)
    for s0, s1 in spans:
        seg = x[int(s0 * SR):int(s1 * SR)].copy()
        if len(seg) > 2 * fade: seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        tm.append((s0, s1, t)); out.append(seg); t += len(seg) / SR
    def rm(ts):
        for s0, s1, o in tm:
            if ts <= s1: return o + max(0.0, ts - s0)
        return t
    return np.concatenate(out), [{"w": w["w"], "s": rm(w["s"]), "e": rm(w["e"])} for w in ws]


out, words, meta, t = [np.zeros(int(0.06 * SR))], [], [], 0.06
for li, text in enumerate(lines):
    C = cand[li]
    if li in force: tk = force[li]
    else:   # closest to the narrator's register, a small bonus for a lively range
        # closest to the register; squeaks (90th percentile more than 8 st above the narrator) cost double
        sc = lambda k: (abs(st(C[k]["f0"])) + 0.6 * max(0.0, st(C[k]["p90"]) - 8)) if np.isfinite(C[k]["f0"]) else 99
        tk = min(C, key=sc)
    c = C[tk]; dev = st(c["f0"]) if np.isfinite(c["f0"]) else 0.0
    sh = 0.0 if abs(dev) <= a.maxdev else -(dev - np.sign(dev) * a.maxdev)
    x = shift(c["x"], sh)
    x, ws = tighten(x, c["w"], a.maxsil)
    l0 = meter.integrated_loudness(x) if len(x) > 0.45 * SR else c["lufs"]
    x = x * 10 ** ((a.lufs - l0) / 20)
    rep.append(f"| {li} | {tk} | {dev:+.1f} | {12 * np.log2(c['p90'] / c['p10']):.1f} | {sh:+.1f} | {c['lufs']:.1f} → {a.lufs:.0f} | {text[:40]} |")
    for w in ws: words.append({"w": w["w"], "s": t + w["s"], "e": t + w["e"], "line": li})
    g = pause.get(li + 1, a.gap)
    out += [x, np.zeros(int(g * SR))]; t += len(x) / SR + g
y = np.concatenate(out)
for k in range(len(words) - 1): words[k]["e"] = min(words[k]["e"], words[k + 1]["s"])
# finishing chain: tempo, a gentle 3:1 compressor, de-esser, then peak to -1 dBFS
with tempfile.TemporaryDirectory() as td:
    i, o = os.path.join(td, "i.wav"), os.path.join(td, "o.wav"); sf.write(i, y, SR)
    chain = (f"atempo={a.tempo}," if a.tempo != 1.0 else "") + "acompressor=threshold=0.1:ratio=3:attack=8:release=120:makeup=1.6,deesser=i=0.4:m=0.5:f=0.5"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", i, "-af", chain, o], check=True)
    y, _ = sf.read(o)
y = y * (0.89 / np.abs(y).max())
y = np.concatenate([y, np.zeros(int(0.3 * SR))])
sf.write(os.path.join(V, "voice.wav"), y, SR, subtype="PCM_16")
words = [{"w": w["w"], "s": round(w["s"] / a.tempo, 3), "e": round(w["e"] / a.tempo, 3), "line": w["line"]} for w in words]
for i, text in enumerate(lines):
    lw = [w for w in words if w["line"] == i]
    meta.append({"line": i, "text": text, "start": lw[0]["s"], "end": lw[-1]["e"]})
json.dump(words, open(os.path.join(V, "words.json"), "w"), indent=0)
json.dump(meta, open(os.path.join(V, "lines.json"), "w"), indent=1)
open(os.path.join(V, "comp_report.md"), "w").write("\n".join(rep) + "\n")
print("\n".join(rep)); print(f"\n{len(words)} words, {len(y) / SR:.2f} s")
