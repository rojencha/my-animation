"""Sound for "Hug, Not a Spreadsheet": an original warm ukulele/vibes score, synthesized SFX, the mix.

Run from anywhere:  python shorts/hug/audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Times are frames of the picture (src/videos/hug/story.ts).

Mix rule (user standard): voice unchanged, music +3 dB, SFX -6 dB, relative to the template's balance
(music bed ~10 LU under the voice, SFX events ~6 LU under it), then the whole mix to -14 LUFS.
"""
import os, sys, json
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHORT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(SHORT, "..", "..", "audio"))
from dsp import SR, ns, rng, lp, hp, bp, colored, smooth_noise, pan, st, place, dbg, integrated, true_peak, read_wav, write_wav, make_ir, convolve_st  # noqa: E402
import instruments as I  # noqa: E402
import sfx_gen as G  # noqa: E402

FPS, TOTAL = 30, 1185
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 100.0
Q = 60.0 / BPM
BAR = 4 * Q
F = I.m2f
CHORD = {"F": (53, 57, 60), "Dm": (50, 53, 57), "Bb": (58, 62, 65), "C7": (48, 52, 55, 58), "Gm": (55, 58, 62),
         "A7": (52, 55, 57, 61), "Fmaj7": (53, 57, 60, 64), "Bbmaj7": (58, 62, 65, 69), "C": (48, 52, 55)}
ROOT = {"F": 29, "Dm": 26, "Bb": 34, "C7": 36, "Gm": 31, "A7": 33, "Fmaj7": 29, "Bbmaj7": 34, "C": 36}
HOME = ["F", "Dm", "Bb", "C7"]
LAB = ["Fmaj7", "Bbmaj7", "Fmaj7", "C"]
SAD = ["Dm", "Bb", "Gm", "A7"]
# our theme, "Little Bids": a hopping ukulele/glock line (beat, midi, beats)
PH = [
    [(0, 72, .5), (.5, 69, .5), (1, 72, .5), (1.5, 77, 1.5), (3, 76, .5), (3.5, 74, .5), (4, 72, 1), (5, 69, .5), (5.5, 70, .5), (6, 72, .5), (6.5, 74, .5), (7, 72, 1)],
    [(0, 74, .5), (.5, 72, .5), (1, 70, 1), (2, 69, .5), (2.5, 67, .5), (3, 65, 1), (4, 67, .5), (4.5, 69, .5), (5, 72, 1), (6, 65, 2)],
    # the minor answer for the couples who split
    [(0, 69, 1), (1, 70, .5), (1.5, 69, .5), (2, 65, 1), (3, 64, 1), (4, 62, 2), (6, 61, 1), (7, 62, 1)],
]


class Band:
    def __init__(self):
        self.tracks = {k: np.zeros((2, N)) for k in ["bass", "chords", "melody", "drums", "pad"]}
        self.r = rng(2024)

    def add(self, k, x, t, gain=1.0, p=0.0):
        x = np.asarray(x, float)
        if t >= DUR or t < 0: return
        place(self.tracks[k], pan(x, p) if x.ndim == 1 else x, t, gain)

    def uke(self, t0, bars, prog=HOME, vel=0.5, until=None, drums=True):
        """bouncy strum: bass on 1 and 3, ukulele chord on 2 and 4 (and an off-beat skip), brushes"""
        for b in range(bars):
            c = prog[b % len(prog)]; tb = t0 + b * BAR
            for k in range(8):
                tq = tb + k * Q / 2
                if until is not None and tq >= until: return
                if k in (0, 4):
                    m = ROOT[c] + 12 + (0 if k == 0 else 7)
                    self.add("bass", I.pluck(F(m), vel * 0.9, self.r, dur=0.5, bright=0.3), tq, 1.0, -0.1)
                if k in (2, 6, 7):
                    a = 0.33 if k != 7 else 0.2
                    for j, m in enumerate(CHORD[c]): self.add("chords", I.pluck(F(m + 12), vel * a, self.r, dur=0.25, bright=0.7, pos=0.2), tq + j * 0.010, 0.6, 0.25)
                if drums and k % 2 == 0: self.add("drums", I.brush(vel * (0.5 if k % 4 else 0.3), self.r, 0.2), tq, 0.5, 0.15)

    def tune(self, t0, phrases, vel=0.5, inst="glock", until=None, tr=0):
        for i, ph in enumerate(phrases):
            tp = t0 + i * 2 * BAR
            for (b, m, d) in PH[ph]:
                ts = tp + b * Q
                if until is not None and ts >= until: return
                if inst == "glock": self.add("melody", I.glock(F(m + tr), vel, self.r, dur=max(0.8, d * Q * 2)), ts, 1.0, 0.1)
                elif inst == "box": self.add("melody", I.musicbox(F(m + tr), vel, self.r, dur=max(0.9, d * Q * 1.8)), ts, 1.0, 0.1)
                elif inst == "uke": self.add("melody", I.pluck(F(m + tr), vel, self.r, dur=max(0.4, d * Q * 1.2), bright=0.8, pos=0.14), ts, 1.0, 0.1)
                else: self.add("melody", I.vibes(F(m + tr), vel, self.r, dur=max(0.8, d * Q * 2)), ts, 1.0, 0.1)

    def pads(self, t0, bars, vel=0.3, prog=LAB, until=None, warm=900.0):
        for i in range(bars):
            tb = t0 + i * BAR
            if until is not None and tb >= until: return
            self.add("pad", st(I.pad([F(m) for m in CHORD[prog[i % len(prog)]]], min(BAR, until - tb) if until else BAR, vel, self.r, att=0.5, rel=0.8, warm=warm)), tb, 0.8)

    def ticks(self, a, b, notes=(77, 81, 84, 81), vel=0.2):
        for k in range(int(fr(b - a) / (Q / 2))): self.add("chords", I.pluck(F(notes[k % len(notes)]), vel, self.r, 0.2, bright=0.85), fr(a) + k * Q / 2, 0.5, 0.2)


