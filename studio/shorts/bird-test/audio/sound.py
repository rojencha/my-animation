"""Sound for "The Bird Test": an original warm ukulele/glockenspiel score, synthesized SFX, the mix.

Run from anywhere:  python shorts/bird-test/audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Times are frames of the picture (src/videos/birdtest/story.ts).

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

FPS, TOTAL = 30, 1545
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
    # 0-3.3 s the observation room: hushed music box, a held pad (a secret being told)
    B.pads(0.0, 2, 0.2, prog=["Dm", "Bb"], until=fr(98), warm=650)
    B.tune(0.3, [1], vel=0.28, inst="box", until=fr(96), tr=0)
    # 3.3-4.4 s "using a bird": a glock flourish as the finch takes off
    for j, m in enumerate((72, 77, 81, 84)): B.add("melody", I.glock(F(m), 0.5, B.r, 1.2), fr(103) + j * 0.06, 0.8, 0.2)
    cue(fr(103), "music: glock flourish, the finch takes off")
    # 4.4-13.2 s Seattle and the Love Lab: the theme on ukulele + glock
    B.uke(fr(132), 6, vel=0.5, until=fr(392))
    B.tune(fr(134), [0, 1, 0], vel=0.45, until=fr(392))
    cue(fr(132), "music: ukulele theme, Seattle")
    # 13.2-17 s the team watches: curious ticking plucks
    B.pads(fr(395), 2, 0.2, prog=LAB, until=fr(510))
    B.ticks(395, 466)
    B.add("melody", I.brass(F(62), 0.5, 0.55, B.r, kind="horn"), fr(466), 0.5)
    for m in (65, 69): B.add("melody", I.brass(F(m), 0.5, 0.45, B.r, kind="horn"), fr(466), 0.4)
    cue(fr(466), "music: horn stab, the observer is shocked")
    # 17-20.8 s "he spots something tiny": theme fragment, light
    B.uke(fr(512), 2, vel=0.38, until=fr(622), drums=False)
    B.tune(fr(513), [0], vel=0.35, inst="vibes", until=fr(622))
    # 20.8-30.8 s the bid and the three answers
    B.pads(fr(625), 2, 0.18, prog=["F", "Bb"], until=fr(735))
    B.ticks(625, 735, notes=(72, 77, 81, 77), vel=0.16)
    for j, m in enumerate((72, 76, 79, 84)): B.add("melody", I.glock(F(m), 0.55, B.r, 1.4), fr(757) + j * 0.05, 0.8)  # toward: bright arpeggio up
    cue(fr(757), "music: bright glock arpeggio on \"toward\"")
    B.uke(fr(760), 1, prog=["F"], vel=0.4, until=fr(795))
    B.add("melody", I.pluck(F(60), 0.45, B.r, 0.9, bright=0.25), fr(805), 0.8)  # away: one dull muted pluck
    cue(fr(805), "music: one dull pluck on \"away\"")
    for j, m in enumerate((46, 45)): B.add("bass", I.brass(F(m), 0.45, 0.75, B.r, kind="tuba"), fr(876) + j * 0.42, 0.45)  # against: tuba blat
    cue(fr(876), "music: tuba blat on \"against\"")
    # 30.8-36.8 s six years later: a pad swell under the calendar
    B.pads(fr(925), 2, 0.22, prog=["Dm", "C"], until=fr(985), warm=1000)
    # 32.8-37 s still together, 86%: the theme warm on vibes
    B.uke(fr(985), 3, prog=HOME, vel=0.42, until=fr(1108), drums=False)
    B.tune(fr(986), [0, 1], vel=0.4, inst="vibes", until=fr(1106))
    for j, m in enumerate((65, 69, 72, 77)): B.add("melody", I.glock(F(m + 12), 0.45, B.r, 1.4), fr(1078) + j * 0.05, 0.8)
    cue(fr(1078), "music: glock sparkle as the gauge lands on 86%")
    # 37-38.8 s the couples who split: the minor answer, slow
    B.pads(fr(1110), 1, 0.24, prog=["Dm"], until=fr(1165), warm=600)
    B.tune(fr(1112), [2], vel=0.3, inst="box", until=fr(1165), tr=-12)
    cue(fr(1110), "music: minor music box, the split")
    # 38.8-43.3 s the emotional bank account: warm uke, a glock note per coin
    B.uke(fr(1165), 4, prog=HOME, vel=0.4, until=fr(1298), drums=True)
    for f, m in ((1214, 84), (1276, 88)): B.add("melody", I.glock(F(m), 0.5, B.r, 1.2), fr(f), 0.7, 0.2)
    # 43.3-46 s the account runs dry: minor pad, descending plucks
    B.pads(fr(1300), 2, 0.24, prog=["Dm", "A7"], until=fr(1380), warm=600)
    for k, m in enumerate((74, 72, 70, 69, 67, 65, 64, 62)): B.add("melody", I.pluck(F(m), 0.35, B.r, 0.6, bright=0.5), fr(1306) + k * 0.2, 0.7)
    cue(fr(1306), "music: the line drains down in minor")
    # 46-48.4 s "it's not the big gestures. It's the birds.": the theme resolves, tender
    B.pads(fr(1380), 2, 0.22, prog=["Bbmaj7", "Fmaj7"], until=fr(1452), warm=1000)
    B.tune(fr(1404), [1], vel=0.36, inst="vibes", until=fr(1452))
    cue(fr(1420), "music: the theme resolves home on \"birds\"")
    # 48.4-51.5 s the phone: playful uke, button on "Seen"
    B.uke(fr(1452), 2, prog=["F", "C7"], vel=0.42, until=fr(1498))
    for m in (53, 57, 60, 65): B.add("chords", I.pluck(F(m + 12), 0.5, B.r, 0.9, bright=0.7), fr(1500), 0.7)
    B.add("bass", I.pluck(F(41), 0.7, B.r, 1.2, bright=0.3), fr(1500), 1.0)
    B.add("melody", I.glock(F(89), 0.5, B.r, 1.5), fr(1500), 0.7)
    cue(fr(1500), "music: button chord on \"seen\"")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.5, "pad": 0.6}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    fade = np.ones(N); a = ns(fr(1525)); fade[a:] = np.linspace(1, 0, N - a)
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


def build_sfx():
    r = rng(2024)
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

    def room(a, b):
        bed(lp(colored(ns(fr(b - a)), r, 1.0), 350), a, b, -44)
        bed(G.bird_chirps(fr(b - a), r, density=0.2), a, b, -50)

    def garden(a, b, song=False):
        bed(G.breeze(fr(b - a), r, 0.6), a, b, -42)
        bed(G.bird_chirps(fr(b - a), r, density=0.5), a, b, -40)
        if song: bed(G.bird_chirps(fr(b - a), r, density=1.2, kind="blackbird"), a, b, -32)

    def obs(a, b):
        bed(crt_hum(fr(b - a), r), a, b, -40)
        for k in range(int(fr(b - a) / 1.2)): ev(beep(r, 2093, 0.04), fr(a) + 0.3 + k * 1.2, -44, -0.4)

    # ---- the observation room (hook) ----
    obs(0, 100)
    cue(0, "observation room: CRT hum, tally blips")
    # ---- the garden: the finch takes off and flies at the lens ----
    garden(100, 132)
    ev(flutter(0.6, r), fr(103), -26, 0.2, "the finch takes off (wing flutter)")
    ev(G.whoosh(0.4, r, peak=0.6, f_lo=600, f_hi=4000), fr(110), -26, 0.0, "the finch flies past the lens")
    ev(flutter(0.3, r, 21), fr(112), -30, -0.3)
    # ---- Seattle ----
    bed(G.breeze(fr(100), r, 0.5), 132, 232, -44)
    bed(lp(colored(ns(fr(100)), r, 1.0), 300), 132, 232, -46)
    bed(G.bird_chirps(fr(100), r, density=0.3), 132, 232, -44)
    ev(pop(r, 1100), fr(138), -26, 0.0, "the title pops")
    ev(pop(r, 1300), fr(207), -26, 0.0, "the Love Lab sign pops")
    # ---- the apartment ----
    room(232, 395)
    for k in range(9): ev(beep(r, 1760, 0.035), fr(322) + k * fr(68) / 9, -36, 0.3)
    ev(pop(r, 1500), fr(390), -28, 0.0, "the couples counter ticks to 130")
    cue(fr(322), "counter ticks")
    # ---- the team watches ----
    obs(395, 510)
    ev(G.whoosh(0.25, r, peak=0.1, f_lo=900, f_hi=4000), fr(466) - 0.05, -30, 0.0, "the observer jolts")
    room(510, 565)
    # ---- the bird in the garden sings ----
    garden(565, 625, song=True)
    cue(fr(568), "the bird sings")
    # ---- the bid ----
    room(625, 925)
    ev(pop(r, 1000), fr(668), -24, 0.0, "the bid bubble pops up")
    for k in range(3): ev(thud(r, 90, 0.25), fr(698) + k * 0.42, -32, 0.0)
    cue(fr(698), "soft heartbeat pulse on the bubble")
    ev(stamp(r), fr(757), -22, -0.1, "TOWARD stamp")
    ev(stamp(r), fr(805), -22, 0.0, "AWAY stamp")
    ev(stamp(r), fr(876), -20, 0.1, "AGAINST stamp")
    # ---- six years later: the calendar ----
    room(925, 1110)
    for k in range(7): ev(page_flip(r), fr(928) + k * 0.2, -32, r.uniform(-0.2, 0.2))
    ev(page_tear(r), fr(966), -26, 0.0, "calendar pages flip, the last one tears")
    # ---- 86% ----
    for k in range(12): ev(beep(r, 1200 + 60 * k, 0.04), fr(1050) + k * fr(28) / 12, -36, 0.2)
    ev(G.clink(r, 2400, 0.4), fr(1078), -28, 0.0, "the gauge lands on 86%")
    # ---- 33%: rain ----
    bed(rain(fr(55), r), 1110, 1165, -34)
    ev(heartbreak(r), fr(1118), -22, 0.0, "the heart breaks")
    for k in range(6): ev(beep(r, 900 - 40 * k, 0.05), fr(1134) + k * 0.13, -36, 0.2)
    cue(fr(1110), "rain on the window")
    # ---- the bank account jar ----
    room(1165, 1300)
    ev(G.whoosh(0.2, r, peak=0.12, f_lo=1200, f_hi=4500), fr(1204), -36, 0.0)
    ev(coin(r, 3100), fr(1213), -22, 0.1, "a coin drops into the jar")
    ev(G.whoosh(0.2, r, peak=0.12, f_lo=1200, f_hi=4500), fr(1266), -36, 0.0)
    ev(coin(r, 3400), fr(1275), -22, -0.1, "a second coin")
    # ---- the account runs dry ----
    bed(rain(fr(80), r), 1300, 1380, -36)
    ev(drain(1.7, r), fr(1306), -26, 0.0, "the jar drains")
    ev(glass_crack(r), fr(1352), -22, 0.0, "the jar cracks")
    # ---- the big gestures ----
    room(1380, 1420)
    ev(scribble(0.3, r, 13), fr(1394), -26, 0.0, "the big gestures are crossed out")
    garden(1420, 1452, song=True)
    cue(fr(1420), "garden hero: the bird sings")
    # ---- the phone ----
    room(1452, 1545)
    ev(swoosh_send(r), fr(1456), -26, 0.0, "meme sent (swoosh)")
    bed(typing(fr(30), r), 1470, 1500, -34)
    cue(fr(1470), "typing")
    ev(ding(r), fr(1500), -24, 0.0, "the \"Seen\" ding")
    # ---- whooshes on the big cuts ----
    for f in (100, 132, 232, 395, 565, 625, 925, 1110, 1165, 1300, 1420, 1452):
        ev(G.whoosh(0.3, r, peak=0.16, f_lo=400, f_hi=2600), fr(f) - 0.1, -34, r.uniform(-0.4, 0.4))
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
        fh.write("# Sound cues: The Bird Test\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
