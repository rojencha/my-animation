"""Sound for "You Too": an original sly score, synthesized SFX, and the mix.

Run from shorts/cringe-memory:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Everything is synthesized with the template's own
instruments (remotion-shorts/audio: dsp.py, instruments.py, sfx_gen.py); times are frames of the picture
(src/videos/cringe/story.ts), so any picture timing change means running this again.

Mix rule (user standard): voice unchanged, music +3 dB, SFX -6 dB, relative to the template's balance
(music bed ~10 LU under the voice, SFX events ~6 LU under it), then the whole mix to -14 LUFS, <= -1 dBTP.
"""
import os, sys, json
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHORT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(SHORT, "..", "..", "audio"))
from dsp import SR, ns, tt, rng, lp, hp, bp, peq, colored, smooth_noise, fades, pan, st, place, widen, dbg, integrated, momentary_max, true_peak, read_wav, write_wav, make_ir, convolve_st  # noqa: E402
import instruments as I  # noqa: E402
import sfx_gen as G  # noqa: E402

import json as _json
import numpy as _np
# cue frames below are STORY frames (the locked picture); the narration time-warp (voice/warp.json, tools/warp.py)
# maps them to output time, so music and SFX stay on their picture beats with the natural-pace ElevenLabs voice
FPS, TOTAL = 30, 1830
_W = _json.load(open(os.path.join(SHORT, "voice", "warp.json")))
_OLD = _np.array(_W["old"])
DUR = _W["total"] / FPS
N = ns(DUR)
fr = lambda f: float(_np.interp(f, _OLD, _np.arange(len(_OLD)))) / FPS if f < _OLD[-1] else (len(_OLD) - 1 + (f - _OLD[-1])) / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 120.0
Q = 60.0 / BPM
BAR = 4 * Q
F = I.m2f
CHORD = {"Am": (57, 60, 64), "F": (53, 57, 60), "C": (60, 64, 67), "G": (55, 59, 62), "Dm": (50, 53, 57), "E7": (52, 56, 59, 62), "Em": (52, 55, 59),
         "Bb": (58, 62, 65), "A7": (57, 61, 64, 67), "Gm": (55, 58, 62), "Fmaj7": (53, 57, 60, 64)}
ROOT = {"Am": 33, "F": 29, "C": 36, "G": 31, "Dm": 38, "E7": 40, "Em": 40, "Bb": 34, "A7": 33, "Gm": 31, "Fmaj7": 29}
PROG = ["Dm", "Bb", "Gm", "A7"]
WARM = ["F", "Dm", "Bb", "C"]
TENSE = ["Dm", "Gm", "A7", "Dm"]
# our theme, "You Too": a sly tiptoe figure that trips over itself (beats from the phrase start)
PH = [
    [(0, 74, .5), (.5, 77, .5), (1, 76, .5), (1.5, 74, .5), (2, 73, 1), (3, 69, .5), (3.5, 70, .5), (4, 73, .5), (4.5, 76, .5), (5, 74, 1), (6, 69, 2)],
    [(0, 77, .5), (.5, 81, .5), (1, 79, .5), (1.5, 77, .5), (2, 76, 1), (3, 74, 1), (4, 72, .5), (4.5, 74, .5), (5, 76, 1), (6, 77, 2)],
    [(0, 69, 1), (1, 74, 1), (2, 72, 1), (3, 70, 1), (4, 69, 2), (6, 65, 2)],
]