def build_music():
    B = Band()
    # 0-4.7 s the narrator's question: a light, curious ukulele bounce
    B.uke(0.15, 2, prog=HOME, vel=0.4, until=fr(138))
    B.tune(0.3, [0], vel=0.32, inst="uke", until=fr(136))
    cue(0.15, "music: curious ukulele bounce")
    for j, m in enumerate((72, 76, 79)): B.add("melody", I.glock(F(m), 0.4, B.r, 1.0), fr(103) + j * 0.05, 0.6, 0.2)
    # 4.7-6.9 s Maya, tired: the band drops out, one low held pad
    B.pads(fr(140), 1, 0.18, prog=["Dm"], until=fr(206), warm=550)
    cue(fr(140), "music: drops to a tired pad")
    # 6.9-10.6 s Alex fixing everything: double-time staccato plucks, a little too fast
    for k in range(int(fr(318 - 210) / (Q / 4))):
        m = [72, 76, 79, 76, 74, 77, 81, 77][k % 8]
        B.add("chords", I.pluck(F(m), 0.24, B.r, 0.14, bright=0.9), fr(210) + k * Q / 4, 0.55, 0.15)
    for k in range(int(fr(318 - 210) / (Q / 2))): B.add("bass", I.pluck(F([41, 48][k % 2]), 0.5, B.r, 0.25, bright=0.3), fr(210) + k * Q / 2, 0.8)
    for f0, m in ((214, 84), (250, 86), (283, 88)): B.add("melody", I.glock(F(m), 0.45, B.r, 0.9), fr(f0), 0.6)
    cue(fr(210), "music: double-time plucks under Alex's fixes")
    # 10.6-14.4 s "I wanted a hug... not a quarterly strategy": a tender vibes note, then a deflating tuba
    for j, m in enumerate((65, 69, 72)): B.add("melody", I.vibes(F(m), 0.35, B.r, 1.6), fr(339) + j * 0.06, 0.7)
    for j, m in enumerate((46, 45, 44)): B.add("bass", I.brass(F(m), 0.4, 0.5, B.r, kind="tuba"), fr(399) + j * 0.34, 0.45)
    cue(fr(339), "music: vibes on \"hug\"")
    cue(fr(399), "music: deflating tuba on \"strategy\"")
    # 14.4-19.2 s the fixer and the feeler: a gentle uke and the theme on vibes
    B.uke(fr(434), 3, prog=HOME, vel=0.34, until=fr(574), drums=False)
    B.tune(fr(436), [1], vel=0.3, inst="vibes", until=fr(572))
    # 19.2-25.3 s perceived partner responsiveness: warm pads, a glock note on each tick, a chord on the name
    B.pads(fr(575), 3, 0.22, prog=LAB, until=fr(756), warm=1000)
    for f0, m in ((600, 77), (633, 81), (662, 84)): B.add("melody", I.glock(F(m), 0.45, B.r, 1.1), fr(f0), 0.65, 0.15)
    for m in (65, 69, 72, 77): B.add("melody", I.vibes(F(m), 0.4, B.r, 2.0), fr(684), 0.55)
    cue(fr(684), "music: warm chord on the name")
    # 25.3-29.7 s the wrong kind of support: hesitant minor plucks, a stop on "wrong"
    B.pads(fr(758), 2, 0.2, prog=["Dm", "Gm"], until=fr(846), warm=600)
    B.ticks(760, 846, notes=(62, 65, 69, 65), vel=0.16)
    # 29.7-35.6 s the question: the theme comes back, light, and lifts on "comfort"
    B.uke(fr(892), 4, prog=HOME, vel=0.36, until=fr(1066))
    B.tune(fr(894), [0, 1], vel=0.3, inst="glock", until=fr(1062))
    cue(fr(892), "music: the theme returns for the question")
    # 35.6-39.5 s love can ask: warm pad + vibes theme, button on "ask"
    B.pads(fr(1068), 2, 0.24, prog=["Bbmaj7", "Fmaj7"], until=fr(1180), warm=1100)
    B.tune(fr(1070), [1], vel=0.3, inst="vibes", until=fr(1132))
    for m in (53, 57, 60, 65): B.add("chords", I.pluck(F(m + 12), 0.45, B.r, 1.2, bright=0.6), fr(1135), 0.7)
    B.add("bass", I.pluck(F(41), 0.6, B.r, 1.5, bright=0.3), fr(1135), 1.0)
    B.add("melody", I.glock(F(89), 0.4, B.r, 1.8), fr(1135), 0.6)
    cue(fr(1135), "music: button chord on \"ask\"")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.5, "pad": 0.6}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1168)); fade[a:] = np.linspace(1, 0, N - a)
    m = m * fade
    ir = make_ir(1.3, 7, hf=0.6)
    return m + 0.2 * convolve_st(m, ir)[:, :N]


