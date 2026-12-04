"""Sound for "Left on Seen": an original moody lo-fi score that turns sly at the end, synthesized SFX, the mix.

Run from shorts/seen:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Times are frames of the picture (src/videos/seen/story.ts).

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

FPS, TOTAL = 30, 1410
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 96.0
Q = 60.0 / BPM
BAR = 4 * Q
F = I.m2f
CHORD = {"F": (53, 57, 60), "C": (60, 64, 67), "G": (55, 59, 62), "Dm": (50, 53, 57), "Am": (57, 60, 64), "Bb": (58, 62, 65),
         "Gm": (55, 58, 62), "C7": (60, 64, 67, 70), "A7": (57, 61, 64, 67), "Em": (52, 55, 59), "Fmaj7": (53, 57, 60, 64), "E7": (52, 56, 59, 62)}
ROOT = {"F": 29, "C": 36, "G": 31, "Dm": 38, "Am": 33, "Bb": 34, "Gm": 31, "C7": 36, "A7": 33, "Em": 40, "Fmaj7": 29, "E7": 40}
PROG = ["F", "Dm", "Bb", "C7"]
WARM = ["F", "Am", "Bb", "C"]
TENSE = ["Dm", "Gm", "A7", "Dm"]
# our theme, "Left on Seen": a sighing figure that waits on the last note (beats from the phrase start)
PH = [
    [(0, 76, 1), (1, 74, .5), (1.5, 72, .5), (2, 71, 1.5), (3.5, 72, .5), (4, 69, 2), (6, 64, 2)],
    [(0, 72, .5), (.5, 74, .5), (1, 76, 1), (2, 79, 1), (3, 77, .5), (3.5, 76, .5), (4, 74, 2), (6, 72, 2)],
    [(0, 69, .5), (.5, 72, .5), (1, 76, .5), (1.5, 77, .5), (2, 79, 1), (3, 77, .5), (3.5, 76, .5), (4, 72, 1), (5, 74, 1), (6, 77, 2)],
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


LOFI = ["Am", "F", "C", "G"]


def build_music():
    B = Band()
    # 0 - 5 s: a moody lo-fi bed + the sighing theme on music box; everything ducks on "Seen." (f 2)
    B.pads(fr(6), 3, 0.28, prog=LOFI, until=fr(148), warm=700)
    B.tune(fr(10), [0], vel=0.4, inst="box", until=fr(146))
    for k in range(int(fr(140) / Q)): B.add("drums", I.brush(0.25, B.r, 0.25), fr(8) + k * Q + (Q / 2 if k % 2 else 0), 0.5)
    # 5 - 9.1 s Priya types: hopeful pizz + vibes; stops dead on "nothing" (f 274) -> crickets
    B.pizz(fr(150), 3, prog=["C", "G", "Am", "F"], vel=0.45, until=fr(266), walk=True)
    B.tune(fr(152), [1], vel=0.4, inst="vibes", until=fr(262))
    for k, m in enumerate((72, 69, 65, 60)): B.add("melody", I.pluck(F(m), 0.45, B.r, 0.5), fr(272) + k * 0.12, 0.7)
    cue(fr(266), "music: stops; a falling pluck on \"nothing\"")
    # 11 - 16.2 s inside her head: a pulse ostinato; a horn chord as the pain lamp lights (f 456)
    B.pads(fr(336), 4, 0.25, prog=["Am", "Dm", "E7", "Am"], until=fr(484), warm=900)
    for k in range(int(fr(150) / (Q / 2))): B.add("chords", I.pluck(F([57, 64][k % 2]), 0.3, B.r, 0.25, bright=0.7), fr(336) + k * Q / 2, 0.6, 0.2)
    for m in (52, 56, 59): B.add("melody", I.brass(F(m), 0.6, 0.7, B.r, kind="horn"), fr(456), 0.6)
    # 16.2 - 20.3 s the painkiller study: curious plucks; a glock descent as the dial drops (f 585)
    B.pizz(fr(486), 3, prog=["F", "C", "G"], vel=0.38, until=fr(606), drums=False)
    for j, m in enumerate((84, 81, 79, 76, 72)): B.add("melody", I.glock(F(m), 0.4, B.r, 0.6), fr(580) + j * 0.08, 0.7)
    # 20.3 - 31.5 s not knowing + the shock study: tense ticking + low pad; a stinger on the zap (f 871)
    B.pads(fr(610), 9, 0.26, prog=["Am", "Dm", "E7", "Am"], until=fr(940), warm=600)
    for k in range(int(fr(260) / (Q / 2))): B.add("chords", I.pluck(F(81 if k % 2 else 76), 0.22, B.r, 0.15, bright=0.9), fr(612) + k * Q / 2, 0.5)
    for m in (57, 63, 69): B.add("melody", I.brass(F(m), 0.5, 0.8, B.r, kind="horn"), fr(870), 0.7)
    B.add("melody", I.glock(F(88), 0.5, B.r, 1.2), fr(813), 0.7)
    cue(fr(610), "music: tense ticking; stinger on the zap")
    # 31.5 - 34 s the worst guesses: a dizzy glock swirl
    for k in range(18): B.add("melody", I.glock(F(72 + [0, 3, 6, 9, 6, 3][k % 6] + (k // 6)), 0.3, B.r, 0.4), fr(946) + k * 0.13, 0.6, 0.6 * np.sin(k))
    # 34 - 40 s the ball game: a bouncy pizz; a villain tuba as the throwers turn bad (f 1156)
    B.pizz(fr(1024), 6, prog=["C", "F", "G", "C"], vel=0.5, until=fr(1196), walk=True)
    B.add("bass", I.brass(F(36), 0.9, 0.8, B.r, kind="tuba", fall=-2.0), fr(1156), 0.9)
    for m in (48, 51, 54): B.add("melody", I.brass(F(m), 0.6, 0.6, B.r, kind="horn"), fr(1156), 0.6)
    cue(fr(1156), "music: villain tuba")
    # 40 - 43 s the glitch: the ostinato, cut on "glitch" (f 1252)
    for k in range(int(fr(50) / (Q / 2))): B.add("chords", I.pluck(F([57, 64][k % 2]), 0.3, B.r, 0.25, bright=0.7), fr(1200) + k * Q / 2, 0.6, 0.2)
    # 43 - 47 s the turn: warm, sly pizz walk + the theme; a horn sting on "seen." (f 1357) and the last chord
    B.pads(fr(1290), 3, 0.3, prog=["F", "G", "C"], warm=1200)
    B.pizz(fr(1300), 3, prog=["F", "G", "C"], vel=0.5, until=fr(1372), walk=True)
    B.tune(fr(1302), [2], vel=0.42, inst="vibes", until=fr(1352))
    for m in (60, 64, 67, 72): B.add("melody", I.brass(F(m), 0.6, 0.65, B.r, kind="horn"), fr(1356), 0.7)
    for m in (72, 76, 79, 84): B.add("melody", I.glock(F(m), 0.5, B.r, 1.6), fr(1372), 0.7)
    cue(fr(1356), "music: sly sting on \"seen.\"")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.55, "pad": 0.55, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1392)); fade[a:] = np.linspace(1, 0, N - a)
    m = m * fade
    ir = make_ir(1.2, 7, hf=0.6)
    return m + 0.18 * convolve_st(m, ir)[:, :N]


def key_click(r):
    n = ns(0.04); t = np.arange(n) / SR
    return bp(colored(n, r, 0.0), 2000, 7000) * np.exp(-t / 0.006) + 0.3 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.004)


def ding(r, f=1320.0):
    n = ns(0.6); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t / 0.18)


def zap(r, dur=0.4):
    n = ns(dur); t = np.arange(n) / SR
    buzz = np.sign(np.sin(2 * np.pi * (120 + 40 * np.sin(2 * np.pi * 30 * t)) * t))
    return lp(buzz, 5000) * 0.6 + hp(colored(n, r, 0.0), 2500) * (r.random(n) < 0.3)


def build_sfx():
    r = rng(4242)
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

    # ---- ambience ----
    for a, b in [(0, 336), (610, 700), (836, 1024), (1290, TOTAL)]: bed(lp(colored(ns(fr(b - a)), r, 1.5), 250), a, b, -44)
    bed(G.crickets(fr(60), r), 272, 332, -30)
    cue(fr(272), "crickets in the silence")
    for a, b in [(336, 486), (1200, 1290)]: bed(hum(fr(b - a), r, 50.0) + 0.3 * lp(colored(ns(fr(b - a)), r, 1.0), 400), a, b, -38)
    for a, b in [(486, 610), (700, 836)]: bed(hum(fr(b - a), r, 60.0) * 0.5 + lp(colored(ns(fr(b - a)), r, 1.0), 600), a, b, -44)
    bed(G.bird_chirps(fr(176), r, density=0.4), 1024, 1200, -38)
    # ---- whooshes on cuts ----
    for f in [48, 150, 227, 294, 486, 610, 700, 836, 892, 944, 1024, 1200, 1290, 1320, 1372]:
        ev(G.whoosh(0.35, r, peak=0.18, f_lo=400, f_hi=2600), fr(f) - 0.12, -31, r.uniform(-0.4, 0.4))
    ev(G.whoosh(0.7, r, peak=0.75, f_lo=200, f_hi=3000, air=0.3), fr(318), -24, 0.0, "push into her eye")
    # ---- the phone ----
    ev(pop(r, 1600), fr(1), -20, 0.0, "\"Seen\" pops")
    ev(crunch(r, 0.3), fr(86), -22, 0.1, "the screen cracks")
    for k in range(22): ev(key_click(r), fr(162) + k * 0.085 + 0.02 * r.random(), -32, 0.1)
    cue(fr(162), "typing")
    ev(G.whoosh(0.4, r, peak=0.3, f_lo=900, f_hi=4500), fr(203), -24, 0.2, "message sent")
    ev(pop(r, 1500), fr(239), -22, 0.0, "Seen 9:01")
    for k in range(3): ev(pop(r, 700 + 120 * k), fr(248) + k * 0.12, -30, -0.2)
    ev(slide_up_s(0.3, 900, 400), fr(272), -28, -0.2, "the dots vanish")
    # ---- the brain ----
    ev(thud(r, 120, 0.25), fr(347), -24, -0.3, "the rejection lamp clunks on")
    bed(lp(np.sign(np.sin(2 * np.pi * 120 * np.arange(ns(fr(37))) / SR)), 3000) * (np.sin(2 * np.pi * 7.5 * np.arange(ns(fr(37))) / SR) > 0), 419, 456, -34)
    ev(ring(r, 0.8), fr(456), -26, 0.3, "the pain lamp alarm")
    # ---- the lab ----
    for k in range(21): ev(tick(r, k % 2 == 0), fr(538) + k * (50 / 21) / FPS, -32, -0.3)
    ev(slide_up_s(0.5, 900, 300), fr(582), -26, 0.3, "the hurt dial drops")
    bed(G.rattle(fr(130), r, density=8.0), 704, 834, -36)
    ev(ding(r, 1760), fr(813), -28, 0.3, "100%: calm")
    # ---- the zap and the coin ----
    ev(zap(r, 0.45), fr(871), -18, 0.0, "ZAP")
    bed(G.rattle(fr(50), r, density=12.0), 892, 942, -32)
    cue(fr(892), "the coin spins")
    # ---- worries ----
    for i in range(5): ev(pop(r, 600 + 150 * i), fr(950 + i * 12), -27, 0.5 * (-1) ** i)
    # ---- the ball game ----
    for k in range(int(fr(176) / 0.6)): ev(G.whoosh(0.25, r, peak=0.3, f_lo=600, f_hi=2500), fr(1024) + k * 0.6 + 0.3, -34, 0.3 * (-1) ** k)
    for k in range(10): ev(G.clink(r, 2400 + 200 * (k % 3), 0.12), fr(1133) + k * 0.11, -30, r.uniform(-0.5, 0.5))
    cue(fr(1133), "coins jingle")
    ev(G.whoosh(0.5, r, peak=0.4, f_lo=200, f_hi=1500, air=0.6), fr(1154), -24, 0.0, "poof: villains")
    # ---- the glitch, the phone down, the ex ----
    ev(glitch(r, 0.35), fr(1250), -20, 0.0, "the lamps glitch out")
    ev(thud(r, 160, 0.2), fr(1306), -24, -0.3, "the phone goes face-down")
    ev(ding(r, 1500), fr(1322), -24, 0.0, "the ex texts")
    ev(pop(r, 1600), fr(1357), -20, 0.0, "she leaves him on seen")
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
        fh.write("# Sound cues: Left on Seen\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