class Band:
    def __init__(self):
        self.tracks = {k: np.zeros((2, N)) for k in ["bass", "chords", "melody", "drums", "pad", "fx"]}
        self.r = rng(4471)

    def add(self, k, x, t, gain=1.0, p=0.0):
        x = np.asarray(x, float)
        if t >= DUR or t < 0: return
        place(self.tracks[k], pan(x, p) if x.ndim == 1 else x, t, gain)

    def pizz(self, t0, bars, prog=PROG, vel=0.55, until=None, drums=True, walk=False):
        """busy pizzicato: bass on 1 and 3 (walking quarters if walk), chord plucks on the off-beats, brushes"""
        for b in range(bars):
            c = prog[b % len(prog)]; tb = t0 + b * BAR
            for k in range(8):
                tq = tb + k * Q / 2
                if until is not None and tq >= until: return
                if k % 2 == 0 and (walk or k in (0, 4)):
                    m = ROOT[c] + 12 + ([0, 3, 7, 5][k // 2] if walk else (0 if k == 0 else 7))
                    self.add("bass", I.pluck(F(m), vel * 0.9, self.r, dur=0.45, bright=0.35), tq, 1.0, -0.1)
                if k % 2 == 1:
                    for m in CHORD[c]: self.add("chords", I.pluck(F(m + 12), vel * 0.35, self.r, dur=0.25, bright=0.7), tq, 0.6, 0.25)
                if drums and k % 2 == 1: self.add("drums", I.brush(vel * 0.45, self.r, 0.2), tq, 0.5, 0.15)

    def tune(self, t0, phrases, vel=0.55, inst="glock", transpose=0, until=None, slow=1.0):
        for i, ph in enumerate(phrases):
            tp = t0 + i * 2 * BAR * slow
            for (b, m, d) in PH[ph]:
                ts = tp + b * Q * slow
                if until is not None and ts >= until: return
                if inst == "box": x = I.musicbox(F(m + transpose), vel, self.r, dur=max(0.9, d * Q * slow * 1.8))
                elif inst == "glock": x = I.glock(F(m + transpose), vel, self.r, dur=max(0.6, d * Q * 1.6))
                else: x = I.vibes(F(m + transpose), vel, self.r, dur=max(0.8, d * Q * slow * 2))
                self.add("melody", x, ts, 1.0, 0.1)

    def pads(self, t0, bars, vel=0.3, prog=PROG, until=None, warm=900.0, slow=1.0):
        for i in range(bars):
            tb = t0 + i * BAR * slow
            if until is not None and tb >= until: return
            self.add("pad", st(I.pad([F(m) for m in CHORD[prog[i % len(prog)]]], BAR * slow, vel, self.r, att=0.5, rel=0.9, warm=warm)), tb, 0.8)


def build_music():
    B = Band()
    # 0 - 5.5 s 2 a.m.: a lonely music box over a night pad; hard stop + a sour stab on "wrong" (f 149)
    B.pads(0.0, 3, 0.26, prog=["Dm", "Bb", "Dm"], until=fr(146), warm=700)
    B.tune(0.3, [2], vel=0.42, inst="box", until=fr(140))
    for m in (62, 63, 68): B.add("melody", I.brass(F(m), 0.35, 0.55, B.r, kind="horn"), fr(148), 0.6)
    cue(0.0, "music: night pad + music box; sour horn stab on \"wrong\" (f 148)")
    # 5.5 - 8.6 s the restaurant: sly walking pizzicato + vibes theme; dead stop under "You too" (f 255)
    B.pizz(fr(164), 4, prog=WARM, vel=0.5, until=fr(254), walk=True)
    B.tune(fr(166), [0], vel=0.45, inst="vibes", until=fr(252))
    cue(fr(254), "music: dead stop before \"You too\" (the awkward silence)")
    # 9.6 s "not eating": a sad tuba drop
    B.add("bass", I.brass(F(38), 0.9, 0.7, B.r, kind="tuba", fall=-4.0), fr(290), 0.9)
    # 10 - 10.5 s the eye-zoom: cymbal swell
    B.add("fx", I.cymbal(0.45, B.r, 1.4, bright=0.8), fr(300), 0.7)
    # 10.5 - 14.8 s the alarm: tense minor pizzicato, timpani on the slam (f 374)
    B.pizz(fr(318), 4, prog=TENSE, vel=0.55, until=fr(443), drums=True)
    B.add("bass", I.timpani(F(26), 1.0, B.r, 2.0), fr(374), 1.0)
    for m in (50, 57, 62): B.add("melody", I.brass(F(m), 0.4, 0.8, B.r, kind="horn"), fr(374), 0.6)
    cue(fr(318), "music: alarm, tense pizzicato; timpani + horn hit on the button (f 374)")
    # 14.8 - 17.6 s noradrenaline: racing glock arpeggios over pads
    B.pads(fr(443), 2, 0.3, prog=["Dm", "A7"], until=fr(529), warm=1600)
    for k in range(int(fr(86) / (Q / 4))): B.add("melody", I.glock(F([74, 77, 81, 86, 81, 77][k % 6] + (k // 12)), 0.28, B.r, 0.4), fr(443) + k * Q / 4, 0.7, 0.3 * np.sin(k))
    cue(fr(443), "music: noradrenaline flood, racing glock")
    # 17.6 - 21 s the seahorse: playful theme on vibes; horn chord + cymbal on "save" (f 610)
    B.pizz(fr(529), 3, prog=WARM, vel=0.45, until=fr(604))
    B.tune(fr(531), [1], vel=0.45, inst="vibes", until=fr(604))
    for m in (53, 57, 60, 65): B.add("melody", I.brass(F(m), 0.5, 0.6, B.r, kind="horn"), fr(610), 0.6)
    B.add("fx", I.cymbal(0.3, B.r, 1.2), fr(611), 0.5)
    # 21 - 24 s the tribe: low tom pulse; a horn growl on "danger" (f 707)
    for k in range(int(fr(94) / (Q / 2))): B.add("drums", I.timpani(F(38 if k % 4 == 0 else 45), 0.35 if k % 2 else 0.55, B.r, 0.5), fr(630) + k * Q / 2, 0.8)
    B.add("melody", I.brass(F(38), 0.9, 0.9, B.r, kind="tuba", fall=-2.0), fr(705), 0.8)
    cue(fr(630), "music: tribal pulse; tuba growl on \"danger\" (f 705)")
    # 24 - 27 s the scans: curious plucks
    B.pizz(fr(724), 3, prog=["Dm", "Gm", "A7"], vel=0.4, until=fr(820), drums=False)
    for f0 in (745, 805): B.add("melody", I.glock(F(86), 0.5, B.r, 1.0), fr(f0), 0.7)
    # 27 - 29.5 s teen Dev sleeps: a lullaby on music box; it sours on "worse" (f 871)
    B.tune(fr(822), [2], vel=0.4, inst="box", until=fr(866))
    for m in (62, 65, 68): B.add("pad", st(I.pad([F(m - 12)], 1.2, 0.35, B.r, att=0.05, rel=0.6, warm=600)), fr(870), 0.8)
    cue(fr(870), "music: lullaby sours on \"worse\"")
    # 29.5 - 35.5 s overnight in the brain: slow pads + music box at half speed
    B.pads(fr(886), 4, 0.25, prog=["Dm", "Bb", "Gm", "A7"], slow=1.5, until=fr(1062), warm=650)
    B.tune(fr(892), [0], vel=0.34, inst="box", slow=1.7, until=fr(1058))
    # 35.5 - 36.5 s "Here's the weird part": silence and one glock ping
    B.add("melody", I.glock(F(88), 0.6, B.r, 1.5), fr(1074), 0.8)
    # 36.5 - 41.5 s the replays: a clock-like pluck ostinato; a chord with every stamp
    for k in range(int(fr(150) / (Q / 2))): B.add("chords", I.pluck(F([62, 69][k % 2]), 0.3, B.r, 0.25, bright=0.8), fr(1095) + k * Q / 2, 0.6, 0.2)
    for f0, c in ((1133, "Dm"), (1188, "Gm"), (1211, "A7")):
        for m in CHORD[c]: B.add("melody", I.pluck(F(m + 12), 0.5, B.r, 0.6, bright=0.6), fr(f0), 0.7)
    B.add("melody", I.brass(F(61), 0.4, 0.6, B.r, kind="horn", fall=-3.0), fr(1222), 0.6)
    cue(fr(1095), "music: replay ostinato; chord hits on each stamp")
    # 41.5 - 48.7 s the study: vibes theme over pizz; a bright chord + cymbal on "perfectly true" (f 1446)
    B.pizz(fr(1245), 6, prog=["Dm", "Bb", "F", "A7"], vel=0.42, until=fr(1444), drums=False)
    B.tune(fr(1250), [0, 1], vel=0.4, inst="vibes", until=fr(1440))
    for m in (62, 66, 69, 74): B.add("melody", I.glock(F(m + 12), 0.5, B.r, 1.6), fr(1446), 0.7)
    B.add("fx", I.cymbal(0.3, B.r, 1.6, bright=1.2), fr(1446), 0.5)
    # 48.7 - 49.4 s "And the waiter?": a question on two plucks
    for k, m in enumerate((69, 74)): B.add("melody", I.pluck(F(m), 0.6, B.r, 0.5), fr(1466) + k * 0.2, 0.8)
    # 49.4 - 55.3 s the T-shirt: bouncy walking pizz; stop on "Fewer" (f 1619); one pluck on "one" (f 1630)
    B.pizz(fr(1483), 6, prog=["F", "C", "Dm", "Bb"], vel=0.55, until=fr(1617), walk=True)
    B.tune(fr(1500), [1], vel=0.45, inst="glock", until=fr(1612))
    B.add("melody", I.pluck(F(81), 0.7, B.r, 0.8, bright=0.8), fr(1629), 0.9)
    cue(fr(1617), "music: stops on \"Fewer\"; a single pluck on \"one\"")
    # 55.3 - 61 s trust, the waiter forgets, the ending: warm pads + the theme on music box, last note on "you" (f 1795)
    B.pads(fr(1640), 5, 0.28, prog=["F", "Bb", "Dm", "C", "F"], slow=1.2, warm=800)
    B.tune(fr(1662), [2], vel=0.38, inst="vibes", until=fr(1752))
    B.tune(fr(1760), [2], vel=0.32, inst="box", until=fr(1790))
    B.add("melody", I.musicbox(F(74), 0.45, B.r, 2.4), fr(1795), 0.9)
    cue(fr(1640), "music: warm ending; last music-box note on \"you\" (f 1795)")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.55, "pad": 0.55, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1806)); fade[a:] = np.linspace(1, 0, N - a)
    m = m * fade
    ir = make_ir(1.2, 7, hf=0.6)
    return m + 0.18 * convolve_st(m, ir)[:, :N]

# ============================================================ sfx
def tick(r, hi=True):
    n = ns(0.05); t = np.arange(n) / SR
    f = 3200 if hi else 2500
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.7 * t)) * np.exp(-t / 0.006) + 0.3 * colored(n, r, 0.0) * np.exp(-t / 0.003)


def scribble(dur, r, rate=7.0):
    """pencil / marker on paper: band noise in strokes"""
    n = ns(dur); t = np.arange(n) / SR
    strokes = np.clip(np.sin(2 * np.pi * rate * t + 2 * np.sin(2 * np.pi * 1.3 * t)), 0, 1) ** 0.6
    return bp(colored(n, r, 0.0), 2500, 6500) * strokes * np.minimum(1, np.minimum(t / 0.02, (dur - t) / 0.05))


def squeak(dur, r, f0=1800):
    """felt marker squeak drawing a circle"""
    n = ns(dur); t = np.arange(n) / SR
    f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 2.2 * t / dur))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + bp(colored(n, r, 0.0), 1500, 4000)) * np.minimum(1, np.minimum(t / 0.03, (dur - t) / 0.05))