# ============================================================ sfx
def tvec(dur):
    return np.arange(ns(dur)) / SR


def pop(r, f=900):
    t = tvec(0.12)
    return np.sin(2 * np.pi * (f * (1 + 1.5 * np.exp(-t / 0.01))) * t) * np.exp(-t / 0.03)


def thud(r, f=55, dur=0.6):
    t = tvec(dur); n = len(t)
    return np.sin(2 * np.pi * (f + 70 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.18) + 0.3 * lp(colored(n, r, 0.0), 600) * np.exp(-t / 0.03)


def stamp(r):
    """a rubber stamp hitting paper on a desk: a low knock and a papery slap"""
    t = tvec(0.5); n = len(t)
    return thud(r, 70, 0.5) + 0.7 * bp(colored(n, r, 0.0), 700, 3500) * np.exp(-t / 0.02)


def flutter(dur, r, rate=17.0):
    """small wings taking off: fast bursts of feathery noise"""
    t = tvec(dur); n = len(t)
    beat = np.clip(np.sin(2 * np.pi * rate * t), 0, 1) ** 3
    env = np.interp(t, [0, 0.05, dur * 0.6, dur], [0, 1, 0.7, 0])
    return bp(colored(n, r, 0.3), 400, 4500) * beat * env


def beep(r, f=1000.0, dur=0.12):
    t = tvec(dur)
    return np.sin(2 * np.pi * f * t) * np.clip(np.minimum(t / 0.004, (dur - t) / 0.01), 0, 1)


def crt_hum(dur, r):
    """an old CRT: the 15.7 kHz whine is too high for most ears, so a mains hum, buzz and faint static"""
    t = tvec(dur); n = len(t)
    return 0.5 * np.sin(2 * np.pi * 60 * t) + 0.25 * np.sin(2 * np.pi * 120 * t) + 0.12 * np.sign(np.sin(2 * np.pi * 60 * t)) * 0.3 \
        + 0.3 * bp(colored(n, r, 0.0), 2000, 7000) * (0.7 + 0.3 * smooth_noise(n, r, 8))


def scribble(dur, r, rate=7.0):
    t = tvec(dur); n = len(t)
    strokes = np.clip(np.sin(2 * np.pi * rate * t + 2 * np.sin(2 * np.pi * 1.3 * t)), 0, 1) ** 0.6
    return bp(colored(n, r, 0.0), 2500, 6500) * strokes * np.minimum(1, np.minimum(t / 0.02, (dur - t) / 0.05))


def page_flip(r):
    t = tvec(0.18); n = len(t)
    return bp(colored(n, r, 0.0), 1200, 6000) * np.interp(t, [0, 0.03, 0.18], [0, 1, 0])


def page_tear(r, dur=0.45):
    """paper tearing: crackly bursts of fibres over a band of noise"""
    t = tvec(dur); n = len(t)
    crackle = (r.uniform(size=n) < 0.02).astype(float) * r.uniform(0.3, 1.0, n)
    y = bp(colored(n, r, 0.0), 1500, 7000) * 0.5 + bp(crackle, 1000, 8000) * 2.0
    return y * np.interp(t, [0, 0.03, dur * 0.8, dur], [0, 1, 0.8, 0])


def coin(r, f=3100.0):
    """a coin into a glass jar: a bright ring, a bounce, the jar answering low"""
    y = np.zeros(ns(0.8))
    for dt, a, ff in ((0.0, 1.0, f), (0.09, 0.45, f * 1.07), (0.15, 0.2, f * 0.96)):
        x = G.clink(r, ff, 0.35)
        k = ns(dt); y[k:k + len(x)] += a * x[: len(y) - k]
    t = tvec(0.8)
    return y + 0.25 * np.sin(2 * np.pi * 780 * t) * np.exp(-t / 0.2)


def glass_crack(r, dur=0.4):
    """a jar cracking: a sharp tick, then a running crackle of little high clicks"""
    t = tvec(dur); n = len(t)
    y = np.zeros(n)
    for k in range(14):
        a = ns(r.uniform(0, dur * 0.7) ** 1.5 / (dur * 0.7) ** 0.5); m = min(n - a, ns(0.03)); tl = np.arange(m) / SR
        y[a:a + m] += r.uniform(0.3, 1) * np.sin(2 * np.pi * r.uniform(3500, 7500) * tl) * np.exp(-tl / 0.004)
    y[: ns(0.02)] += hp(colored(ns(0.02), r, 0.0), 2500) * 1.5
    return y


def drain(dur, r):
    """the jar running dry: a gurgle of bubbles slowing down, ending in a hollow suck"""
    t = tvec(dur)
    env = np.interp(t, [0, 0.2, dur * 0.8, dur], [0, 1, 0.6, 0])
    return G.bubbles(dur, r, 18, 250, 1400, env=env)


def rain(dur, r):
    """steady rain on a window: wide noise bed plus close droplet ticks"""
    n = ns(dur)
    out = np.zeros((2, n))
    for ch in range(2):
        bed = lp(hp(colored(n, r, 0.3), 400), 6000) * (0.8 + 0.2 * smooth_noise(n, r, 0.5))
        drops = (r.uniform(size=n) < 0.0012).astype(float) * r.uniform(0.2, 1, n)
        out[ch] = bed + 1.2 * bp(drops, 2000, 6000)
    return out


def heartbreak(r):
    """a cartoon heart snapping: a crisp crack and a small hollow drop"""
    t = tvec(0.6)
    y = np.zeros(len(t))
    c = glass_crack(r, 0.2); y[: len(c)] += c
    y += 0.6 * np.sin(2 * np.pi * (500 - 300 * np.minimum(1, t / 0.4)) * t) * np.exp(-t / 0.15)
    return y


def ding(r):
    """a phone message tone: two clean sine bells a fifth apart"""
    t = tvec(0.8); y = np.zeros(len(t))
    for dt, f in ((0.0, 1318.5), (0.11, 1975.5)):
        k = ns(dt); tl = t[: len(t) - k]
        y[k:] += np.sin(2 * np.pi * f * tl) * np.exp(-tl / 0.18) * np.minimum(1, tl / 0.003)
    return y


def typing(dur, r, rate=9.0):
    n = ns(dur); y = np.zeros(n)
    tm = 0.0
    while tm < dur - 0.04:
        a = ns(tm); m = ns(0.025); tl = np.arange(m) / SR
        if a + m < n: y[a:a + m] += bp(colored(m, r, 0.0), 1800, 6000) * np.exp(-tl / 0.004) * r.uniform(0.5, 1)
        tm += r.uniform(0.6, 1.4) / rate
    return y


def swoosh_send(r):
    return G.whoosh(0.35, r, peak=0.25, f_lo=900, f_hi=5000)


def buzzer(r, dur=0.45):
    """a game-show wrong-answer buzz: two detuned square-ish tones, low"""
    t = tvec(dur)
    y = sum(np.tanh(4 * np.sin(2 * np.pi * f * t)) for f in (147.0, 155.0))
    return lp(y, 2400) * np.interp(t, [0, 0.01, dur - 0.06, dur], [0, 1, 1, 0])


def ratchet(dur, r, rate=16.0):
    """a gear / wrench ratchet: fast metallic clicks"""
    n = ns(dur); y = np.zeros(n)
    for k in range(int(dur * rate)):
        a = ns(k / rate); m = ns(0.02); tl = np.arange(m) / SR
        if a + m < n: y[a:a + m] += (np.sin(2 * np.pi * 3200 * tl) + 0.6 * bp(colored(m, r, 0.0), 2000, 7000)) * np.exp(-tl / 0.004)
    return y


def marker(r, dur=0.22):
    """a marker tick on card: a short squeaky stroke"""
    t = tvec(dur)
    f = 1800 + 900 * t / dur
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + bp(colored(len(t), r, 0.0), 2500, 6000)) * np.interp(t, [0, 0.02, dur * 0.7, dur], [0, 1, 0.8, 0])


