"""Narration with ElevenLabs (the proxy injects the API key): one request for the whole script, with timestamps.
usage: python eleven.py <voice_id> <out_dir> [speed] [stability]
writes <out_dir>/el.mp3, el.wav (48 kHz mono), el_align.json (character alignment), el_words.json (word times)"""
import base64, json, os, subprocess, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE, OUT = sys.argv[1], sys.argv[2]
SPEED = float(sys.argv[3]) if len(sys.argv) > 3 else 1.1
STAB = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
os.makedirs(OUT, exist_ok=True)
lines = [l["text"] for l in json.load(open(os.path.join(HERE, "..", "voice", "lines.json")))]
text = " ".join(lines)
body = {"text": text, "model_id": "eleven_multilingual_v2",
        "voice_settings": {"stability": STAB, "similarity_boost": 0.8, "style": 0.15, "use_speaker_boost": True, "speed": SPEED}}
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
                             data=json.dumps(body).encode(), headers={"xi-api-key": "dummy", "Content-Type": "application/json"})
r = json.load(urllib.request.urlopen(req, timeout=300))
open(os.path.join(OUT, "el.mp3"), "wb").write(base64.b64decode(r["audio_base64"]))
al = r["alignment"]
json.dump(al, open(os.path.join(OUT, "el_align.json"), "w"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(OUT, "el.mp3"), "-ar", "48000", "-ac", "1", os.path.join(OUT, "el.wav")], check=True)
# characters -> words
words, cur = [], None
for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
    if ch.isspace():
        if cur: words.append(cur); cur = None
        continue
    if cur is None: cur = {"w": ch, "s": s, "e": e}
    else: cur["w"] += ch; cur["e"] = e
if cur: words.append(cur)
json.dump(words, open(os.path.join(OUT, "el_words.json"), "w"), indent=0)
print(f"{VOICE}: {len(words)} words, {words[-1]['e']:.2f} s")