def pop(r, f=900):
    n = ns(0.12); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f * (1 + 1.5 * np.exp(-t / 0.01))) * t) * np.exp(-t / 0.03)


def thud(r, f=55, dur=0.6):
    n = ns(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 70 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.18) + 0.3 * lp(colored(n, r, 0.0), 600) * np.exp(-t / 0.03)


def rip(r, dur=0.45):
    n = ns(dur); t = np.arange(n) / SR
    crackle = (r.random(n) < 0.02) * r.uniform(-1, 1, n)
    return bp(colored(n, r, 0.5) * 0.6 + lp(crackle, 5000) * 3, 800, 7000) * np.interp(t, [0, 0.03, dur * 0.7, dur], [0, 1, 0.7, 0])


def crinkle(r, dur=0.5):
    n = ns(dur); t = np.arange(n) / SR
    c = (r.random(n) < 0.012) * r.uniform(-1, 1, n)
    return hp(lp(c, 9000), 1500) * np.interp(t, [0, 0.02, dur], [0, 1, 0])


def crunch(r, dur=0.25):
    n = ns(dur); t = np.arange(n) / SR
    c = (r.random(n) < 0.05) * r.uniform(-1, 1, n)
    return bp(c + 0.3 * colored(n, r, 0.0), 1000, 6000) * np.exp(-t / 0.08)


