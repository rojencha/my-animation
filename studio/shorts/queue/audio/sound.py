"""Sound for "The Slow Line": original supermarket muzak + a 1909 ragtime turn, synthesized SFX, the mix.

Run from shorts/queue:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Times are frames of the picture (src/videos/queue/story.ts).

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

FPS, TOTAL = 30, 1140
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 108.0
Q = 60.0 / BPM
BAR = 4 * Q
F = I.m2f
CHORD = {"F": (53, 57, 60), "C": (60, 64, 67), "G": (55, 59, 62), "Dm": (50, 53, 57), "Am": (57, 60, 64), "Bb": (58, 62, 65),
         "Gm": (55, 58, 62), "C7": (60, 64, 67, 70), "A7": (57, 61, 64, 67), "Em": (52, 55, 59), "Fmaj7": (53, 57, 60, 64), "E7": (52, 56, 59, 62)}
ROOT = {"F": 29, "C": 36, "G": 31, "Dm": 38, "Am": 33, "Bb": 34, "Gm": 31, "C7": 36, "A7": 33, "Em": 40, "Fmaj7": 29, "E7": 40}
PROG = ["F", "Dm", "Bb", "C7"]
WARM = ["F", "Am", "Bb", "C"]
TENSE = ["Dm", "Gm", "A7", "Dm"]
# our theme, "The Slow Line": a cheerful in-store jingle that keeps getting stuck on one note (beats from the phrase start)
PH = [
    [(0, 72, .5), (.5, 74, .5), (1, 76, 1), (2, 79, .5), (2.5, 76, .5), (3, 74, 1), (4, 72, .5), (4.5, 72, .5), (5, 72, .5), (5.5, 72, .5), (6, 72, 2)],
    [(0, 76, .5), (.5, 79, .5), (1, 81, 1), (2, 79, .5), (2.5, 77, .5), (3, 76, 1), (4, 74, 1), (5, 76, 1), (6, 72, 2)],
    [(0, 67, .5), (.5, 72, .5), (1, 76, .5), (1.5, 79, .5), (2, 84, 1.5), (3.5, 83, .5), (4, 81, 1), (5, 79, 1), (6, 84, 2)],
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


MUZAK = ["Fmaj7", "C", "Am", "G"]


def build_music():
    B = Band()
    # 0 - 4 s the hook: in-store muzak (vibes theme 0 sticks on one note); a "boop" glock on each of "Every. Single. Time." (f 56, 76, 97)
    B.pads(0.0, 3, 0.25, prog=MUZAK, until=fr(117), warm=1200)
    B.pizz(0.0, 3, prog=MUZAK, vel=0.4, until=fr(116), drums=True)
    B.tune(0.05, [0], vel=0.38, inst="vibes", until=fr(114))
    for f0, m in ((56, 79), (76, 76), (97, 72)): B.add("melody", I.glock(F(m), 0.6, B.r, 0.8), fr(f0), 0.8)
    # 4 - 5.7 s "It's math.": a calculator-style double ding (f 151)
    for k in range(2): B.add("melody", I.glock(F(88), 0.5, B.r, 0.5), fr(150) + k * 0.12, 0.7)
    # 5.7 - 13.2 s the lanes: muzak continues; a "1 in 3" sting (f 299); a little fanfare for the winning lanes (f 374)
    B.pads(fr(171), 6, 0.24, prog=MUZAK, until=fr(394), warm=1200)
    B.pizz(fr(171), 6, prog=MUZAK, vel=0.42, until=fr(394), walk=True)
    B.tune(fr(173), [1], vel=0.36, inst="vibes", until=fr(290))
    for m in (72, 76, 79): B.add("melody", I.pluck(F(m), 0.5, B.r, 0.6, bright=0.7), fr(298), 0.7)
    for k, m in enumerate((72, 76, 79, 84)): B.add("melody", I.brass(F(m - 12), 0.25, 0.55, B.r, kind="horn"), fr(372) + k * 0.1, 0.6)
    cue(fr(372), "music: a fanfare for the other lanes")
    # 13.2 - 18.7 s the scoreboard: a sly bass walk; buzzers live in the SFX
    B.pizz(fr(397), 5, prog=["Am", "Dm", "E7", "Am"], vel=0.4, until=fr(556), drums=False)
    # 18.7 - 21.4 s the switch: a sneaky tiptoe; then the old lane's zoom gets a slide-whistle-ish glock run (f 607)
    for k in range(6): B.add("chords", I.pluck(F([64, 67][k % 2]), 0.35, B.r, 0.3), fr(562) + k * Q / 2, 0.6)
    for j, m in enumerate((72, 76, 79, 84, 88, 91)): B.add("melody", I.glock(F(m), 0.4, B.r, 0.5), fr(606) + j * 0.05, 0.7)
    # 21.4 - 23.3 s idle waiting: the music stops; only the clock (SFX)
    cue(fr(641), "music: stops; only the slow clock")
    # 23.3 - 29.4 s 1909: a ragtime-ish turn on plucks (stride bass + bright chords)
    for k in range(int(fr(180) / (Q / 2))):
        c = ["C", "A7", "Dm", "G"][(k // 8) % 4]
        if k % 2 == 0: B.add("bass", I.pluck(F(ROOT[c] + 12 + (0 if k % 4 == 0 else 7)), 0.5, B.r, 0.3, bright=0.4), fr(702) + k * Q / 2, 0.9)
        else:
            for m in CHORD[c]: B.add("chords", I.pluck(F(m + 12), 0.3, B.r, 0.2, bright=0.8), fr(702) + k * Q / 2, 0.6)
    B.tune(fr(706), [2], vel=0.36, inst="glock", until=fr(878))
    # 29.4 - 38 s the snake line: calm, even muzak; a warm final chord on "math." (f 1094)
    B.pads(fr(883), 6, 0.26, prog=MUZAK, warm=1200)
    B.pizz(fr(883), 5, prog=MUZAK, vel=0.42, until=fr(1090), walk=True)
    B.tune(fr(886), [1, 2], vel=0.38, inst="vibes", until=fr(1086))
    for m in (60, 64, 67, 72): B.add("melody", I.brass(F(m), 0.7, 0.6, B.r, kind="horn"), fr(1093), 0.7)
    for m in (72, 76, 79, 84): B.add("melody", I.glock(F(m), 0.5, B.r, 1.6), fr(1094), 0.7)
    cue(fr(1093), "music: final chord on \"math.\"")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.55, "pad": 0.55, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1122)); fade[a:] = np.linspace(1, 0, N - a)
    m = m * fade
    ir = make_ir(1.2, 7, hf=0.6)
    return m + 0.18 * convolve_st(m, ir)[:, :N]


def beep(r, f=2400.0, dur=0.09):
    n = ns(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.clip(np.minimum(t / 0.004, (dur - t) / 0.01), 0, 1)


def buzzer(r, dur=0.45):
    n = ns(dur); t = np.arange(n) / SR
    return lp(np.sign(np.sin(2 * np.pi * 110 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 117 * t)), 2500) * np.clip(np.minimum(t / 0.01, (dur - t) / 0.03), 0, 1)


def old_ring(r, dur=0.9):
    n = ns(dur); t = np.arange(n) / SR
    gate = (np.sin(2 * np.pi * 20 * t) > 0).astype(float)
    return (np.sin(2 * np.pi * 1100 * t) + 0.7 * np.sin(2 * np.pi * 1530 * t)) * lp(gate, 300) * np.exp(-t / 0.6)


def build_sfx():
    r = rng(1909)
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

    # ---- ambience: store murmur in the shop shots ----
    for a, b in [(0, 397), (560, 700), (883, TOTAL)]: bed(G.babble(fr(b - a), r, 160, 1.0, rate=3.6, active=0.5) + 0.3 * lp(colored(ns(fr(b - a)), r, 1.2), 500), a, b, -40)
    bed(hum(fr(163), r, 50.0) + 0.3 * lp(colored(ns(fr(163)), r, 1.0), 400), 397, 560, -40)
    bed(crackle(fr(183), r, 0.004), 700, 883, -34)
    cue(fr(700), "1909: gramophone crackle")
    # ---- whooshes on cuts ----
    for f in [119, 171, 257, 326, 397, 560, 641, 668, 700, 806, 883, 1016]:
        ev(G.whoosh(0.35, r, peak=0.18, f_lo=400, f_hi=2600), fr(f) - 0.12, -31, r.uniform(-0.4, 0.4))
    # ---- the checkouts: fast beeps at the side lanes, coins at Nina's ----
    for k in range(int(fr(119) / 0.22)): ev(beep(r, 2400 + 200 * (k % 2)), fr(2) + k * 0.22 + 0.04 * r.random(), -32, -0.6 if k % 2 else 0.6)
    for k in range(14): ev(G.clink(r, 3000 + 150 * (k % 3), 0.1), fr(4) + k * 0.28, -33, 0.05)
    cue(0.0, "side lanes beep away; coins clink at Nina's")
    for k in range(int(fr(71) / 0.3)): ev(beep(r, 2400), fr(326) + k * 0.3, -32, -0.6 if k % 2 else 0.6)
    ev(pop(r, 1300), fr(297), -24, 0.0, "the 1-in-3 badge")
    # ---- the scoreboard ----
    for f0 in (410, 458, 482): ev(buzzer(r), fr(f0), -24, 0.3)
    cue(fr(410), "loss buzzers")
    ev(G.whoosh(0.6, r, peak=0.5, f_lo=1200, f_hi=6000), fr(524), -28, -0.3, "the wins fade away")
    # ---- the switch ----
    for k in range(5): ev(G.stroll_step(r, 0.3), fr(566) + k * 0.2, -30, -0.3)
    ev(G.whoosh(0.5, r, peak=0.3, f_lo=600, f_hi=3500), fr(604), -24, 0.3, "the old lane zooms")
    for k in range(10): ev(beep(r, 2600), fr(608) + k * 0.12, -30, 0.3)
    # ---- the slow clock ----
    for k in range(int(fr(59) / 0.75)): ev(tick(r, k % 2 == 0), fr(642) + k * 0.75, -24, 0.0)
    cue(fr(642), "the clock ticks, slowly")
    # ---- 1909 ----
    for f0 in (712, 760, 790): ev(old_ring(r), fr(f0), -30, r.uniform(-0.5, 0.5))
    cue(fr(712), "old telephone bells")
    ev(I.glock(F(93), 0.5, r, 0.8), fr(814), -28, 0.2, "Erlang's idea")
    ev(crinkle(r, 0.4), fr(812), -32, 0.3)
    # ---- the snake line: one even beep rhythm across all registers ----
    for k in range(int(fr(257) / 0.6)): ev(beep(r, 2300), fr(890) + k * 0.6, -34, [-0.5, 0.0, 0.5][k % 3])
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
    mix = limiter(mix, -3.0)  # sample ceiling; inter-sample peaks overshoot up to ~1 dB (sharper EL consonants)
    for name, x in [("mix", mix), ("stem_voice", voice_s), ("stem_music", music_s), ("stem_sfx", sfx_s)]:
        write_wav(os.path.join(HERE, name + ".wav"), x)
    tp = true_peak(mix)  # already in dBTP
    rep = (f"mix: {integrated(mix):.1f} LUFS, true peak {tp:.1f} dBTP, {mix.shape[1] / SR:.3f} s\n"
           f"music {integrated(music_s) - integrated(voice_s):+.1f} LU vs voice, sfx {integrated(sfx_s) - integrated(voice_s):+.1f} LU vs voice")
    print(rep)
    with open(os.path.join(HERE, "cues.md"), "w") as fh:
        fh.write("# Sound cues: The Slow Line\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
