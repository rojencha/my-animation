"""Multi-voice dialogue with ElevenLabs eleven_v3: one request per line in that speaker's voice, several takes per line,
the take closest to the speaker's median pitch kept, long silences inside a line shortened, each line levelled to
-23 LUFS, lines joined with short gaps. Word times come from the character timestamps (no speech-to-text).

Usage: python scripts/eleven_cast.py <short_dir> [--takes 2] [--gap 0.16] [--turn 0.24] [--maxsil 0.30] [--keep 8:0.45] [--tempo 1.0] [--reuse]
  reads  <short_dir>/voice/cast.txt   lines "SPK|[tags] text" (SPK one letter, see VOICES)
  writes <short_dir>/voice/voice.wav (48 kHz mono), words.json [{w,s,e,line}], lines.json [{line,spk,text,start,end}],
         takes/<line>_<k>.mp3 + .json (raw takes, reused with --reuse)
The API key is injected by the environment's proxy for api.elevenlabs.io; the request carries a dummy value.
"""
import argparse, base64, json, os, re, subprocess, urllib.request
import numpy as np, soundfile as sf
import pyloudnorm as pyln

VOICES = {"N": "TX3LPaxmHKxFdv7VOQHJ", "M": "cgSgspJ2msm6clMCkdW9", "A": "bIHbv24MWmeRgasZH58o"}  # Liam, Jessica, Will
ap = argparse.ArgumentParser()
ap.add_argument("short_dir"); ap.add_argument("--takes", type=int, default=2)
ap.add_argument("--gap", type=float, default=0.16); ap.add_argument("--turn", type=float, default=0.24)
ap.add_argument("--maxsil", type=float, default=0.30); ap.add_argument("--keep", default="", help="line:sec keeps a longer pause inside that line")
ap.add_argument("--tempo", type=float, default=1.0); ap.add_argument("--stability", type=float, default=0.5)
ap.add_argument("--pick", default="", help="line:take overrides")
ap.add_argument("--reuse", action="store_true")
a = ap.parse_args()
V = os.path.join(a.short_dir, "voice"); T = os.path.join(V, "takes"); os.makedirs(T, exist_ok=True); SR = 48000
TAG = re.compile(r"\[[^\]]*\]\s*")
rows = [l.rstrip("\n").split("|", 1) for l in open(os.path.join(V, "cast.txt"), encoding="utf-8") if l.strip()]
keep = {int(k): float(v) for k, v in (x.split(":") for x in a.keep.split(",") if x)}
pick = {int(k): int(v) for k, v in (x.split(":") for x in a.pick.split(",") if x)}
meter = pyln.Meter(SR)


def tts(text, voice, path):
    body = {"text": text, "model_id": "eleven_v3", "voice_settings": {"stability": a.stability, "similarity_boost": 0.8}}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "dummy"), "Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=300))
    open(path + ".mp3", "wb").write(base64.b64decode(r["audio_base64"])); json.dump(r["alignment"], open(path + ".json", "w"))


def load(path):
    af = f"atempo={a.tempo}," if a.tempo != 1.0 else ""
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", path + ".mp3", "-af", f"{af}aresample={SR}", "-ac", "1", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(out, np.float32).astype(float)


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
        if cur is None: cur = {"w": ch, "s": s / a.tempo, "e": e / a.tempo}
        else: cur["w"] += ch; cur["e"] = e / a.tempo
    if cur: W.append(cur)
    return W


def f0_median(x):
    """crude autocorrelation pitch over voiced 40 ms frames"""
    fs = []
    n = int(0.04 * SR)
    for i in range(0, len(x) - n, n):
        f = x[i:i + n]
        if np.sqrt(np.mean(f ** 2)) < 0.02: continue
        c = np.correlate(f, f, "full")[n - 1:]
        lo, hi = int(SR / 400), int(SR / 70)
        k = lo + np.argmax(c[lo:hi])
        if c[k] > 0.3 * c[0]: fs.append(SR / k)
    return float(np.median(fs)) if fs else 0.0