def mri(dur, r):
    """scanner knocking: bursts of a buzzy square tone at ~4 Hz"""
    n = ns(dur); t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * 620 * t))
    gate = (np.sin(2 * np.pi * 3.6 * t) > 0.3).astype(float)
    return lp(sq, 2500) * lp(gate, 60) * 0.6 + 0.2 * lp(colored(n, r, 1.0), 200)


def power_down(dur=0.8):
    n = ns(dur); t = np.arange(n) / SR
    f = 900 * (0.2 ** (t / dur))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.interp(t, [0, 0.03, dur], [0, 1, 0])


def firework(r):
    n = ns(1.2); t = np.arange(n) / SR
    bang = lp(colored(n, r, 0.5), 1500) * np.exp(-t / 0.06)
    c = (r.random(n) < 0.01 * np.exp(-t / 0.5)) * r.uniform(-1, 1, n)
    return bang + 1.4 * hp(c, 2500) * (t > 0.08)


def shh(r, dur=0.7):
    n = ns(dur); t = np.arange(n) / SR
    return bp(colored(n, r, 0.0), 2200, 7000) * np.interp(t, [0, 0.08, dur * 0.7, dur], [0, 1, 0.8, 0])


def hiss(dur, r):
    n = ns(dur)
    return bp(colored(n, r, 0.0), 1500, 6000) * 0.6 + 0.2 * lp(colored(n, r, 1.0), 300)


