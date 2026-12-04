"""Sound for "First Night": an original Roman mandolin score, synthesized SFX, the mix.

Run from shorts/first-night:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Times are frames of the picture (src/videos/firstnight/story.ts).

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

FPS, TOTAL = 30, 1725
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 112.0
Q = 60.0 / BPM
BAR = 4 * Q
F = I.m2f
CHORD = {"C": (60, 64, 67), "F": (53, 57, 60), "G7": (55, 59, 62, 65), "Am": (57, 60, 64), "Dm": (50, 53, 57),
         "E7": (52, 56, 59, 62), "G": (55, 59, 62), "Fmaj7": (53, 57, 60, 64)}
ROOT = {"C": 36, "F": 29, "G7": 31, "Am": 33, "Dm": 38, "E7": 40, "G": 31, "Fmaj7": 29}
ROMA = ["C", "Am", "Dm", "G7"]
NIGHT = ["Fmaj7", "C", "Fmaj7", "G"]
LAB = ["Am", "F", "C", "G"]
# our theme, "Prima Notte": a strolling mandolin line (beat, midi, beats)
PH = [
    [(0, 67, .5), (.5, 72, .5), (1, 76, 1), (2, 74, .5), (2.5, 72, .5), (3, 71, 1), (4, 72, .5), (4.5, 76, .5), (5, 79, 1.5), (6.5, 77, .5), (7, 76, 1)],
    [(0, 76, .5), (.5, 74, .5), (1, 72, 1), (2, 69, .5), (2.5, 71, .5), (3, 72, 1), (4, 74, .5), (4.5, 71, .5), (5, 67, 1), (6, 72, 2)],
]


class Band:
    def __init__(self):
        self.tracks = {k: np.zeros((2, N)) for k in ["bass", "chords", "melody", "drums", "pad", "fx"]}
        self.r = rng(1999)

    def add(self, k, x, t, gain=1.0, p=0.0):
        x = np.asarray(x, float)
        if t >= DUR or t < 0: return
        place(self.tracks[k], pan(x, p) if x.ndim == 1 else x, t, gain)

    def mand(self, m, t, d, vel=0.5, p=0.15):
        """mandolin: a tremolo of fast plucks on one note (paired strings, slightly detuned)"""
        k, step = 0, 1 / 13.0
        if d < 0.3:
            self.add("melody", I.pluck(F(m), vel, self.r, dur=0.5, bright=0.85, pos=0.12), t, 1.0, p); return
        while k * step < d:
            a = vel * (0.75 + 0.25 * (k % 2)) * (1 if k else 1.2)
            self.add("melody", I.pluck(F(m) * (1.0015 if k % 2 else 1), a, self.r, dur=0.22, bright=0.85, pos=0.12), t + k * step, 0.55, p)
            k += 1

    def pizz(self, t0, bars, prog=ROMA, vel=0.5, until=None, drums=True):
        """oom-pah strolling accompaniment: bass on 1 and 3, guitar chord plucks on 2 and 4, brushes"""
        for b in range(bars):
            c = prog[b % len(prog)]; tb = t0 + b * BAR
            for k in range(4):
                tq = tb + k * Q
                if until is not None and tq >= until: return
                if k % 2 == 0:
                    m = ROOT[c] + 12 + (0 if k == 0 else 7)
                    self.add("bass", I.pluck(F(m), vel * 0.9, self.r, dur=0.5, bright=0.3), tq, 1.0, -0.1)
                else:
                    for j, m in enumerate(CHORD[c]): self.add("chords", I.pluck(F(m), vel * 0.33, self.r, dur=0.3, bright=0.6), tq + j * 0.012, 0.6, 0.25)
                if drums: self.add("drums", I.brush(vel * (0.5 if k % 2 else 0.3), self.r, 0.2), tq, 0.5, 0.15)

    def tune(self, t0, phrases, vel=0.5, inst="mand", until=None, tr=0):
        for i, ph in enumerate(phrases):
            tp = t0 + i * 2 * BAR
            for (b, m, d) in PH[ph]:
                ts = tp + b * Q
                if until is not None and ts >= until: return
                if inst == "mand": self.mand(m + tr, ts, d * Q * 0.95, vel)
                elif inst == "box": self.add("melody", I.musicbox(F(m + tr), vel, self.r, dur=max(0.9, d * Q * 1.8)), ts, 1.0, 0.1)
                else: self.add("melody", I.vibes(F(m + tr), vel, self.r, dur=max(0.8, d * Q * 2)), ts, 1.0, 0.1)

    def pads(self, t0, bars, vel=0.3, prog=NIGHT, until=None, warm=900.0, slow=1.0):
        for i in range(bars):
            tb = t0 + i * BAR * slow
            if until is not None and tb >= until: return
            self.add("pad", st(I.pad([F(m) for m in CHORD[prog[i % len(prog)]]], BAR * slow, vel, self.r, att=0.6, rel=1.0, warm=warm)), tb, 0.8)


def build_music():
    B = Band()
    # 0-3.2 s the hotel at night (hook): a hushed music-box lullaby
    B.pads(0.0, 2, 0.22, prog=NIGHT, until=fr(94), warm=700)
    B.tune(0.2, [1], vel=0.3, inst="box", until=fr(92), tr=-12)
    # 3.2-13.9 s Rome by day: the strolling mandolin theme
    B.pizz(fr(96), 12, prog=ROMA, vel=0.5, until=fr(414))
    B.tune(fr(98), [0, 1, 0, 1], vel=0.5, until=fr(396))
    for j, m in enumerate((60, 64, 67, 72)): B.mand(m + 12, fr(398) + j * 0.03, 0.6, 0.45)
    cue(fr(96), "music: mandolin theme, Rome by day")
    cue(fr(398), "music: cadence on \"perfect\"")
    # 13.9-17.3 s midnight: the lullaby again, softer
    B.pads(fr(418), 3, 0.2, prog=NIGHT, until=fr(518), warm=600)
    B.tune(fr(422), [1], vel=0.26, inst="box", until=fr(516), tr=-12)
    # 17.3-23.1 s the disturbances: only a low held pad, the theme interrupted
    B.pads(fr(520), 5, 0.14, prog=["Dm", "Dm", "E7", "E7", "Dm"], until=fr(690), warm=500)
    # 23.1 s alarm: music stops; a deflated pluck on "never" (f 831)
    for j, m in enumerate((67, 66, 65, 64)): B.add("melody", I.pluck(F(m - 12), 0.5, B.r, 0.5, bright=0.4), fr(829) + j * 0.16, 0.6)
    cue(fr(829), "music: four-note sigh on \"never\"")
    # 28.5-41 s the lab: curious ticking plucks and pads
    for k in range(int(fr(1232 - 858) / (Q / 2))): B.add("chords", I.pluck(F([69, 72, 76, 72][k % 4]), 0.22, B.r, 0.2, bright=0.8), fr(858) + k * Q / 2, 0.5, 0.2)
    B.pads(fr(858), 9, 0.2, prog=LAB, until=fr(1232), warm=900)
    # 41.1-47.5 s the pond at dusk: warm vibes theme
    B.pads(fr(1276), 4, 0.26, prog=["Fmaj7", "C", "Fmaj7", "C"], until=fr(1424), warm=1000)
    B.tune(fr(1278), [1], vel=0.36, inst="vibes", until=fr(1422))
    # 47.5-51.3 s the lab again
    for k in range(int(fr(1538 - 1428) / (Q / 2))): B.add("chords", I.pluck(F([69, 72, 76, 72][k % 4]), 0.22, B.r, 0.2, bright=0.8), fr(1428) + k * Q / 2, 0.5, 0.2)
    B.pads(fr(1428), 3, 0.2, prog=LAB, until=fr(1538))
    for m in (57, 60, 64, 69): B.add("melody", I.brass(F(m), 0.7, 0.5, B.r, kind="horn"), fr(1507), 0.5)
    cue(fr(1507), "music: horn chord on \"Everybody\"")
    # 51.3-53.2 s night two: the lullaby, finally peaceful
    B.pads(fr(1540), 2, 0.22, prog=NIGHT, until=fr(1594), warm=700)
    B.tune(fr(1542), [1], vel=0.3, inst="box", until=fr(1594), tr=-12)
    # 53.2-57.5 s Florence: the mandolin theme returns, button on the guard's pop (f 1665)
    B.pizz(fr(1598), 3, prog=ROMA, vel=0.45, until=fr(1662))
    B.tune(fr(1600), [0], vel=0.45, until=fr(1660))
    for j, m in enumerate((60, 64, 67, 72)): B.mand(m + 12, fr(1665) + j * 0.025, 0.9, 0.5)
    B.add("bass", I.pluck(F(36), 0.7, B.r, 1.2, bright=0.3), fr(1665), 1.0)
    cue(fr(1665), "music: button on the guard's pop")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.5, "pad": 0.6, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1700)); fade[a:] = np.linspace(1, 0, N - a)
    m = m * fade
    ir = make_ir(1.4, 7, hf=0.6)
    return m + 0.2 * convolve_st(m, ir)[:, :N]


# ============================================================ sfx
def pop(r, f=900):
    n = ns(0.12); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f * (1 + 1.5 * np.exp(-t / 0.01))) * t) * np.exp(-t / 0.03)


def thud(r, f=55, dur=0.6):
    n = ns(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 70 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.18) + 0.3 * lp(colored(n, r, 0.0), 600) * np.exp(-t / 0.03)


def slam(r):
    """a heavy hotel door: low thump, latch clack, corridor slap-back"""
    x = thud(r, 48, 0.9) * 1.0
    n = ns(0.9); t = np.arange(n) / SR
    clack = bp(colored(n, r, 0.0), 1500, 5000) * np.exp(-t / 0.015)
    y = x + 0.6 * clack
    for d, g in ((0.09, 0.35), (0.19, 0.18)):
        k = ns(d); y[k:] += g * lp(y[: n - k], 1800)
    return y


def two_stroke(dur, r, f0=95.0, pass_t=0.5, dop=0.12):
    """a scooter passing in the street: buzzy two-stroke with a doppler drop and a level swell"""
    n = ns(dur); t = np.arange(n) / SR
    s = np.tanh((t - pass_t * dur) / (0.12 * dur))
    f = f0 * (1 + dop * (-s)) * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    y = lp(saw, 2200) + 0.3 * bp(colored(n, r, 0.0), 800, 3000)
    env = np.exp(-((t - pass_t * dur) / (0.28 * dur)) ** 2)
    return y * env


def bell(r, f=330.0, dur=3.0):
    """a distant church bell: inharmonic partials, long decay"""
    n = ns(dur); t = np.arange(n) / SR
    y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (dur * d)) for k, a, d in ((0.5, 0.6, 0.6), (1.0, 1.0, 0.4), (1.19, 0.5, 0.3), (1.5, 0.4, 0.25), (2.0, 0.3, 0.2), (2.74, 0.2, 0.12)))
    return lp(y, 3000) * np.minimum(1, t / 0.004)


def steam_wand(dur, r):
    n = ns(dur); t = np.arange(n) / SR
    return (bp(colored(n, r, 0.0), 2500, 9000) * (0.7 + 0.3 * np.sin(2 * np.pi * 3 * t)) + 0.3 * lp(colored(n, r, 1.0), 400)) * np.minimum(1, np.minimum(t / 0.08, (dur - t) / 0.2))


def scribble(dur, r, rate=7.0):
    n = ns(dur); t = np.arange(n) / SR
    strokes = np.clip(np.sin(2 * np.pi * rate * t + 2 * np.sin(2 * np.pi * 1.3 * t)), 0, 1) ** 0.6
    return bp(colored(n, r, 0.0), 2500, 6500) * strokes * np.minimum(1, np.minimum(t / 0.02, (dur - t) / 0.05))


def alarm_bell(dur, r):
    """a twin-bell wind-up alarm clock: hammer at ~18 Hz between two bells"""
    n = ns(dur); t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(int(dur * 18)):
        a = ns(k / 18); m = min(n - a, ns(0.2)); tt_ = np.arange(m) / SR
        f = 2350 if k % 2 else 2650
        y[a:a + m] += (np.sin(2 * np.pi * f * tt_) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt_)) * np.exp(-tt_ / 0.05)
    return y * np.minimum(1, (dur - t) / 0.05)


def groan(dur, r):
    """old radiator pipes: a low metal groan plus knocks"""
    n = ns(dur); t = np.arange(n) / SR
    f = 70 + 25 * np.sin(2 * np.pi * 0.7 * t) + 10 * smooth_noise(n, r, 6)
    y = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.minimum(1, np.minimum(t / 0.1, (dur - t) / 0.3))
    y = lp(y, 900) * 0.7
    for d in (0.05, 0.35, 0.62):
        a = ns(d * dur); m = ns(0.12); tt_ = np.arange(m) / SR
        y[a:a + m] += 0.8 * (np.sin(2 * np.pi * 420 * tt_) + 0.6 * np.sin(2 * np.pi * 1130 * tt_)) * np.exp(-tt_ / 0.03)
    return y


def quack(r, f0=280.0):
    """a mallard quack: nasal buzz with a falling pitch, formants ~1 kHz and ~2.4 kHz"""
    n = ns(0.2); t = np.arange(n) / SR
    f = f0 * (1.15 - 0.3 * t / 0.2)
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    y = bp(saw, 800, 1300) + 0.7 * bp(saw, 2000, 2800) + 0.15 * bp(colored(n, r, 0.0), 1000, 3000)
    return y * np.interp(t, [0, 0.015, 0.12, 0.2], [0, 1, 0.8, 0])


def beep(r, f=1000.0, dur=0.12):
    n = ns(dur); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.clip(np.minimum(t / 0.004, (dur - t) / 0.01), 0, 1)


def hum(dur, r, f=60.0):
    n = ns(dur); t = np.arange(n) / SR
    return 0.4 * np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t) + 0.5 * lp(colored(n, r, 1.0), 500)


def train_whistle(r, dur=1.4):
    """a two-tone electric train horn (modern Italian trains sound a horn, not a steam whistle)"""
    n = ns(dur); t = np.arange(n) / SR
    y = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.3 + np.sin(2 * np.pi * f * t) for f in (370, 466))
    return lp(y, 2500) * np.interp(t, [0, 0.05, dur - 0.25, dur], [0, 1, 1, 0])


def clack(r, dur=2.0, rate=1.6):
    """rail joints: pairs of wheel clicks"""
    n = ns(dur); y = np.zeros(n)
    for k in range(int(dur * rate)):
        for dt in (0.0, 0.11):
            a = ns(k / rate + dt); m = ns(0.06); tt_ = np.arange(m) / SR
            if a + m < n: y[a:a + m] += bp(colored(m, r, 0.3), 300, 2500) * np.exp(-tt_ / 0.012)
    return y + 0.25 * lp(colored(n, r, 1.0), 250)


def snore(dur, r, rate=0.28):
    n = ns(dur); t = np.arange(n) / SR
    g = np.clip(np.sin(2 * np.pi * rate * t), 0, 1) ** 2
    return (lp(colored(n, r, 0.5), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t))) * g


def build_sfx():
    r = rng(1999)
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

    # ---- room tone: the hotel at night ----
    for a, b in [(0, 96), (418, 694), (1234, 1274), (1540, 1596)]:
        bed(lp(colored(ns(fr(b - a)), r, 1.0), 400), a, b, -44)
        bed(G.crickets(fr(b - a), r, voices=2), a, b, -46)
    bed(snore(fr(96), r), 0, 96, -36); bed(snore(fr(56), r), 1540, 1596, -36)
    cue(0, "night room tone, crickets, soft snore")
    # ---- Rome by day ----
    bed(G.babble(fr(62), r, 160, 1.0, rate=4.0, active=0.5), 96, 158, -40)
    bed(G.bird_chirps(fr(62), r, density=0.3), 96, 158, -40)
    ev(bell(r, 330), fr(104), -32, -0.5, "a distant church bell")
    ev(two_stroke(2.0, r, 110), fr(118), -38, 0.6)
    bed(G.babble(fr(158), r, 170, 1.0, rate=4.5, active=0.7), 158, 316, -36)
    cue(fr(158), "bar chatter")
    ev(steam_wand(1.2, r), fr(160), -34, 0.4, "milk wand hiss")
    ev(G.clink(r, 2600, 0.15), fr(182), -28, 0.1, "cup on saucer")
    for f in (197, 222, 258): ev(pop(r, 1200), fr(f), -28, 0.0)
    ev(G.whoosh(0.3, r, peak=0.15, f_lo=500, f_hi=3200), fr(208), -28, 0.0, "whip pan to the tables")
    ev(scribble(0.35, r, 12), fr(291), -28, 0.0, "the cappuccino crossed out")
    bed(G.babble(fr(26), r, 150, 1.0, rate=4.0, active=0.6), 316, 342, -38)
    ev(G.clink(r, 1800, 0.2), fr(320), -28, 0.0, "a fork on the plate")
    ev(two_stroke(1.2, r, 120, 0.45, 0.18), fr(340), -24, 0.0, "Giulia's scooter whips past")
    ev(pop(r, 1500), fr(369), -28, 0.0, "gelato")
    ev(bell(r, 262, 3.5), fr(395), -30, -0.3, "golden-hour bell")
    # ---- midnight ----
    ev(G.clink(r, 3200, 0.04), fr(423), -30, 0.4, "the clock flips to 00:00")
    ev(G.clink(r, 1500, 0.05), fr(500), -30, 0.4, "lamp off")
    # ---- the disturbances ----
    ev(two_stroke(2.4, r, 105, 0.4, 0.2), fr(518), -20, -0.3, "a scooter passes below the window")
    ev(pop(r, 700), fr(528), -26, 0.0)
    ev(slam(r), fr(595), -18, -0.5, "the corridor door slams")
    ev(groan(1.1, r), fr(649), -20, 0.5, "the radiator pipes groan")
    for f in (528, 595, 649): ev(G.whoosh(0.15, r, peak=0.1, f_lo=1200, f_hi=4000), fr(f), -32, 0.0)
    # ---- the morning alarm (the one scripted shake) ----
    bed(lp(colored(ns(fr(162)), r, 1.0), 400), 694, 856, -46)
    bed(G.bird_chirps(fr(162), r, density=0.25), 694, 856, -44)
    ev(alarm_bell(fr(760 - 717), r), fr(717), -18, 0.2, "the alarm rings (shake)")
    ev(thud(r, 60, 0.4), fr(717), -24, 0.0)
    ev(pop(r, 1100), fr(763), -28, 0.0, "the Colosseum thought")
    # ---- the lab ----
    for a, b in [(856, 1234), (1426, 1540)]:
        bed(hum(fr(b - a), r), a, b, -42)
        for k in range(int(fr(b - a) / 1.0)): ev(beep(r, 1760, 0.05), fr(a) + k * 1.0, -40, 0.4)
    cue(fr(856), "lab HVAC hum and the monitor tick")
    ev(pop(r, 1000), fr(900), -28, 0.0, "2016 title")
    for k in range(5): ev(beep(r, 1000, 0.18), fr(1101) + k * 0.33, -26, 0.6)
    cue(fr(1101), "the test beeps at Ben's ear")
    ev(G.whoosh(0.25, r, peak=0.1, f_lo=900, f_hi=4000), fr(1147), -26, 0.0, "Ben jolts awake")
    ev(I.snare(0.7, r, 0.3), fr(1258), -28, 0.0, "the guard salutes")
    # ---- the pond ----
    bed(G.water_bed(fr(152), r, close=0.6), 1274, 1426, -38)
    bed(G.crickets(fr(152), r, voices=3), 1274, 1426, -42)
    for f, p, f0 in ((1283, -0.4, 300), (1290, 0.3, 260), (1364, -0.6, 320), (1372, 0.6, 280)): ev(quack(r, f0), fr(f), -26, p)
    cue(fr(1283), "mallard quacks; the end ducks on \"edge\"")
    ev(scribble(0.4, r, 14), fr(1473), -26, 0.0, "NIGHT 1 struck through")
    # ---- Florence ----
    bed(clack(r, fr(1658 - 1598)), 1598, 1658, -34)
    ev(pop(r, 1300), fr(1600), -28, 0.0, "the ticket")
    ev(train_whistle(r), fr(1630), -26, 0.3, "the train horn")
    bed(lp(colored(ns(fr(67)), r, 1.0), 400), 1658, 1725, -44)
    ev(pop(r, 1400), fr(1665), -24, 0.0, "the guard pops awake")
    # ---- whooshes on the big cuts ----
    for f in (96, 158, 418, 694, 856, 1234, 1274, 1426, 1596, 1658):
        ev(G.whoosh(0.35, r, peak=0.18, f_lo=400, f_hi=2600), fr(f) - 0.12, -34, r.uniform(-0.4, 0.4))
    return S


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
        fh.write("# Sound cues: First Night\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