def rumble(r, dur=1.2):
    """a small cartoon thunder grumble from the storm cloud"""
    t = tvec(dur); n = len(t)
    return lp(colored(n, r, 1.0), 180) * np.interp(t, [0, 0.08, 0.3, dur], [0, 1, 0.6, 0]) + 0.3 * lp(colored(n, r, 0.5), 600) * np.exp(-t / 0.08)


def laptop_close(r):
    t = tvec(0.25); n = len(t)
    return thud(r, 120, 0.25) * 0.6 + bp(colored(n, r, 0.0), 900, 4000) * np.exp(-t / 0.012)


def sparkle(r, dur=1.2):
    n = ns(dur); y = np.zeros(n)
    for k in range(10):
        a = ns(r.uniform(0, dur * 0.8)); m = ns(0.3); tl = np.arange(m) / SR
        if a + m < n: y[a:a + m] += np.sin(2 * np.pi * r.uniform(2500, 5200) * tl) * np.exp(-tl / 0.06) * r.uniform(0.3, 1)
    return y


def build_sfx():
    r = rng(2026)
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
        L = x.shape[-1]
        env = np.minimum(1, np.minimum(np.arange(L) / ns(0.2), (L - np.arange(L)) / ns(0.2)))
        place(S, (st(x) if x.ndim == 1 else x) * env * dbg(db) / (np.max(np.abs(x)) + 1e-9), fr(a))

    # ---- the flat: evening room tone, a few birds outside the window, all the way through ----
    bed(lp(colored(ns(DUR), r, 1.0), 350), 0, TOTAL, -44)
    bed(G.bird_chirps(DUR, r, density=0.15), 0, 1068, -52)
    cue(0, "room tone, birds faint outside")
    # ---- "I had the worst day" ----
    ev(pop(r, 700), fr(36), -30, 0.3, "the raincloud puffs in over Maya")
    ev(rumble(r), fr(40), -30, 0.3, "a little thunder from the storm cloud")
    ev(G.whoosh(0.3, r, peak=0.2, f_lo=300, f_hi=1800), fr(96), -28, -0.3, "the easel rolls in")
    for k in range(4): ev(marker(r, 0.14), fr(104) + k * 0.18, -32, -0.3)
    cue(fr(104), "the bars grow (rising blips)")
    # ---- "My boss dumped another project on me." ----
    ev(G.whoosh(0.35, r, peak=0.25, f_lo=500, f_hi=3000), fr(147), -28, 0.4)
    ev(thud(r, 60, 0.6), fr(157), -20, 0.4, "the folders slam down (kick)")
    for k in range(3): ev(page_flip(r), fr(158) + k * 0.06, -32, 0.4)
    # ---- Alex's three fixes ----
    for f0 in (212, 248, 281): ev(thud(r, 140, 0.12), fr(f0), -26, -0.2); ev(page_flip(r), fr(f0) + 0.02, -34, -0.2)
    cue(fr(212), "three pops: email, spreadsheet, boundaries")
    # ---- "I wanted a hug... not a quarterly strategy." ----
    ev(pop(r, 700), fr(333), -30, 0.4, "the thought bubble")
    ev(page_flip(r), fr(382), -28, -0.4, "the report is handed in")
    # ---- the fixer and the feeler ----
    ev(thud(r, 180, 0.18), fr(479), -24, -0.3, "the hard hat lands on Alex"); ev(ding(r), fr(479) + 0.02, -34, -0.3)
    ev(rumble(r), fr(540), -30, 0.3, "her raincloud is back")
    # ---- perceived partner responsiveness ----
    ev(page_flip(r), fr(575), -28, 0.0, "the dictionary page")
    for f0 in (600, 633, 662): ev(marker(r), fr(f0), -28, 0.1)
    cue(fr(600), "highlighter: understood, validated, cared for")
    ev(marker(r, 0.6), fr(684), -28, 0.0, "Maya underlines the headword")
    # ---- the wrong kind of support ----
    ev(G.whoosh(0.3, r, peak=0.2, f_lo=700, f_hi=3500), fr(757), -30, 0.0)
    ev(ratchet(0.35, r, rate=40.0), fr(760), -32, 0.0, "the receipt prints"); ev(ratchet(0.3, r, rate=40.0), fr(837), -32, 0.0, "the substitution prints")
    ev(marker(r, 0.5), fr(849), -26, 0.0, "Maya circles the substitute")
    ev(marker(r, 0.45), fr(860), -28, 0.0, "not what I ordered"); ev(pop(r, 600), fr(871), -32, 0.0, "one star")
    # ---- the question ----
    bed(typing(fr(40), r), 892, 932, -34)
    cue(fr(892), "Alex typing")
    ev(laptop_close(r), fr(932), -26, 0.2, "the laptop closes")
    for f0 in (973, 995, 1030): ev(marker(r, 0.35), fr(f0), -30, 0.0)
    ev(marker(r, 0.4), fr(1062), -28, 0.0, "COMFORT circled in chalk")
    ev(ding(r), fr(1066), -30, 0.0)
    # ---- love can ask ----
    ev(sparkle(r, 1.2), fr(1074), -32, 0.0, "the raincloud evaporates")
    # ---- whooshes on the cuts ----
    for f in (94, 140, 208, 318, 432, 890):
        ev(G.whoosh(0.28, r, peak=0.15, f_lo=400, f_hi=2600), fr(f) - 0.1, -36, r.uniform(-0.4, 0.4))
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
    from scipy.ndimage import minimum_filter1d
    c = dbg(ceil_db)
    need = np.minimum(1.0, c / np.maximum(np.max(np.abs(x), axis=0), 1e-9))
    k = max(1, ns(look))
    need = minimum_filter1d(need, 2 * k + 1, origin=-k)
    g = np.empty_like(need); y = 1.0; rc = np.exp(-1 / (SR * rel))
    for i, nv in enumerate(need):
        y = nv if nv < y else nv + (y - nv) * rc
        g[i] = y
    return x * g