def crackle(dur, r, density=0.02):
    n = ns(dur); t = np.arange(n) / SR
    c = (r.random(n) < density) * r.uniform(-1, 1, n)
    return hp(lp(c, 9000), 800) + 0.3 * bp(colored(n, r, 0.0), 3000, 8000) * np.abs(np.sin(2 * np.pi * 11 * t))


def hum(dur, r, f=60.0):
    n = ns(dur); t = np.arange(n) / SR
    return 0.6 * np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * lp(colored(n, r, 1.0), 300)


def ring(r, dur=0.9):
    n = ns(dur); t = np.arange(n) / SR
    gate = (np.sin(2 * np.pi * 18 * t) > 0).astype(float)
    return (np.sin(2 * np.pi * 1300 * t) + 0.6 * np.sin(2 * np.pi * 1700 * t)) * lp(gate, 200) * np.interp(t, [0, 0.01, dur - 0.1, dur], [0, 1, 1, 0])


def stamp(r):
    n = ns(0.25); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (120 + 200 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.06) + 0.5 * bp(colored(n, r, 0.0), 800, 4000) * np.exp(-t / 0.02)


def siren(dur, r):
    n = ns(dur); t = np.arange(n) / SR
    f = 700 + 250 * np.sin(2 * np.pi * 1.6 * t)
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.7


