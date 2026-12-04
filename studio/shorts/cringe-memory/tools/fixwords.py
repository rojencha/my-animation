"""Hand-fix pass: words Whisper stacked on the same start time get split evenly across the pair's span."""
import json
w = json.load(open("voice/words.json"))
for i in range(len(w) - 1):
    a, b = w[i], w[i + 1]
    if abs(a["s"] - b["s"]) < 0.02 and a["line"] == b["line"]:
        mid = round((a["s"] + b["e"]) / 2, 3) if len(a["w"]) >= len(b["w"]) else round(a["s"] + (b["e"] - a["s"]) * 0.4, 3)
        a["e"] = mid; b["s"] = mid; print("split", a["w"], b["w"], mid)
json.dump(w, open("voice/words.json", "w"), indent=0)
# "a.m." comes out of words.py as "a" + "m": merge it back into one word
w = json.load(open("voice/words.json"))
i = 0
while i < len(w) - 1:
    if w[i]["w"] == "a" and w[i + 1]["w"] == "m" and w[i]["line"] == w[i + 1]["line"]:
        w[i] = {"w": "a.m.", "s": w[i]["s"], "e": w[i + 1]["e"], "line": w[i]["line"]}; del w[i + 1]; print("merged a.m.")
    i += 1
json.dump(w, open("voice/words.json", "w"), indent=0)
