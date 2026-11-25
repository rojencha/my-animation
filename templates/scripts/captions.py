"""Burned-in caption cues in the ref2 style, from a short's voice timings.

Usage: python scripts/captions.py <short_dir> <out.json>
  reads <short_dir>/voice/words.json ([{w, s, e, line}]) and <short_dir>/voice/lines.json ([{text, start, end}])
  writes [{t, s, e}] cues (seconds) for src/common/Captions.tsx

Measured on the reference (references/ref2/REPORT.md §6): one word on screen at a time (sometimes 2-3 short words),
~2.9 swaps per second, median hold 9 f (p10 4 f, p90 16 f), spoken case with the punctuation kept ("his sides."),
hard swaps on the word onset, no animation.
Grouping: a function word (FUNC: articles, prepositions, possessives, pronouns...) joins the word after it while the pair stays <= 12 characters and
both are in the same sentence; never more than 3 words; a cue never crosses a sentence end.
"""
import json, re, sys

FUNC = {"a", "an", "the", "at", "in", "on", "of", "to", "for", "by", "his", "her", "my", "your", "our", "their", "its", "and", "but", "so", "or", "no", "not", "with", "from", "into", "than"}  # articles, prepositions, possessives, conjunctions
MAX_CH = 14      # max characters of a grouped cue (single long words are allowed)
MAX_W = 3
LEAD = 1 / 30    # show the cue one frame before the word onset
GAP_HIDE = 0.35  # a pause longer than this hides the caption
TAIL = 0.12      # how long the last cue of a phrase stays after its word ends

def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())

def main(short_dir, out):
    words = json.load(open(f"{short_dir}/voice/words.json"))
    lines = json.load(open(f"{short_dir}/voice/lines.json"))
    # restore punctuation and sentence ends: walk the sentence tokens in order alongside the timed words
    toks = []
    for si, L in enumerate(lines):
        for tok in L["text"].split():
            for part in re.findall(r"[^\s-]+-?|-", tok) if "-" in tok else [tok]:
                toks.append((part, si))
    ti = 0
    items = []
    for w in words:
        key = norm(w["w"])
        while ti < len(toks) and norm(toks[ti][0]) != key and norm(toks[ti][0]).find(key) != 0:
            ti += 1
        if ti < len(toks):
            text, si = toks[ti]; ti += 1
        else:
            text, si = w["w"], -1
        items.append({"t": text, "s": w["s"], "e": w["e"], "sent": si})
    # keep hyphenated words in one cue ("forty-four.")
    merged = []
    for it in items:
        if merged and merged[-1]["t"].endswith("-"):
            merged[-1] = {"t": merged[-1]["t"] + it["t"], "s": merged[-1]["s"], "e": it["e"], "sent": merged[-1]["sent"]}
        else:
            merged.append(it)
    items = merged
    # group
    cues, i = [], 0
    while i < len(items):
        g = [items[i]]
        while (len(g) < MAX_W and i + len(g) < len(items)
               and norm(g[-1]["t"]) in FUNC and not re.search(r"[.,!?:;]$", g[-1]["t"])
               and not (norm(g[-1]["t"]) in {"he", "she", "it", "we", "they", "i", "you"} and norm(items[i + len(g)]["t"]) in {"is", "are", "was", "were", "am", "be"})
               and items[i + len(g)]["sent"] == g[0]["sent"]
               and len(" ".join(x["t"] for x in g + [items[i + len(g)]])) <= MAX_CH):
            g.append(items[i + len(g)])
        cues.append({"t": " ".join(x["t"] for x in g), "s": round(max(0, g[0]["s"] - LEAD), 3), "e": g[-1]["e"]})
        i += len(g)
    # hold each cue until the next one starts, unless there is a real pause
    for a, b in zip(cues, cues[1:]):
        a["e"] = round(b["s"] if b["s"] - a["e"] <= GAP_HIDE else a["e"] + TAIL, 3)
    cues[-1]["e"] = round(cues[-1]["e"] + 0.3, 3)
    json.dump(cues, open(out, "w"), indent=0)
    holds = sorted(round((c["e"] - c["s"]) * 30) for c in cues)
    dur = cues[-1]["e"] - cues[0]["s"]
    print(f"{len(cues)} cues, {len(cues) / dur:.2f} per s, hold median {holds[len(holds) // 2]} f, p10 {holds[len(holds) // 10]} f, p90 {holds[9 * len(holds) // 10]} f")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