def glitch(r, dur=0.25):
    n = ns(dur); t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * (300 + 1500 * (t * 37 % 1)) * t))
    return lp(sq, 6000) * (np.sin(2 * np.pi * 30 * t) > -0.2) * np.interp(t, [0, 0.01, dur], [0, 1, 0]) + 0.4 * hp(colored(n, r, 0.0), 2000) * np.exp(-t / 0.05)


def build_sfx():
    r = rng(2611)
    S = np.zeros((2, N))

    def ev(x, t, db, p=0.0, what=""):
        x = np.asarray(x, float)
        x = x / (np.max(np.abs(x)) + 1e-9)
        if t >= DUR or t < 0: return
        place(S, pan(x, p) if x.ndim == 1 else x, t, dbg(db))
        if what: cue(t, what)

    def bed(x, a, b, db):
        d = fr(b - a)
        x = np.asarray(x, float)[..., : ns(d)]
        env = np.minimum(1, np.minimum(np.arange(x.shape[-1]) / ns(0.25), (x.shape[-1] - np.arange(x.shape[-1])) / ns(0.25)))
        place(S, (st(x) if x.ndim == 1 else x) * env * dbg(db) / (np.max(np.abs(x)) + 1e-9), fr(a))

    # ---- ambience per place ----
    for a, b in [(0, 164), (820, 886), (1065, 1095), (1758, TOTAL)]:
        bed(lp(colored(ns(fr(b - a)), r, 1.5), 250), a, b, -42)
        for k in range(int(fr(b - a))): ev(tick(r, k % 2 == 0), fr(a) + k + 0.3, -38, -0.4)
    cue(0.0, "amb: night room tone + the alarm clock ticking")
    for a, b in [(164, 300), (1462, 1483), (1658, 1726)]:
        bed(bp(colored(ns(fr(b - a)), r, 0.8), 200, 1800) * (1 + 0.3 * np.sin(np.arange(ns(fr(b - a))) / SR * 2.1)), a, b, -36)
        for k in range(int(fr(b - a) / 0.7)):
            if r.random() < 0.6: ev(G.clink(r), fr(a) + k * 0.7 + r.uniform(0, 0.4), -40, r.uniform(-0.7, 0.7))
    cue(fr(164), "amb: restaurant murmur + cutlery")
    bed(lp(colored(ns(fr(32)), r, 1.5), 250), 1726, 1758, -42)
    for a, b in [(316, 630), (886, 1065), (1095, 1245)]: bed(hum(fr(b - a), r, 50.0) + 0.3 * lp(colored(ns(fr(b - a)), r, 1.0), 400), a, b, -38)
    cue(fr(316), "amb: the brain room hum")
    bed(crackle(fr(94), r, 0.01) + 0.6 * lp(colored(ns(fr(94)), r, 1.2), 500), 630, 724, -32)
    bed(G.crickets(fr(94), r), 630, 724, -40)
    cue(fr(630), "amb: fire crackle + crickets")
    for a, b in [(724, 820), (1245, 1462)]: bed(mri(fr(b - a), r), a, b, -44)
    bed(lp(colored(ns(fr(175)), r, 1.0), 500) + 0.3 * G.bird_chirps(fr(175), r, density=0.15)[0] if np.ndim(G.bird_chirps(1, r)) > 1 else lp(colored(ns(fr(175)), r, 1.0), 500), 1483, 1658, -40)
    # ---- whooshes on cuts and whips ----
    for f in [52, 115, 142, 243, 275, 392, 443, 529, 604, 776, 797, 958, 1065, 1095, 1128, 1158, 1183, 1205, 1360, 1403, 1462, 1546, 1619]:
        ev(G.whoosh(0.4, r, peak=0.18, f_lo=400, f_hi=2600), fr(f) - 0.13, -28, r.uniform(-0.4, 0.4))
    # ---- 1 the memory ----
    ev(pop(r, 1100), fr(20), -28, 0.1, "the memory pops up")
    ev(glitch(r, 0.28), fr(146), -21, 0.0, "glitch on \"wrong\"")
    # ---- 2 the restaurant ----
    for k in range(5): ev(G.stroll_step(r, 0.3), fr(196) + k * 0.25, -32, 0.4)
    ev(G.clink(r, 900, 0.2), fr(214), -24, 0.2, "the plate is set down")
    bed(G.crickets(fr(26), r), 270, 296, -26)
    cue(fr(270), "crickets in the awkward silence")
    # ---- 3 the eye zoom + the alarm ----
    ev(G.whoosh(0.7, r, peak=0.75, f_lo=200, f_hi=3000, air=0.3), fr(300), -22, 0.0, "push into the eye")
    ev(slide_up_s(0.5, 300, 900), fr(316), -30, 0.0)
    ev(thud(r, 70, 0.5), fr(373), -18, -0.2, "the button slam")
    ev(tick(r, True), fr(373), -20, -0.2)
    bed(siren(fr(157), r), 375, 529, -30)
    cue(fr(375), "the siren wails")
    bed(G.water_bed(fr(80), r, close=1.0, slosh_rate=1.2), 450, 530, -27)
    cue(fr(450), "the noradrenaline gushes and floods")
    ev(scribble(0.5, r, 6.0), fr(560), -32, 0.3, "paperwork")
    ev(stamp(r), fr(610), -18, 0.2, "STAMP: save")
    # ---- 4 the tribe ----
    ev(G.stroll_step(r, 1.0), fr(674), -24, 0.2)
    ev(thud(r, 60, 0.6), fr(680), -20, 0.2, "the trip: thud")
    ev(G.whoa(r), fr(686), -28, -0.2, "the tribe turns")
    # ---- 5 scans ----
    for f0 in (745, 805): ev(pop(r, 1500), fr(f0), -26, 0.1)
    # ---- 6 sleep ----
    ev(thud(r, 90, 0.35), fr(830), -27, 0.0, "flop onto the pillow")
    # ---- 7 overnight ----
    bed(G.breeze(fr(45), r, 1.0, gust=0.4, bright=2000), 962, 1007, -30)
    cue(fr(962), "the background blows away")
    ev(pop(r, 600), fr(1012), -25, 0.0, "the food vanishes")
    # ---- 8 the weird part ----
    ev(G.whoosh(0.3, r, peak=0.2, f_lo=800, f_hi=4000), fr(1070), -26, 0.0)
    # ---- 9 the replays ----
    ev(G.rattle(0.6, r, density=25.0), fr(1100), -28, 0.4, "a cabinet drawer slides out")
    for f0 in (1133, 1188, 1211): ev(stamp(r), fr(f0), -19, 0.2)
    cue(fr(1133), "three stamps: saved again")
    ev(scribble(0.9, r, 7.0), fr(1162), -30, 0.0, "the seahorse redraws")
    ev(glitch(r, 0.22), fr(1222), -23, 0.0, "the memory changes: glitch")
    # ---- 10 the study ----
    bed(G.breeze(fr(30), r, 0.6, bright=1500), 1363, 1393, -34)
    ev(I.glock(F(96), 0.6, r, 0.8), fr(1446), -26, 0.2, "a sparkle on the shocking day")
    # ---- 12 the T-shirt ----
    for k in range(7): ev(G.stroll_step(r, 0.4), fr(1510) + k * 0.18, -30, 0.5)
    ev(pop(r, 800), fr(1581), -24, 0.3, "the thought bubble")
    ev(pop(r, 1300), fr(1628), -25, -0.1, "one head looks up")
    # ---- 13 trust ----
    ev(I.glock(F(93), 0.4, r, 0.6), fr(1690), -30, 0.2)
    # ---- 14 the waiter snores ----
    for k in range(2): ev(bp(colored(ns(0.9), r, 0.8), 80, 600) * np.sin(np.linspace(0, np.pi, ns(0.9))), fr(1728) + k * 1.5 / 1.5 * 0.55, -30, 0.1)
    cue(fr(1728), "the waiter snores")
    return S

