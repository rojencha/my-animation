"""Sound for "Catching" (why yawns spread): an original lazy-morning score, synthesized SFX (yawns included), the mix.

Run from shorts/yawn:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Times are frames of the picture (src/videos/yawn/story.ts).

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

FPS, TOTAL = 30, 1760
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
CHORD = {"F": (53, 57, 60), "C": (60, 64, 67), "G": (55, 59, 62), "Dm": (50, 53, 57), "Am": (57, 60, 64), "Bb": (58, 62, 65),
         "Gm": (55, 58, 62), "C7": (60, 64, 67, 70), "A7": (57, 61, 64, 67), "Em": (52, 55, 59), "Fmaj7": (53, 57, 60, 64)}
ROOT = {"F": 29, "C": 36, "G": 31, "Dm": 38, "Am": 33, "Bb": 34, "Gm": 31, "C7": 36, "A7": 33, "Em": 40, "Fmaj7": 29}
PROG = ["F", "Dm", "Bb", "C7"]
WARM = ["F", "Am", "Bb", "C"]
TENSE = ["Dm", "Gm", "A7", "Dm"]
# our theme, "Catching": a lazy figure that stretches up and sinks back down, like a yawn (beats from the phrase start)
PH = [
    [(0, 72, .5), (.5, 74, .5), (1, 77, 1.5), (2.5, 76, .5), (3, 74, .5), (3.5, 72, .5), (4, 69, 1), (5, 70, .5), (5.5, 72, .5), (6, 65, 2)],
    [(0, 69, .5), (.5, 72, .5), (1, 77, 1), (2, 81, 1.5), (3.5, 79, .5), (4, 77, .5), (4.5, 76, .5), (5, 74, 1), (6, 72, 2)],
    [(0, 77, 1), (1, 76, .5), (1.5, 74, .5), (2, 72, 1), (3, 69, 1), (4, 70, 1), (5, 67, 1), (6, 65, 2)],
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
    # 0 - 4 s the hook: a sleepy vibes theme over soft pizz; a tuba yawn-bend on "yawn" (f 15) and again on "yawn" (f 80)
    B.pizz(0.0, 2, prog=PROG, vel=0.38, until=fr(118), drums=False)
    B.tune(0.15, [0], vel=0.4, inst="vibes", until=fr(116))
    for f0 in (13, 78): B.add("bass", I.brass(F(41), 0.75, 0.6, B.r, kind="tuba", scoop=-10.0, fall=-5.0), fr(f0), 0.8)
    cue(0.0, "music: sleepy vibes theme; tuba yawn-bends on \"yawn\" (f 15, 80)")
    # 4 - 13.6 s the train: a lazy commuter walk; each hop of the yawn adds a rising pluck run; a stop on "bored." (f 359)
    B.pizz(fr(120), 8, prog=WARM, vel=0.48, until=fr(357), walk=True)
    B.tune(fr(122), [0, 1], vel=0.42, inst="glock", until=fr(350))
    for k, f0 in enumerate((189, 245, 284, 318)):
        for j, m in enumerate((72, 76, 79, 84)): B.add("melody", I.pluck(F(m + 2 * k), 0.4 + 0.05 * k, B.r, 0.5, bright=0.7), fr(f0) + j * 0.06, 0.7, 0.2)
    B.pizz(fr(375), 1, prog=["F"], vel=0.4, until=fr(405), drums=False)
    for j, m in enumerate((72, 74, 77, 81, 84, 89)): B.add("melody", I.glock(F(m), 0.4, B.r, 0.7), fr(378) + j * 0.08, 0.7, 0.3 * np.sin(j))
    cue(fr(357), "music: stops on \"bored.\"; a glock run on \"spreads\"")
    # 13.6 - 15 s why? two plucks, then the eye-zoom cymbal swell
    for k, m in enumerate((69, 74)): B.add("melody", I.pluck(F(m), 0.55, B.r, 0.5), fr(416) + k * 0.22, 0.8)
    B.add("fx", I.cymbal(0.4, B.r, 1.3, bright=0.8), fr(436), 0.7)
    # 15 - 20.8 s inside the head: a mechanical pluck ostinato + pads; a bright chord on "fan" (f 591)
    B.pads(fr(452), 4, 0.28, prog=["Dm", "Bb", "F", "C"], until=fr(620), warm=1200)
    for k in range(int(fr(170) / (Q / 2))): B.add("chords", I.pluck(F([62, 69, 65, 69][k % 4]), 0.3, B.r, 0.25, bright=0.8), fr(452) + k * Q / 2, 0.6, 0.2)
    for m in (65, 69, 72, 77): B.add("melody", I.glock(F(m + 12), 0.55, B.r, 1.4), fr(590), 0.7)
    cue(fr(590), "music: chord sparkle on \"fan\"")
    # 20.8 - 23.3 s winter: music box + triangle bells; 23.3 - 27.9 s desert: a slow, heavy tuba in the heat
    B.tune(fr(626), [1], vel=0.42, inst="box", until=fr(698))
    for k in range(6): B.add("fx", I.triangle(0.25, B.r, 1.0, f=2100 + 180 * (k % 2)), fr(626) + k * Q, 0.5, 0.3)
    for k, m in enumerate((41, 40, 38, 36, 41, 40)): B.add("bass", I.brass(F(m), Q * 1.6, 0.6, B.r, kind="tuba"), fr(702) + k * Q * 2, 0.8)
    B.pads(fr(702), 3, 0.22, prog=["Dm", "Gm", "A7"], until=fr(835), warm=600)
    B.add("melody", I.brass(F(45), 0.6, 0.6, B.r, kind="tuba", fall=-6.0), fr(806), 0.8)
    cue(fr(702), "music: winter music box -> heavy desert tuba; a deflating tuba on \"can't cool\"")
    # 27.9 - 31.2 s the jump and the race: a snare roll building, timpani on "jump" (f 873) and "race" (f 915)
    for k in range(int(fr(95) / (Q / 4))): B.add("drums", I.snare(0.2 + 0.25 * k / 50, B.r, 0.12), fr(838) + k * Q / 4, 0.5, 0.1)
    for f0 in (873, 915): B.add("bass", I.timpani(F(33), 0.9, B.r, 1.6), fr(f0), 0.9)
    cue(fr(838), "music: snare roll; timpani on \"jump\" and \"race\"")
    # 31.2 - 34.1 s shifting gears: the ostinato speeds up after the lever (f 970), a horn on "gears"
    for k in range(int(fr(34) / (Q / 2))): B.add("chords", I.pluck(F([62, 69][k % 2]), 0.3, B.r, 0.25, bright=0.8), fr(936) + k * Q / 2, 0.6)
    for k in range(int(fr(50) / (Q / 4))): B.add("chords", I.pluck(F([65, 72, 69, 77][k % 4]), 0.32, B.r, 0.2, bright=0.9), fr(972) + k * Q / 4, 0.6)
    for m in (53, 60, 65): B.add("melody", I.brass(F(m), 0.6, 0.6, B.r, kind="horn"), fr(978), 0.6)
    # 34.1 - 36 s back on the train: the theme returns
    B.pizz(fr(1024), 2, prog=WARM, vel=0.42, until=fr(1078), walk=True)
    B.tune(fr(1026), [2], vel=0.38, inst="vibes", until=fr(1076))
    # 36 - 39.2 s the rings: warm pads; a chime per ring (family f 1104, friends f 1118), a muted low note for strangers (f 1149)
    B.pads(fr(1080), 3, 0.3, prog=["F", "Am", "Bb"], until=fr(1172), warm=1100)
    for f0, ms in ((1104, (77, 81, 84)), (1118, (72, 77, 81))):
        for m in ms: B.add("melody", I.glock(F(m), 0.45, B.r, 1.2), fr(f0), 0.7)
    B.add("melody", I.pluck(F(48), 0.6, B.r, 0.6, bright=0.2), fr(1149), 0.8)
    cue(fr(1104), "music: chimes for family and friends; a dull pluck for strangers")
    # 39.2 - 41.3 s the nursery: a music box; a glock ping on "four" (f 1219)
    B.tune(fr(1176), [0], vel=0.36, inst="box", until=fr(1236))
    B.add("melody", I.glock(F(88), 0.6, B.r, 1.4), fr(1219), 0.8)
    # 41.3 - 45.2 s the dog: bouncy pizz; a counting glock run for "21 of 29" (f 1271-1295)
    B.pizz(fr(1240), 4, prog=["F", "C", "Dm", "Bb"], vel=0.48, until=fr(1355), walk=True)
    for k in range(21): B.add("melody", I.glock(F(72 + (k * 2) % 17), 0.28, B.r, 0.35), fr(1271) + k * (24 / 21) / FPS, 0.6, 0.4 * np.sin(k))
    B.add("bass", I.brass(F(41), 0.7, 0.55, B.r, kind="tuba", scoop=-10.0, fall=-5.0), fr(1310), 0.8)
    cue(fr(1271), "music: a counting run for the 21 dogs; a tuba yawn as the dog catches it")
    # 45.2 - 48.7 s the womb: soft pads + music box
    B.pads(fr(1357), 3, 0.24, prog=["Fmaj7", "Am", "Bb"], until=fr(1458), warm=700)
    B.tune(fr(1360), [2], vel=0.3, inst="box", slow=1.3, until=fr(1455))
    # 48.7 - 58.7 s together: the full warm theme; the last note on "friend" (f 1697), held to the end
    B.pizz(fr(1462), 7, prog=WARM, vel=0.46, until=fr(1690), walk=True)
    B.tune(fr(1464), [0, 1, 2], vel=0.42, inst="vibes", until=fr(1690))
    B.pads(fr(1462), 8, 0.26, prog=WARM, warm=1000)
    for m in (65, 69, 72, 77): B.add("melody", I.musicbox(F(m + 12), 0.45, B.r, 2.6), fr(1697), 0.9)
    cue(fr(1697), "music: last chord on \"friend\"")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.55, "pad": 0.55, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1730)); fade[a:] = np.linspace(1, 0, N - a)
    m = m * fade
    ir = make_ir(1.2, 7, hf=0.6)
    return m + 0.18 * convolve_st(m, ir)[:, :N]


# ============================================================ sfx
def yawn_s(r, base=120.0, dur=1.1, scale=1.0, dog=False):
    """a synthesized yawn: a breathy inhale rising into a long open 'aaah' that sinks to a closing 'mm'"""
    n = ns(dur); t = np.arange(n) / SR
    if dog:
        f0 = base * G._track(n, [(0, 1.0), (dur * 0.35, 1.6), (dur * 0.7, 1.25), (dur, 0.9)], t)
        forms = G.vowel_track(n, [(0, "a"), (dur * 0.4, "a"), (dur, "u")])
    else:
        f0 = base * G._track(n, [(0, 0.95), (dur * 0.3, 1.45), (dur * 0.55, 1.3), (dur, 0.75)], t)
        forms = G.vowel_track(n, [(0, "A"), (dur * 0.25, "a"), (dur * 0.6, "o"), (dur * 0.9, "u"), (dur, "u")])
    amp = np.interp(t, [0, dur * 0.2, dur * 0.35, dur * 0.8, dur], [0.15, 0.6, 1.0, 0.7, 0])
    y = G.vox(f0, forms, amp, r, scale, tilt=1.1, breath=0.7 if not dog else 0.4)
    inhale = bp(r.standard_normal(n), 400, 3500, 1) * np.interp(t, [0, dur * 0.22, dur * 0.35], [0, 0.7, 0]) * 0.6
    return fades(y + inhale, 0.01, 0.06)


def train_clack(r):
    n = ns(0.18); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (90 + 60 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.05) + 0.4 * bp(colored(n, r, 0.0), 600, 3000) * np.exp(-t / 0.02)


def heartbeat(r):
    out = np.zeros(ns(0.6))
    for dt, a in ((0.0, 1.0), (0.18, 0.7)):
        n = ns(0.15); t = np.arange(n) / SR
        x = lp(np.sin(2 * np.pi * 55 * t) * np.exp(-t / 0.04) + 0.5 * colored(n, r, 1.0) * np.exp(-t / 0.02), 300) * a
        k = ns(dt); out[k:k + n] += x[: len(out) - k]
    return out


def whir(dur, f0, f1, r):
    n = ns(dur); t = np.arange(n) / SR
    f = f0 + (f1 - f0) * np.minimum(1, t / (dur * 0.6))
    blade = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return 0.4 * blade * (1 + 0.5 * np.sin(2 * np.pi * np.cumsum(f / 5) / SR)) + bp(colored(n, r, 0.0), 500, 2500) * 0.6


def build_sfx():
    r = rng(5309)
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
    for a, b in [(0, 452), (1024, 1080), (1462, TOTAL)]:
        bed(lp(colored(ns(fr(b - a)), r, 1.6), 180) + 0.25 * bp(colored(ns(fr(b - a)), r, 0.8), 300, 1200), a, b, -34)
        for k in range(int(fr(b - a) / 0.86)): ev(train_clack(r), fr(a) + k * 0.86 + (0.12 if k % 2 else 0), -36, -0.2 if k % 2 else 0.2)
    cue(0.0, "amb: the train rumble + wheel clacks")
    for a, b in [(452, 624), (936, 1024)]: bed(hum(fr(b - a), r, 50.0) + 0.3 * lp(colored(ns(fr(b - a)), r, 1.0), 400), a, b, -38)
    bed(whir(fr(150), 6.0, 22.0, r), 474, 624, -30)
    cue(fr(474), "the fan spins up")
    bed(G.breeze(fr(76), r, 0.8, gust=0.3, bright=1400), 624, 700, -34)
    bed(G.crickets(fr(137), r, voices=5), 700, 837, -36)
    cue(fr(700), "amb: desert heat buzz")
    bed(G.breeze(fr(53), r, 1.6, gust=0.6, bright=900) + 0.5 * lp(colored(ns(fr(53)), r, 1.4), 300), 837, 890, -28)
    cue(fr(837), "amb: wind roaring past the open door")
    bed(G.babble(fr(46), r, 150, 1.0, rate=3.5, active=0.6), 890, 936, -38)
    bed(G.bird_chirps(fr(95), r, density=0.4), 1080, 1175, -38)
    bed(G.babble(fr(65), r, 260, 1.25, rate=4.5, active=0.4), 1175, 1240, -42)
    bed(lp(colored(ns(fr(117)), r, 1.5), 250), 1240, 1357, -44)
    for k in range(int(fr(105) / 0.85)): ev(heartbeat(r), fr(1357) + k * 0.85, -32, 0.0)
    cue(fr(1357), "amb: the ultrasound heartbeat")
    # ---- whooshes on cuts ----
    for f in [60, 120, 189, 222, 273, 312, 346, 512, 574, 700, 752, 1050, 1300, 1405, 1605]:
        ev(G.whoosh(0.35, r, peak=0.18, f_lo=400, f_hi=2600), fr(f) - 0.12, -30, r.uniform(-0.4, 0.4))
    ev(G.whoosh(0.7, r, peak=0.75, f_lo=200, f_hi=3000, air=0.3), fr(436), -24, 0.0, "push into Sam's eye")
    # ---- the yawns (each opens 6 f before its cue frame) ----
    YAWNS = [  # (frame, base Hz, scale, db, pan, label)
        (9, 125, 1.0, -20, 0.0, "Sam's hook yawn"), (77, 100, 0.95, -22, 0.2, "the reader yawns"),
        (193, 125, 1.0, -21, 0.0, "Sam yawns"), (245, 95, 0.92, -21, 0.1, "the man yawns"), (284, 210, 1.15, -21, -0.1, "the woman yawns"),
        (318, 90, 0.9, -21, 0.2, "the conductor yawns"),
        (350, 125, 1.0, -30, -0.3, ""), (360, 95, 0.92, -30, 0.3, ""), (366, 170, 1.05, -31, 0.5, ""), (372, 210, 1.15, -30, -0.2, ""),
        (384, 100, 0.95, -31, 0.4, ""), (395, 90, 0.9, -31, -0.5, ""),
        (646, 115, 1.0, -26, -0.3, "winter: yawn"), (660, 105, 0.95, -26, 0.1, ""), (674, 90, 0.9, -26, 0.4, ""),
        (851, 110, 0.95, -22, 0.2, "the paratrooper yawns"), (897, 130, 1.0, -22, 0.0, "the sprinter yawns"),
        (1030, 125, 1.0, -22, 0.0, ""), (1054, 95, 0.92, -22, 0.1, ""),
        (1084, 125, 1.0, -25, 0.0, ""), (1102, 200, 1.12, -25, -0.4, "family yawns"), (1106, 95, 0.92, -25, 0.4, ""),
        (1116, 140, 1.0, -28, -0.5, "friends yawn"), (1120, 220, 1.15, -28, 0.5, ""), (1124, 120, 1.0, -28, 0.2, ""),
        (1182, 200, 1.12, -24, 0.0, "the teacher yawns"), (1214, 290, 1.3, -24, 0.2, "the four-year-old yawns"),
        (1250, 125, 1.0, -24, -0.2, "Sam yawns at home"), (1412, 210, 1.12, -25, -0.2, "the mother yawns"),
        (1470, 125, 1.0, -30, 0.0, ""), (1486, 95, 0.92, -31, 0.3, ""), (1500, 210, 1.15, -31, -0.3, ""), (1520, 100, 0.95, -32, 0.4, ""),
        (1688, 125, 1.0, -19, 0.0, "Sam yawns at you"),
    ]
    for f0, base, sc, db, p, what in YAWNS: ev(yawn_s(r, base * r.uniform(0.97, 1.03), 1.0 + 0.15 * r.random(), sc), fr(f0 - 6), db, p, what)
    ev(yawn_s(r, 420, 0.9, 1.4, dog=True), fr(1302), -23, 0.2, "the dog's squeaky yawn")
    # ---- events ----
    ev(pop(r, 1200), fr(414), -26, 0.2, "the question mark pops")
    ev(crinkle(r, 0.5), fr(66), -30, 0.2, "the newspaper lowers")
    for k in range(4): ev(G.stroll_step(r, 0.3), fr(300) + k * 0.26, -32, 0.3)
    ev(G.whoosh(0.5, r, peak=0.4, f_lo=600, f_hi=4000, air=0.5), fr(588), -24, 0.0, "the fan kicks on")
    ev(G.whoosh(0.8, r, peak=0.5, f_lo=200, f_hi=1500, air=0.6), fr(796), -24, 0.0, "hot air puff")
    ev(oof_s(r), fr(824), -28, 0.0, "a hot cough")
    ev(thud(r, 80, 0.4), fr(968), -22, -0.2, "the lever clunks into gear")
    for k in range(10): ev(tick(r, k % 2 == 0), fr(972) + k * 0.09, -30, -0.3)
    ev(pop(r, 1500), fr(1219), -28, 0.0)
    for k in range(21): ev(pop(r, 900 + 30 * k), fr(1271) + k * (24 / 21) / FPS, -34, 0.3 * np.sin(k))
    for k in range(4): ev(thud(r, 140, 0.15), fr(1325) + k * 0.33, -34, 0.3)
    cue(fr(1325), "tail thumps")
    return S


def oof_s(r):
    return G.oof(r, "ugh", base=130)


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
        fh.write("# Sound cues: Catching\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