def main():
    v, sr = read_wav(os.path.join(SHORT, "voice", "voice.wav"))
    assert sr == SR, sr
    v = st(v[0] if v.ndim > 1 else v)
    voice = np.zeros((2, N)); voice[:, : min(N, v.shape[1])] = v[:, :N]
    words = json.load(open(os.path.join(SHORT, "voice", "words.json")))
    print("music..."); music = build_music()
    print("sfx..."); sfx = build_sfx()
    Lv = integrated(voice)
    music *= dbg((Lv - 10 + 3) - integrated(music))
    sfx *= dbg((Lv - 6 - 6) - integrated(sfx))
    music *= duck(speech_spans(words), -3.0)
    mix = voice + music + sfx
    g = dbg(-14.0 - integrated(mix))
    mix, voice_s, music_s, sfx_s = mix * g, voice * g, music * g, sfx * g
    mix = limiter(mix, -3.0)
    for name, x in [("mix", mix), ("stem_voice", voice_s), ("stem_music", music_s), ("stem_sfx", sfx_s)]:
        write_wav(os.path.join(HERE, name + ".wav"), x)
    tp = true_peak(mix)
    rep = (f"mix: {integrated(mix):.1f} LUFS, true peak {tp:.1f} dBTP, {mix.shape[1] / SR:.3f} s\n"
           f"music {integrated(music_s) - integrated(voice_s):+.1f} LU vs voice, sfx {integrated(sfx_s) - integrated(voice_s):+.1f} LU vs voice")
    print(rep)
    with open(os.path.join(HERE, "cues.md"), "w") as fh:
        fh.write("# Sound cues: Hug, Not a Spreadsheet\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