def silences(x, thr_db=-42.0):
    """(start, end) samples of silent runs, 20 ms RMS"""
    h = int(0.02 * SR)
    rms = np.array([np.sqrt(np.mean(x[i:i + h] ** 2) + 1e-12) for i in range(0, len(x) - h, h)])
    quiet = 20 * np.log10(rms) < thr_db
    out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            out.append((i * h, j * h)); i = j
        else: i += 1
    return out


takes = []
for li, (spk, raw) in enumerate(rows):
    text = TAG.sub("", raw).strip()
    cands = []
    for k in range(a.takes):
        p = os.path.join(T, f"{li}_{k}")
        if not (a.reuse and os.path.exists(p + ".mp3")): tts(raw, VOICES[spk], p)
        x = load(p); al = json.load(open(p + ".json")); W = words_of(al)
        assert len(W) == len(text.split()), f"line {li} take {k}: {len(W)} words vs {len(text.split())}"
        cands.append({"k": k, "x": x, "W": W, "f0": f0_median(x), "dur": len(x) / SR})
    takes.append((spk, text, cands))
med = {s: np.median([c["f0"] for sp, _, cs in takes if sp == s for c in cs]) for s in VOICES}

out, words, meta, t = [np.zeros(int(0.06 * SR))], [], [], 0.06
report = ["| line | spk | take | F0 | dur | text |", "|---|---|---|---|---|---|"]
prev = None
for li, (spk, text, cands) in enumerate(takes):
    c = cands[pick[li]] if li in pick else min(cands, key=lambda c: abs(12 * np.log2(max(c["f0"], 1) / med[spk])) + 0.15 * c["dur"])
    x, W = c["x"], c["W"]
    s0, s1 = max(0, int((W[0]["s"] - 0.04) * SR)), min(len(x), int((W[-1]["e"] + 0.12) * SR))
    seg = x[s0:s1].copy()
    # shorten long silences inside the line, remapping word times through the cut map
    lim = keep.get(li, a.maxsil)
    cuts = [(s, e) for s, e in silences(seg) if (e - s) / SR > lim and s > 0 and e < len(seg)]
    pieces, tmap, pos, removed = [], [], 0, 0
    for s, e in cuts:
        cs, ce = s + int(lim / 2 * SR), e - int(lim / 2 * SR)
        pieces.append(seg[pos:cs]); removed += ce - cs; tmap.append((cs, ce, removed)); pos = ce
    pieces.append(seg[pos:]); seg = np.concatenate(pieces)

    def remap(ts):
        smp = ts * SR - s0
        for cs, ce, r in reversed(tmap):
            if smp >= ce: return (smp - r) / SR
            if smp >= cs: return (cs - (r - (ce - cs))) / SR  # inside a removed pause: snap to the cut
        return smp / SR

    f = int(0.004 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    seg *= 10 ** ((-23.0 - meter.integrated_loudness(seg)) / 20)
    if prev is not None:
        g = a.turn if spk != prev else a.gap
        out.append(np.zeros(int(g * SR))); t += g
    for w, tw in zip(W, text.split()):
        words.append({"w": tw, "s": round(t + remap(w["s"]), 3), "e": round(t + remap(w["e"]), 3), "line": li})
    meta.append({"line": li, "spk": spk, "text": text, "start": round(t + remap(W[0]["s"]), 3), "end": round(t + remap(W[-1]["e"]), 3)})
    out.append(seg); t += len(seg) / SR; prev = spk
    report.append(f"| {li} | {spk} | {c['k']} | {c['f0']:.0f} | {c['dur']:.2f} | {text[:50]} |")
out.append(np.zeros(int(0.3 * SR)))
y = np.concatenate(out); pk = np.abs(y).max(); y *= 0.89 / pk if pk > 0.89 else 1
sf.write(os.path.join(V, "voice.wav"), y, SR, subtype="PCM_16")
json.dump(words, open(os.path.join(V, "words.json"), "w"), indent=0)
json.dump(meta, open(os.path.join(V, "lines.json"), "w"), indent=1)
open(os.path.join(V, "cast_report.md"), "w").write("# Cast takes\n\n" + "\n".join(report) + "\n")
print("\n".join(report)); print(f"{len(words)} words, {len(y) / SR:.2f} s")