def slide_up_s(dur, f0, f1):
    n = ns(dur); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, np.minimum(t / 0.05, (dur - t) / 0.1))


# ============================================================ mix
def speech_spans(words, merge=0.3):
    sp = []
    for w in words:
        if sp and w["s"] - sp[-1][1] < merge: sp[-1][1] = w["e"]
        else: sp.append([w["s"], w["e"]])
    return sp


def duck(spans, depth=-3.0, att=0.07, rel=0.45):
    g = np.zeros(N)
    for a, b in spans: g[max(0, ns(a - 0.08)):min(N, ns(b + 0.12))] = 1
    k = ns(att)
    sm = np.convolve(g, np.ones(k) / k, "same")
    out = np.zeros(N); y = 0.0; a_c = np.exp(-1 / (SR * att)); r_c = np.exp(-1 / (SR * rel))
    step = 64
    for i in range(0, N, step):
        tgt = sm[i]
        c = a_c if tgt > y else r_c
        y = tgt + (y - tgt) * c ** step
        out[i:i + step] = y
    return dbg(depth * out)


def limiter(x, ceil_db=-1.2, look=0.003, rel=0.08):
    """peak limiter: look-ahead running minimum of the needed gain, instant attack, exponential release"""
    from scipy.ndimage import minimum_filter1d
    c = dbg(ceil_db)
    need = np.minimum(1.0, c / np.maximum(np.max(np.abs(x), axis=0), 1e-9))
    k = max(1, ns(look))
    need = minimum_filter1d(need, 2 * k + 1, origin=-k)  # reach k samples ahead
    g = np.empty_like(need); y = 1.0; rc = np.exp(-1 / (SR * rel))
    for i, nv in enumerate(need):
        y = nv if nv < y else nv + (y - nv) * rc
        g[i] = y
    return x * g


