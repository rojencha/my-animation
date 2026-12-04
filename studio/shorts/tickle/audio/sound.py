"""Sound for "Tickle Robot": an original bouncy score, synthesized SFX (laughs, servos, alarm), the mix.

Run from shorts/tickle:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Times are frames of the picture (src/videos/tickle/story.ts).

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

FPS, TOTAL = 30, 1170
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 132.0
Q = 60.0 / BPM
BAR = 4 * Q
F = I.m2f
CHORD = {"F": (53, 57, 60), "C": (60, 64, 67), "G": (55, 59, 62), "Dm": (50, 53, 57), "Am": (57, 60, 64), "Bb": (58, 62, 65),
         "Gm": (55, 58, 62), "C7": (60, 64, 67, 70), "A7": (57, 61, 64, 67), "Em": (52, 55, 59), "Fmaj7": (53, 57, 60, 64), "E7": (52, 56, 59, 62)}
ROOT = {"F": 29, "C": 36, "G": 31, "Dm": 38, "Am": 33, "Bb": 34, "Gm": 31, "C7": 36, "A7": 33, "Em": 40, "Fmaj7": 29, "E7": 40}
PROG = ["F", "Dm", "Bb", "C7"]
WARM = ["F", "Am", "Bb", "C"]
TENSE = ["Dm", "Gm", "A7", "Dm"]
# our theme, "Tickle Robot": a skipping figure that giggles up and down (beats from the phrase start)
PH = [
    [(0, 72, .5), (.5, 76, .5), (1, 79, .5), (1.5, 76, .5), (2, 84, 1), (3, 81, .5), (3.5, 79, .5), (4, 77, .5), (4.5, 76, .5), (5, 74, 1), (6, 72, 2)],
    [(0, 79, .25), (.25, 81, .25), (.5, 79, .5), (1, 76, .5), (1.5, 72, .5), (2, 74, 1), (3, 77, .5), (3.5, 76, .5), (4, 79, 1), (5, 84, 1), (6, 84, 2)],
    [(0, 67, .5), (.5, 72, .5), (1, 76, 1), (2, 74, .5), (2.5, 72, .5), (3, 71, 1), (4, 72, 2), (6, 60, 2)],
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


def build_music():
    B = Band()
    # 0 - 2 s the dare: a bouncy pizz + glock theme; a little snare roll into "Go on." (f 41)
    B.pizz(0.0, 2, prog=["C", "F", "G", "C"], vel=0.48, until=fr(60), walk=True)
    B.tune(0.05, [0], vel=0.4, inst="glock", until=fr(58))
    for k in range(10): B.add("drums", I.snare(0.2 + 0.03 * k, B.r, 0.1), fr(30) + k * 0.035, 0.5)
    # 2 s "Nothing.": a deflating tuba
    B.add("bass", I.brass(F(43), 0.7, 0.6, B.r, kind="tuba", fall=-5.0), fr(63), 0.9)
    cue(fr(63), "music: deflating tuba on \"Nothing.\"")
    # 2.7 - 5.2 s the sister's tickle attack: fast, giddy pizz + theme 1
    B.pizz(fr(84), 3, prog=["C", "Am", "F", "G"], vel=0.55, until=fr(155), walk=True)
    B.tune(fr(86), [1], vel=0.45, inst="glock", until=fr(152))
    # 5.2 - 8.1 s puzzled: two plucks + a question chord on "going on?" (f 228)
    for k, m in enumerate((72, 67)): B.add("melody", I.pluck(F(m), 0.5, B.r, 0.5), fr(165) + k * 0.6, 0.7)
    for m in (62, 65, 68, 71): B.add("melody", I.glock(F(m + 12), 0.35, B.r, 1.0), fr(226), 0.6)
    # 8.1 - 11.5 s meet Leo: the theme, light; a cymbal swell into his eye
    B.pizz(fr(244), 3, prog=["C", "F", "G"], vel=0.42, until=fr(325), drums=False)
    B.tune(fr(246), [0], vel=0.38, inst="vibes", until=fr(322))
    B.add("fx", I.cymbal(0.4, B.r, 1.2, bright=0.8), fr(320), 0.7)
    # 11.5 - 17.8 s the prediction: a clockwork ostinato; it calms as the dial turns down (f 482-511)
    for k in range(int(fr(190) / (Q / 2))): B.add("chords", I.pluck(F([64, 67, 72, 67][k % 4]), 0.3 if k < 60 else 0.2, B.r, 0.22, bright=0.8), fr(344) + k * Q / 2, 0.6, 0.2)
    B.pads(fr(344), 4, 0.22, prog=["C", "Am", "F", "G"], until=fr(530), warm=1000)
    # 17.8 - 20.8 s no heads-up: the music thins to a held note... then the alarm hit on "Tickle alarm" (f 594)
    B.add("pad", st(I.pad([F(67), F(72)], 1.8, 0.25, B.r, att=0.2, rel=0.5, warm=800)), fr(540), 0.7)
    for m in (60, 63, 66, 69): B.add("melody", I.brass(F(m), 0.6, 0.8, B.r, kind="horn"), fr(594), 0.7)
    B.add("bass", I.timpani(F(36), 0.9, B.r, 1.6), fr(594), 0.9)
    cue(fr(594), "music: the tickle-alarm hit")
    # 20.8 - 28.9 s the robot lab: a mechanical bouncy groove; "Meh." gets a flat two-note shrug (f 779); a rising run on the delay (f 808)
    B.pizz(fr(625), 7, prog=["C", "G", "Am", "F"], vel=0.45, until=fr(866), walk=True)
    for k, m in enumerate((67, 66)): B.add("melody", I.brass(F(m - 12), 0.35, 0.5, B.r, kind="tuba"), fr(779) + k * 0.3, 0.7)
    for j, m in enumerate((72, 76, 79, 84, 88)): B.add("melody", I.glock(F(m), 0.4, B.r, 0.6), fr(806) + j * 0.06, 0.7)
    B.tune(fr(840), [1], vel=0.45, inst="glock", until=fr(866))
    # 28.9 - 30.4 s the late memo: the alarm hit again (f 872)
    for m in (60, 63, 66): B.add("melody", I.brass(F(m), 0.4, 0.7, B.r, kind="horn"), fr(872), 0.6)
    # 30.4 - 35.1 s the rat: a tiny tiptoe on glock and plucks
    B.pizz(fr(912), 5, prog=["F", "C", "G", "C"], vel=0.38, until=fr(1050), drums=False)
    B.tune(fr(914), [2], vel=0.36, inst="box", until=fr(1050))
    # 35.1 - 39 s the payoff: full theme; a final chord on "delay." (f 1127)
    B.pizz(fr(1054), 3, prog=["C", "F", "G"], vel=0.52, until=fr(1124), walk=True)
    B.tune(fr(1056), [0], vel=0.45, inst="glock", until=fr(1122))
    for m in (60, 64, 67, 72): B.add("melody", I.brass(F(m), 0.7, 0.65, B.r, kind="horn"), fr(1126), 0.7)
    for m in (72, 76, 79, 84): B.add("melody", I.glock(F(m), 0.5, B.r, 1.6), fr(1127), 0.7)
    cue(fr(1126), "music: final chord on \"delay.\"")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.55, "pad": 0.55, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1150)); fade[a:] = np.linspace(1, 0, N - a)
    m = m * fade
    ir = make_ir(1.2, 7, hf=0.6)
    return m + 0.18 * convolve_st(m, ir)[:, :N]


def laugh_s(r, base=150.0, n_ha=6, rate=6.5, scale=1.0):
    """a laugh: a run of 'ha' syllables, each a short open vowel with a breathy onset, pitch stepping down"""
    out = np.zeros(ns(n_ha / rate + 0.3))
    for k in range(n_ha):
        d = 0.11 + 0.02 * r.random(); n = ns(d); t = np.arange(n) / SR
        f0 = base * (1.25 - 0.05 * k) * G._track(n, [(0, 1.05), (d, 0.92)], t)
        forms = G.vowel_track(n, [(0, "a"), (d, "a")])
        amp = np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.03, 0, 1)
        y = G.vox(f0, forms, amp, r, scale, tilt=1.05, breath=0.55)
        y += bp(r.standard_normal(n), 800, 4000, 1) * np.exp(-t / 0.02) * 0.6
        i = ns(k / rate); out[i:i + n] += y[: len(out) - i]
    return fades(out, 0.005, 0.05)


def servo(dur, r):
    n = ns(dur); t = np.arange(n) / SR
    f = 380 + 120 * np.sin(2 * np.pi * 2.1 * t)
    return 0.6 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR) + 0.2 * bp(colored(n, r, 0.0), 1500, 5000)


def build_sfx():
    r = rng(7171)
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
    for a, b in [(0, 344), (1054, TOTAL)]: bed(lp(colored(ns(fr(b - a)), r, 1.4), 400) + 0.2 * G.bird_chirps(fr(b - a), r, density=0.15)[0], a, b, -44)
    for a, b in [(344, 625), (868, 912)]: bed(hum(fr(b - a), r, 50.0) + 0.3 * lp(colored(ns(fr(b - a)), r, 1.0), 400), a, b, -40)
    for a, b in [(625, 868), (912, 1054)]: bed(hum(fr(b - a), r, 60.0) * 0.4 + lp(colored(ns(fr(b - a)), r, 1.0), 600), a, b, -46)
    # ---- whooshes on cuts ----
    for f in [62, 82, 157, 244, 534, 625, 756, 797, 836, 868, 912, 1054]:
        ev(G.whoosh(0.35, r, peak=0.18, f_lo=400, f_hi=2600), fr(f) - 0.12, -31, r.uniform(-0.4, 0.4))
    ev(G.whoosh(0.7, r, peak=0.75, f_lo=200, f_hi=3000, air=0.3), fr(326), -24, 0.0, "push into his eye")
    # ---- the room ----
    bed(scribble_s(0.6, r), 41, 60, -34)
    cue(fr(41), "his own fingers: a dry scratch")
    for k in range(4): ev(G.stroll_step(r, 0.2), fr(84) + k * 0.13, -32, 0.4)
    ev(laugh_s(r, 150, 8, 7.0), fr(97), -20, 0.0, "Leo bursts out laughing")
    ev(laugh_s(r, 140, 6, 7.5), fr(124), -22, 0.0)
    ev(laugh_s(r, 300, 4, 8.0, 1.2), fr(102), -27, 0.4, "Mia giggles")
    ev(pop(r, 1200), fr(212), -26, 0.2, "the question mark")
    # ---- the brain ----
    bed(servo(0.5, r), 364, 380, -30)
    cue(fr(364), "the ticket prints")
    ev(G.whoosh(0.5, r, peak=0.4, f_lo=900, f_hi=4500), fr(414), -24, 0.2, "the memo flies")
    for k in range(8): ev(tick(r, k % 2 == 0), fr(482) + k * 0.11, -28, 0.3)
    cue(fr(482), "the dial ratchets down")
    bed(siren(fr(31), r), 594, 625, -28)
    cue(fr(594), "TICKLE ALARM")
    # ---- the robot lab ----
    bed(servo(fr(168), r), 700, 868, -36)
    cue(fr(700), "the robot servo strokes")
    for k in range(4): ev(tick(r, True), fr(805) + k * 0.07, -26, 0.3)
    cue(fr(805), "the delay knob clicks")
    ev(laugh_s(r, 110, 7, 6.5, 0.95), fr(843), -21, -0.2, "the volunteer laughs")
    ev(G.whoosh(0.5, r, peak=0.4, f_lo=900, f_hi=4500), fr(878), -26, 0.2, "the late memo")
    bed(siren(fr(30), r), 872, 902, -32)
    # ---- the rat ----
    bed(scribble_s(fr(120), r), 930, 1050, -38)
    for k in range(10): ev(I.glock(F(96 + (k % 3)), 0.25, r, 0.3), fr(935) + k * 0.4, -34, 0.3)
    cue(fr(935), "tiny pings for the (silent) chirps")
    ev(laugh_s(r, 170, 5, 7.0, 1.05), fr(1014), -26, 0.4, "the scientist laughs")
    # ---- the payoff ----
    bed(servo(fr(80), r), 1080, 1160, -36)
    ev(laugh_s(r, 150, 9, 7.0), fr(1087), -21, 0.0, "Leo finally tickles himself")
    ev(laugh_s(r, 145, 6, 7.5), fr(1132), -23, 0.0)
    return S


def scribble_s(dur, r, rate=9.0):
    n = ns(dur); t = np.arange(n) / SR
    strokes = np.clip(np.sin(2 * np.pi * rate * t), 0, 1) ** 0.6
    return bp(colored(n, r, 0.0), 2000, 6000) * strokes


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
        fh.write("# Sound cues: Tickle Robot\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
