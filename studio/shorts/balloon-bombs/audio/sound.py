"""Sound for "Paper Balloons Over America": an original brisk score, synthesized SFX, and the mix.

Run from shorts/balloon-bombs:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Everything is synthesized with the template's own
instruments (remotion-shorts/audio: dsp.py, instruments.py, sfx_gen.py); times are frames of the picture
(src/videos/balloon/story.ts), so any picture timing change means running this again.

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

FPS, TOTAL = 30, 1830
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 120.0
Q = 60.0 / BPM
BAR = 4 * Q
F = I.m2f
CHORD = {"Am": (57, 60, 64), "F": (53, 57, 60), "C": (60, 64, 67), "G": (55, 59, 62), "Dm": (50, 53, 57), "E7": (52, 56, 59, 62), "Em": (52, 55, 59)}
ROOT = {"Am": 33, "F": 29, "C": 36, "G": 31, "Dm": 38, "E7": 40, "Em": 40}
PROG = ["Am", "F", "C", "G"]
TENSE = ["Am", "Dm", "E7", "Am"]
# our theme, "Paper and Wind": a light rising figure (beats from the phrase start)
PH = [
    [(0, 69, .5), (.5, 72, .5), (1, 76, 1), (2, 74, .5), (2.5, 72, .5), (3, 69, 1), (4, 67, .5), (4.5, 69, .5), (5, 72, 1), (6, 69, 2)],
    [(0, 76, .5), (.5, 79, .5), (1, 81, 1), (2, 79, .5), (2.5, 76, .5), (3, 74, 1), (4, 72, 1), (5, 74, 1), (6, 76, 2)],
    [(0, 69, 1), (1, 72, 1), (2, 71, 1), (3, 67, 1), (4, 69, 2), (6, 64, 2)],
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
    # 0 - 3.9 s the launch: pad + glock theme rising; a cymbal swell into "Nine thousand"
    B.pads(0.0, 2, 0.28, until=fr(116))
    B.tune(0.15, [0], vel=0.5, until=fr(112))
    B.add("fx", I.cymbal(0.4, B.r, 1.8, bright=0.7), fr(86), 0.7)
    for m in (57, 64, 69, 72): B.add("melody", I.brass(F(m), 0.9, 0.6, B.r, kind="horn"), fr(89), 0.6)
    cue(0.0, "music: launch, pad + glock theme; horn chord + cymbal on \"Nine thousand\" (f 89)")
    # 3.9 - 5.3 s "fought back with silence": everything stops dead on "silence" (f 142)
    B.pizz(fr(116), 1, vel=0.45, until=fr(139))
    cue(fr(139), "music: hard stop before \"silence\"")
    # 5.3 - 8.3 s 1944, the command room: tense minor pizzicato
    B.pizz(fr(159), 3, prog=TENSE, vel=0.5, until=fr(249), drums=False)
    B.add("bass", I.timpani(F(33), 0.6, B.r, 1.5), fr(230), 1.0)
    # 8.3 - 12.6 s the jet stream: airy pads and fast glock arpeggios
    B.pads(fr(249), 3, 0.32, prog=["F", "C", "G"], until=fr(379), warm=1500)
    for k in range(int(fr(130) / (Q / 2))): B.add("melody", I.glock(F([69, 72, 76, 79, 81, 79, 76, 72][k % 8]), 0.32, B.r, 0.5), fr(249) + k * Q / 2, 0.8, 0.3 * np.sin(k))
    cue(fr(249), "music: jet stream, airy pads + glock arpeggios")
    # 12.6 - 19.5 s the workshop: brisk pizzicato + vibes theme; tuba hit on "bombs" (f 566)
    B.pizz(fr(379), 7, vel=0.55, until=fr(566))
    B.tune(fr(379) + BAR, [0, 1], vel=0.5, inst="vibes", until=fr(560))
    B.add("bass", I.brass(F(28), 1.0, 0.85, B.r, kind="tuba"), fr(566), 1.0)
    B.add("fx", I.cymbal(0.35, B.r, 1.2), fr(566), 0.5)
    cue(fr(379), "music: workshop, brisk pizzicato + vibes; tuba hit on \"bombs\" (f 566)")
    # 19.5 - 27.5 s the clever part + 5,000 miles: playful plucks, then the band travels
    B.pizz(fr(586), 4, vel=0.45, until=fr(744), drums=False)
    B.pizz(fr(744), 3, vel=0.6, until=fr(824), walk=True)
    B.tune(fr(744), [1], vel=0.55, until=fr(824))
    # 27.5 - 29.6 s the map: pins land on descending plucks
    for k in range(8): B.add("melody", I.pluck(F(81 - 2 * k), 0.55, B.r, 0.4, bright=0.7), fr(846) + k * 3.75 / FPS * 1.0, 0.8, -0.3 + 0.08 * k)
    B.pads(fr(824), 1, 0.25, prog=["Dm"], until=fr(888))
    # 29.6 - 32.5 s the power works at night: a low drone and a timpani hit on "plutonium"
    B.add("pad", st(I.pad([F(33), F(40), F(45)], fr(87), 0.4, B.r, att=0.8, rel=0.5, warm=500)), fr(888), 0.9)
    B.add("bass", I.timpani(F(28), 0.9, B.r, 2.0), fr(933), 1.0)
    cue(fr(888), "music: night drone; timpani on \"plutonium\" (f 933)")
    # 32.5 - 38.6 s the newsroom: walking pizzicato; hard stop on "nothing" (f 1081); three stabs on the No's
    B.pizz(fr(975), 4, prog=["Am", "Dm", "G", "C"], vel=0.55, until=fr(1078), walk=True)
    for f0 in (1099, 1119, 1141):
        for m in (45, 52, 57): B.add("melody", I.brass(F(m), 0.25, 0.7, B.r, kind="horn"), fr(f0), 0.7)
    cue(fr(1078), "music: newsroom walking bass; dead stop on \"nothing\"; horn stabs on the three No's")
    # 38.6 - 41.3 s the generals: (silence, radio hiss only)
    # 41.3 - 46.4 s the geologists: curious plucks + vibes; a ding on the pin (f 1379)
    B.pizz(fr(1239), 4, prog=["Em", "Am", "Em", "Am"], vel=0.4, until=fr(1391), drums=False)
    B.tune(fr(1260), [2], vel=0.4, inst="vibes", until=fr(1385))
    for m in (81, 88): B.add("melody", I.glock(F(m), 0.6, B.r, 1.2), fr(1379), 0.8)
    # 46.4 - 48.5 s April 1945: a falling horn
    B.add("melody", I.brass(F(57), 1.6, 0.6, B.r, kind="horn", fall=-5.0), fr(1394), 0.8)
    B.pads(fr(1391), 1, 0.25, prog=["Am"], until=fr(1455))
    # 48.5 - 61 s the forest and the end: slow, soft pads + music box at half speed; thinning out
    B.pads(fr(1455), 4, 0.26, prog=["Am", "F", "C", "G"], slow=1.6, until=fr(1709), warm=700)
    B.tune(fr(1460), [2], vel=0.38, inst="box", slow=1.7, until=fr(1600))
    B.pads(fr(1709), 2, 0.22, prog=["Am", "Am"], slow=1.3, warm=600)
    B.add("melody", I.musicbox(F(69), 0.35, B.r, 2.5), fr(1779), 0.8)
    cue(fr(1455), "music: solemn, slow pads + half-speed music box; one last note on \"warned them\" (f 1779)")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.55, "pad": 0.55, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1800)); fade[a:] = np.linspace(1, 0, N - a)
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


def build_sfx():
    r = rng(1945)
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
    for a, b in [(0, 116), (1391, 1455)]: bed(G.water_bed(fr(b - a), r, close=0.3, slosh_rate=0.3) + 0.5 * st(G.breeze(fr(b - a), r, 0.8)), a, b, -32)
    cue(0.0, "amb: surf + sea wind on the beach")
    for a, b in [(116, 159), (824, 888), (975, 1157), (1709, TOTAL)]: bed(lp(colored(ns(fr(b - a)), r, 1.5), 300), a, b, -40)
    for a, b in [(159, 249), (1157, 1239)]: bed(lp(colored(ns(fr(b - a)), r, 1.5), 250), a, b, -42)
    for a, b in [(249, 379), (586, 824)]: bed(G.breeze(fr(b - a), r, 1.4, gust=0.3, bright=1400), a, b, -30)
    cue(fr(249), "amb: high wind")
    bed(lp(colored(ns(fr(207)), r, 1.0), 400), 379, 586, -38)
    bed(hum(fr(87), r) + 0.4 * G.crickets(fr(87), r)[0] if np.ndim(G.crickets(1, r)) > 1 else hum(fr(87), r), 888, 975, -34)
    bed(G.crickets(fr(87), r), 888, 975, -36)
    bed(lp(colored(ns(fr(152)), r, 1.0), 200) + 0.3 * np.sin(2 * np.pi * 100 * np.arange(ns(fr(152))) / SR), 1239, 1391, -40)
    bed(G.bird_chirps(fr(1601 - 1455), r, density=0.4), 1455, 1601, -34)
    bed(G.breeze(fr(1709 - 1455), r, 0.5), 1455, 1709, -36)
    cue(fr(1455), "amb: forest birds + breeze; the birds stop at the empty blanket (f 1601)")
    # ---- whooshes on cuts and whips ----
    for f in [84, 116, 159, 202, 246, 312, 379, 438, 499, 556, 583, 611, 687, 744, 786, 824, 888, 918, 944, 975, 1017, 1093, 1113, 1135, 1157, 1239, 1283, 1323]:
        ev(G.whoosh(0.45, r, peak=0.18, f_lo=400, f_hi=2600), fr(f) - 0.14, -27, r.uniform(-0.4, 0.4))
    # ---- 1 the launch ----
    ev(G.creak(0.8, r), fr(16), -28, -0.3, "ropes creak as they let go")
    ev(G.whoosh(1.6, r, peak=0.6, f_lo=200, f_hi=1200, air=0.3), fr(22), -26, 0.0, "balloon rises")
    ev(G.whoa(r), fr(30), -27, 0.3, "crew: whoa")
    # ---- 2 silence ----
    ev(shh(r, 0.75), fr(136), -20, 0.1, "editor: shhh")
    # ---- 3 command room ----
    for k in range(6): ev(tick(r, k % 2 == 0), fr(165) + k * 0.5, -34, -0.3)
    ev(G.whoosh(0.9, r, peak=0.5, f_lo=600, f_hi=3000), fr(206), -28, 0.2, "the plane's range drawn on the map")
    ev(pop(r, 300), fr(234), -22, 0.3, "X: falls short")
    # ---- 4 jet stream ----
    ev(G.whoosh(2.2, r, peak=0.5, f_lo=150, f_hi=900, air=0.4), fr(310), -24, 0.4, "the balloon races off on the jet stream")
    # ---- 5 workshop ----
    for k in range(10): ev(scribble(0.35, r, 4.0), fr(390) + k * 0.33, -32, r.uniform(-0.5, 0.5))
    cue(fr(390), "paste brushes on paper")
    ev(crinkle(r, 0.6), fr(452), -27, 0.2, "paper panel")
    ev(G.creak(1.2, r, rate0=60, rate1=90), fr(505), -29, 0, "the giant envelope creaks")
    ev(thud(r, 45, 0.9), fr(566), -19, 0, "bombs: thud")
    # ---- 6 the clever part ----
    ev(pop(r, 1400), fr(597), -24, 0.1, "clever: click")
    ev(slide_up_s(0.9, 700, 250), fr(625), -27, 0.1, "balloon sinks")
    ev(tick(r, True), fr(675), -22, 0.2, "barometer trips")
    ev(slide_up_s(1.2, 900, 120), fr(678), -25, 0.2, "sandbag falls")
    ev(slide_up_s(0.6, 300, 700), fr(682), -28, -0.1, "balloon lifts")
    ev(hiss(1.3, r), fr(696), -24, -0.1, "gas vents: hiss")
    # ---- 7 5,000 miles ----
    ev(G.whoosh(1.0, r, peak=0.5, f_lo=300, f_hi=2000), fr(786), -25, 0.5)
    # ---- 8 the map ----
    for k in range(12): ev(pop(r, 1200 - 50 * k), fr(846) + k * 2.5 / FPS, -27, -0.3 + 0.05 * k, "pins pop down the coast" if k == 0 else "")
    # ---- 9 the power works ----
    ev(crackle(1.0, r), fr(922), -20, 0.1, "sparks on the line")
    ev(thud(r, 60, 0.6), fr(933), -22, 0.1)
    ev(power_down(1.1), fr(944), -22, 0.3, "the works go dark: power-down")
    # ---- 10 the newsroom ----
    for k in range(int(fr(100) / 0.09)):
        if r.random() < 0.7: ev(tick(r, r.random() < 0.5), fr(975) + k * 0.09, -36, r.uniform(-0.6, 0.6))
    cue(fr(975), "typewriters")
    ev(ring(r, 0.8), fr(977), -27, 0.3, "telephone")
    ev(shh(r, 0.8), fr(1070), -20, 0.0, "editor: shhh")
    ev(rip(r, 0.35), fr(1099), -23, 0.2, "No stories: page drops")
    ev(stamp(r), fr(1099), -22, -0.2)
    ev(tick(r, True), fr(1117), -24, 0.2, "No photos: camera clack")
    ev(stamp(r), fr(1119), -22, -0.2)
    ev(stamp(r), fr(1141), -22, -0.2, "No panic: stamp")
    # ---- 11 the generals ----
    bed(hiss(fr(82), r), 1157, 1239, -33)
    cue(fr(1157), "the silent radio: static only")
    ev(pop(r, 1000), fr(1196), -25, 0.2, "? pop")
    # ---- 12 the lab ----
    ev(G.clink(r), fr(1250), -28, 0.3, "sample jar")
    ev(tick(r, False), fr(1286), -24, 0, "microscope focus click")
    ev(pop(r, 700), fr(1379), -22, 0.1, "pin on the beach in Japan")
    # ---- 13 April ----
    ev(crinkle(r, 1.2), fr(1400), -27, 0.1, "folding the paper envelope")
    # ---- 14 forest ----
    for k in range(int(fr(98) / 0.42)): ev(G.stroll_step(r, 0.2), fr(1455) + k * 0.42, -34, -0.2)
    cue(fr(1455), "soft footsteps")
    ev(crinkle(r, 0.5), fr(1568), -31, 0.2, "paper rustle")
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
    mix = limiter(mix, -1.9)  # sample ceiling; inter-sample peaks overshoot ~0.5 dB
    for name, x in [("mix", mix), ("stem_voice", voice_s), ("stem_music", music_s), ("stem_sfx", sfx_s)]:
        write_wav(os.path.join(HERE, name + ".wav"), x)
    tp = true_peak(mix)  # already in dBTP
    rep = (f"mix: {integrated(mix):.1f} LUFS, true peak {tp:.1f} dBTP, {mix.shape[1] / SR:.3f} s\n"
           f"music {integrated(music_s) - integrated(voice_s):+.1f} LU vs voice, sfx {integrated(sfx_s) - integrated(voice_s):+.1f} LU vs voice")
    print(rep)
    with open(os.path.join(HERE, "cues.md"), "w") as fh:
        fh.write("# Sound cues: Paper Balloons Over America\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