def main():
    v, sr = read_wav(os.path.join(SHORT, "voice", "voice.wav"))
    assert sr == SR
    v = st(v[0] if v.ndim > 1 else v)
    voice = np.zeros((2, N)); voice[:, : min(N, v.shape[1])] = v[:, :N]
    words = json.load(open(os.path.join(SHORT, "voice", "words.json")))
    print("music..."); music = build_music()
    print("sfx..."); sfx = build_sfx()
    Lv = integrated(voice)
    # template balance: music bed -10 LU under the voice, SFX -6 LU (events); user rule: music +3 dB, SFX -6 dB
    music *= dbg((Lv - 10 + 3) - integrated(music))
    sfx *= dbg((Lv - 6 - 6) - integrated(sfx))
    music *= duck(speech_spans(words), -3.0)
    mix = voice + music + sfx
    g = dbg(-14.0 - integrated(mix))
    mix, voice_s, music_s, sfx_s = mix * g, voice * g, music * g, sfx * g
    mix = limiter(mix, -2.4)  # sample ceiling; inter-sample peaks overshoot up to ~1 dB (sharper EL consonants)
    for name, x in [("mix", mix), ("stem_voice", voice_s), ("stem_music", music_s), ("stem_sfx", sfx_s)]:
        write_wav(os.path.join(HERE, name + ".wav"), x)
    tp = true_peak(mix)  # already in dBTP
    rep = (f"mix: {integrated(mix):.1f} LUFS, true peak {tp:.1f} dBTP, {mix.shape[1] / SR:.3f} s\n"
           f"music {integrated(music_s) - integrated(voice_s):+.1f} LU vs voice, sfx {integrated(sfx_s) - integrated(voice_s):+.1f} LU vs voice")
    print(rep)
    with open(os.path.join(HERE, "cues.md"), "w") as fh:
        fh.write("# Sound cues: You Too\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
