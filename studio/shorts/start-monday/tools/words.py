"""Word timings: Whisper word timestamps, mapped onto the script's own words (script spelling wins).
Usage: python tools/words.py <whisper_dir>  -> voice/words.json [{w, s, e, line}]"""
import sys, json, re, difflib
import soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
meta = json.load(open("voice/lines.json"))
ref = [(w, m["line"], i) for i, m in enumerate(meta) for w in re.findall(r"[A-Za-z0-9']+", m["text"])]
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
model = WhisperModel("small.en", device="cpu", compute_type="int8", download_root=sys.argv[1])
segs, _ = model.transcribe(resample_poly(sf.read("voice/voice.wav", dtype="float32")[0], 1, 3), word_timestamps=True, beam_size=5, initial_prompt=" ".join(m["text"] for m in meta))
hyp = [(norm(w.word), w.start, w.end) for s in segs for w in s.words]
sm = difflib.SequenceMatcher(a=[norm(r[0]) for r in ref], b=[h[0] for h in hyp], autojunk=False)
T = [None] * len(ref)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): T[a + k] = hyp[b + k][1:]
# unmatched words: interpolate inside their sentence's [start, end] from lines.json
for i, (w, line, si) in enumerate(ref):
    if T[i] is None:
        p = next((T[j][1] for j in range(i - 1, -1, -1) if T[j] and ref[j][2] == si), meta[si]["start"])
        q = next((T[j][0] for j in range(i + 1, len(ref)) if T[j] and ref[j][2] == si), meta[si]["end"])
        T[i] = (p, max(p + 0.05, q)); print("interp", w, T[i])
# clamp every word inside its own sentence window (the gaps between sentences are known silence)
out = []
for (w, line, si), (s, e) in zip(ref, T):
    s = max(s, meta[si]["start"]); e = min(max(e, s + 0.04), meta[si]["end"])
    out.append({"w": w, "s": round(s, 3), "e": round(e, 3), "line": line})
json.dump(out, open("voice/words.json", "w"), indent=0)
print(len(out), "words; matched", sum(n for *_, n in sm.get_matching_blocks()))
