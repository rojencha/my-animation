"""Hand-fix pass: words Whisper stacked on the same start time get split evenly across the pair's span."""
import json
w = json.load(open("voice/words.json"))
for i in range(len(w) - 1):
    a, b = w[i], w[i + 1]
    if abs(a["s"] - b["s"]) < 0.02 and a["line"] == b["line"]:
        mid = round((a["s"] + b["e"]) / 2, 3) if len(a["w"]) >= len(b["w"]) else round(a["s"] + (b["e"] - a["s"]) * 0.4, 3)
        a["e"] = mid; b["s"] = mid; print("split", a["w"], b["w"], mid)
json.dump(w, open("voice/words.json", "w"), indent=0)
