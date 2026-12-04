"""Sound for "The 'I'll Start Monday' Illusion": an original bouncy score, synthesized SFX, and the mix.

Run from shorts/start-monday:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Everything is synthesized with the template's own
instruments (remotion-shorts/audio: dsp.py, instruments.py, sfx_gen.py); times are frames of the picture
(src/videos/monday/story.ts), so any picture timing change means running this again.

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

FPS, TOTAL = 30, 1500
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
CHORD = {"C": (60, 64, 67), "Am": (57, 60, 64), "F": (53, 57, 60), "G7": (55, 59, 62, 65), "Dm": (50, 53, 57), "E7": (52, 56, 59, 62)}
ROOT = {"C": 36, "Am": 33, "F": 29, "G7": 31, "Dm": 38, "E7": 40}
FIFTH = {"C": 43, "Am": 40, "F": 36, "G7": 38, "Dm": 45, "E7": 47}
PROG = ["C", "F", "G7", "C"]
MINOR = ["Am", "F", "Dm", "E7"]
# our theme, "Starting Monday": a skipping two-bar tune (beats from the phrase start)
PH = [
    [(0, 72, .5), (.5, 74, .5), (1, 76, 1), (2, 79, 1), (3, 76, .5), (3.5, 74, .5), (4, 72, 1), (5, 67, 1), (6, 72, 2)],
    [(0, 77, .5), (.5, 76, .5), (1, 74, 1), (2, 77, 1), (3, 81, 1), (4, 79, 1.5), (5.5, 77, .5), (6, 76, 2)],
    [(0, 69, 1), (1, 72, 1), (2, 76, 1.5), (3.5, 74, .5), (4, 72, 1), (5, 71, 1), (6, 69, 2)],
    [(0, 76, .5), (.5, 74, .5), (1, 72, 1), (2, 74, 1), (3, 71, 1), (4, 72, 4)],
]


class Band:
    def __init__(self):
        self.tracks = {k: np.zeros((2, N)) for k in ["bass", "chords", "melody", "drums", "pad", "fx"]}
        self.r = rng(2031)

    def add(self, k, x, t, gain=1.0, p=0.0):
        x = np.asarray(x, float)
        if t >= DUR or t < 0: return
        place(self.tracks[k], pan(x, p) if x.ndim == 1 else x, t, gain)

    def bounce(self, t0, bars, prog=PROG, vel=0.6, light=False, drums=True, until=None, drop=None):
        """oom-pah; drop = {"drums": t, "chords": t, "bass": t} cut-off times (runners quitting)"""
        drop = drop or {}
        for b in range(bars):
            c = prog[b % len(prog)]
            tb = t0 + b * BAR
            for beat in range(4):
                tq = tb + beat * Q
                if until is not None and tq >= until: return
                if beat in (0, 2):
                    if tq < drop.get("bass", 1e9):
                        root = ROOT[c] if beat == 0 else FIFTH[c]
                        if light: self.add("bass", I.pluck(F(root + 12), vel * 0.8, self.r, dur=0.6, bright=0.3), tq, 1.0, -0.1)
                        else: self.add("bass", I.brass(F(root), Q * 0.7, vel, self.r, kind="tuba"), tq, 1.0, -0.1)
                    if drums and not light and tq < drop.get("drums", 1e9): self.add("drums", I.snare(vel * 0.25, self.r, 0.2, tune=1.4, snappy=0.5), tq, 0.5, 0.1) if beat == 2 else None
                else:
                    if tq < drop.get("chords", 1e9):
                        for m in CHORD[c]: self.add("chords", I.pluck(F(m), vel * 0.4, self.r, dur=0.35, bright=0.6), tq, 0.6, 0.25)
                    if drums and not light and tq < drop.get("drums", 1e9): self.add("drums", I.brush(vel * 0.5, self.r, 0.25), tq, 0.6, 0.15)

    def tune(self, t0, phrases, vel=0.6, inst="glock", transpose=0, until=None):
        for i, ph in enumerate(phrases):
            tp = t0 + i * 2 * BAR
            for (b, m, d) in PH[ph]:
                if until is not None and tp + b * Q >= until: return
                if inst == "box": x = I.musicbox(F(m + transpose), vel, self.r, dur=max(0.8, d * Q * 1.8))
                elif inst == "glock": x = I.glock(F(m + transpose), vel, self.r, dur=max(0.6, d * Q * 1.6))
                elif inst == "vibes": x = I.vibes(F(m + transpose), vel, self.r, dur=max(0.8, d * Q * 2))
                else: x = I.brass(F(m + transpose - 12), d * Q * 0.92, vel, self.r, kind="horn")
                self.add("melody", x, tp + b * Q, 1.0, 0.1)

    def pads(self, t0, bars, vel=0.35, prog=PROG, until=None, warm=900.0):
        for i in range(bars):
            tb = t0 + i * BAR
            if until is not None and tb >= until: return
            self.add("pad", st(I.pad([F(m) for m in CHORD[prog[i % len(prog)]]], BAR, vel, self.r, att=0.5, rel=0.8, warm=warm)), tb, 0.8)


def build_music():
    B = Band()
    # 0 - 4.6 s Sunday night: the theme on music box over a soft pad; light plucks join on "Gym"
    B.pads(0.0, 3, 0.25, until=fr(137))
    B.tune(0.2, [0, 1], vel=0.5, inst="box", until=fr(133))
    B.bounce(fr(52), 2, vel=0.4, light=True, until=fr(133))
    cue(0.0, "music: Sunday night, music-box theme + pad, plucks from \"Gym\"")
    B.add("fx", I.cymbal(0.35, B.r, 1.6, bright=0.8), fr(133), 0.6)
    # 4.6 - 12.6 s Wharton lab: pizzicato + vibes, building to the New Year spike (cymbal + horn stab)
    t1 = fr(137)
    B.bounce(t1, 8, vel=0.45, light=True, prog=["C", "Am", "F", "G7"], until=fr(377))
    B.tune(t1 + BAR, [0, 1, 3], vel=0.4, inst="vibes", until=fr(328))
    for m in (60, 64, 67, 72): B.add("melody", I.brass(F(m), 0.9, 0.7, B.r, kind="horn"), fr(331), 0.6)
    B.add("fx", I.cymbal(0.55, B.r, 2.0), fr(331), 0.8)
    cue(t1, "music: lab, pizzicato + vibes; horn stab + cymbal on the New Year spike (f 331)")
    # 12.6 - 16.1 s the gym: full oom-pah band, theme on glock
    t2 = fr(377)
    B.bounce(t2, 3, vel=0.6, until=fr(483))
    B.tune(t2, [0, 1], vel=0.55, until=fr(483))
    cue(t2, "music: gym, full bounce band + glock theme")
    # 16.1 - 21.4 s fresh start: bright pads, theme on glock; a lift on "clean page"
    t3 = fr(483)
    B.pads(t3, 5, 0.32, until=fr(643), warm=1400)
    B.bounce(t3, 5, vel=0.45, light=True, until=fr(643))
    B.tune(fr(524), [1, 3], vel=0.55, until=fr(643))
    cue(t3, "music: fresh start, bright pads + glock")
    # 21.4 - 29.3 s the illusion: minor, sparse, vibes; a descending figure as the future brain dims
    t4 = fr(643)
    B.pads(t4, 8, 0.3, prog=MINOR, until=fr(880), warm=700)
    B.tune(t4 + BAR, [2], vel=0.4, inst="vibes", until=fr(840))
    for k, m in enumerate((76, 72, 69, 64)): B.add("melody", I.vibes(F(m), 0.45, B.r, 1.2), fr(846) + 0.16 * k, 0.9)
    cue(t4, "music: the illusion, minor pads + vibes; falling vibes as the future brain dims (f 846)")
    # 29.3 - 31.1 s the hand-off: a tuba "wah" under the dumbbell
    B.add("bass", I.brass(F(31), 1.2, 0.8, B.r, kind="tuba", fall=-6.0), fr(893), 1.0)
    cue(fr(893), "music: tuba wah-wah as Future Ted takes the dumbbell")
    # 31.1 - 35.7 s the snack study: light bounce in the minor/major turn
    t5 = fr(932)
    B.bounce(t5, 6, vel=0.42, light=True, prog=["C", "Am", "Dm", "G7"], until=fr(1072))
    B.tune(t5 + BAR, [2, 3], vel=0.4, inst="box", until=fr(1068))
    # 35.7 - 38.3 s Monday Ted (horn fanfare) / Sunday Ted (lazy tuba)
    for k, m in enumerate((67, 72, 76, 79)): B.add("melody", I.brass(F(m), 0.3 if k < 3 else 0.9, 0.7, B.r, kind="horn"), fr(1080) + 0.14 * k, 0.8)
    B.add("bass", I.brass(F(36), 0.5, 0.6, B.r, kind="tuba"), fr(1119), 1.0)
    B.add("bass", I.brass(F(31), 0.9, 0.6, B.r, kind="tuba", fall=-3.0), fr(1119) + 0.45, 1.0)
    cue(fr(1080), "music: horn fanfare for Monday Ted, lazy tuba for Sunday Ted (f 1119)")
    # 38.3 - 44.7 s the runners: the full band, and it falls apart as they quit
    t6 = fr(1150)
    B.bounce(t6, 6, vel=0.62, until=fr(1340), drop={"drums": fr(1212), "chords": fr(1265), "bass": fr(1291)})
    B.tune(t6, [0, 1, 0], vel=0.5, until=fr(1306))
    B.add("melody", I.brass(F(55), 1.3, 0.7, B.r, kind="horn", fall=-4.0), fr(1312), 0.9)
    cue(t6, "music: runners, full band; drums drop at 1212, chords 1265, bass 1291; sad horn fall on \"second Friday\" (1312)")
    # 44.7 - 50 s Friday night: the music-box theme again; a cheeky button on "Monday"
    t7 = fr(1345)
    B.pads(t7, 3, 0.25, until=fr(1425))
    B.tune(t7, [3], vel=0.45, inst="box", until=fr(1420))
    end = fr(1425)
    for m in (72, 76, 79, 84): B.add("melody", I.glock(F(m), 0.6, B.r, 2.0), end + 0.04 * (m - 72) / 4, 0.8)
    B.bounce(end, 2, vel=0.5, light=True)
    B.add("bass", I.pluck(F(36), 0.8, B.r, 1.6, bright=0.3), fr(1488), 1.0)
    for m in (60, 64, 67, 72): B.add("chords", I.pluck(F(m + 12), 0.6, B.r, 1.6, bright=0.6), fr(1488), 0.8)
    cue(end, "music: glock button on \"Monday\", bounce restarts, final chord f 1488")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.6, "pad": 0.5, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    end_n = ns(fr(TOTAL)) ; fade = np.ones(N); a = ns(fr(1490)); fade[a:] = np.linspace(1, 0, N - a)
    m = m * fade
    ir = make_ir(1.0, 7, hf=0.6)
    return m + 0.16 * convolve_st(m, ir)[:, :N]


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


def build_sfx():
    r = rng(97)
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
        env = np.minimum(1, np.minimum(np.arange(x.shape[-1]) / ns(0.3), (x.shape[-1] - np.arange(x.shape[-1])) / ns(0.3)))
        place(S, (st(x) if x.ndim == 1 else x) * env * dbg(db) / (np.max(np.abs(x)) + 1e-9), fr(a))

    # ---- ambience ----
    for a, b in [(0, 137), (1340, TOTAL)]:  # night bedroom: room tone, crickets outside, the clock
        bed(lp(colored(ns(fr(b - a)), r, 1.5), 300), a, b, -40)
        bed(G.crickets(fr(b - a), r), a, b, -38)
        for k in range(int(fr(b - a) / 0.5)): ev(tick(r, k % 2 == 0), fr(a) + 0.2 + k * 0.5, -33, -0.35)
    cue(0.0, "amb: night room tone, crickets, clock tick")
    for a, b in [(137, 377), (739, 880), (932, 1072)]:  # lab hum
        bed(lp(colored(ns(fr(b - a)), r, 1.0), 200) + 0.3 * np.sin(2 * np.pi * 100 * np.arange(ns(fr(b - a))) / SR), a, b, -38)
    bed(lp(colored(ns(fr(106)), r, 1.0), 250), 377, 483, -34)  # gym room tone
    for a, b in [(483, 643), (1072, 1150)]:  # morning room: birds outside
        bed(G.bird_chirps(fr(b - a), r, density=0.4), a, b, -33)
    for a, b in [(643, 739), (880, 932), (1150, 1340)]:  # street by day: breeze + birds
        bed(G.breeze(fr(b - a), r, 0.6), a, b, -34)
        bed(G.bird_chirps(fr(b - a), r, density=0.5), a, b, -32)
    # ---- whooshes on cuts and glides ----
    for f in [106, 240, 312, 377, 483, 572, 643, 739, 818, 880, 932, 1018, 1072, 1150, 1340, 1376, 1440]:
        ev(G.whoosh(0.5, r, peak=0.18, f_lo=400, f_hi=2400), fr(f) - 0.15, -28, r.uniform(-0.4, 0.4))
    # ---- 1 Sunday night ----
    ev(scribble(1.4, r), 0.15, -28, 0.2, "pencil scribbling the plan")
    for k, f in enumerate((50, 66, 84)): ev(pop(r, 700 + 150 * k), fr(f), -22, -0.3 + 0.3 * k, "plan icon pops" if k == 0 else "")
    ev(I.glock(F(96), 0.5, r, 0.6), fr(84) + 0.05, -30, 0.3)
    ev(squeak(0.5, r), fr(110), -26, 0.1, "marker circles Monday")
    ev(G.whoosh(0.45, r, peak=0.08, f_lo=1200, f_hi=6000, air=0.4), fr(133) - 0.05, -22, 0, "flash")
    ev(I.triangle(0.5, r, 1.2, f=2640), fr(133), -26)
    # ---- 2 Wharton ----
    for k in range(10): ev(tick(r, k % 3 != 0), fr(160) + k * 0.13 + 0.04 * r.random(), -30, 0.3)
    cue(fr(160), "keyboard clicks")
    for k in range(3): ev(I.glock(F(88 + 2 * k), 0.5, r, 0.4), fr(294) + 0.25 * k, -26, -0.2 + 0.2 * k, "weekly spike pings" if k == 0 else "")
    ev(firework(r), fr(329), -18, 0.1, "New Year spike: firework")
    ev(slide_up_s(0.35, 400, 1600), fr(326), -26, 0.1)
    # ---- 3 the gym ----
    bed(lp(colored(ns(fr(106)), r, 0.5), 700) * 0.6 + 0.4 * np.sin(2 * np.pi * 120 * np.arange(ns(fr(106))) / SR), 377, 483, -32)
    for k in range(int(fr(106) / 0.21)): ev(G.stroll_step(r, 0.2), fr(377) + k * 0.21 + 0.03 * r.random(), -30, r.uniform(-0.5, 0.5))
    cue(fr(377), "treadmill hum + footfalls")
    for k in range(5): ev(G.stroll_step(r, 0.7), fr(425) + k * 0.12, -27, 0.5)
    ev(I.glock(F(91), 0.6, r, 0.8), fr(443), -24, 0.5, "fourth runner arrives: ding")
    ev(I.glock(F(98), 0.5, r, 0.8), fr(443) + 0.08, -27, 0.5)
    # ---- 4 fresh start ----
    ev(rip(r), fr(497), -21, 0.3, "calendar page rips off")
    ev(G.whoosh(0.7, r, peak=0.15, f_lo=500, f_hi=3000), fr(505), -28, 0.4)
    for k in range(5): ev(I.glock(F(96 + (k * 4) % 12), 0.45, r, 0.6), fr(548) + 0.07 * k, -27, 0.3, "clean page shine" if k == 0 else "")
    for k in range(7): ev(G.stroll_step(r, 0.9), fr(592) + k * 0.36, -28, 0.4)
    cue(fr(592), "last week's Ted shuffles out")
    ev(thud(r, 70, 0.4), fr(638), -26, 0.6, "door shuts")
    # ---- 5 future Ted ----
    for k in range(6): ev(G.stroll_step(r, 0.3), fr(684) + k * 0.33, -28, 0.4)
    ev(pop(r, 1100), fr(718), -24, -0.1, "? pop")
    # ---- 6 the scanner ----
    bed(mri(fr(80), r), 739, 818, -27)
    cue(fr(739), "scanner knocking")
    for k in range(4): ev(I.glock(F(93), 0.3, r, 0.2), fr(760) + k * 1.0, -32, -0.3)
    ev(pop(r, 800), fr(790), -24, 0.2, "future brain pops in")
    ev(power_down(0.9), fr(846), -24, 0.2, "future brain dims: power-down")
    # ---- 7 the hand-off ----
    ev(thud(r, 48, 0.8), fr(893), -18, 0.2, "dumbbell lands in Future Ted's arms")
    ev(G.oof(r, "oof"), fr(894), -24, 0.3, "Future Ted: oof")
    # ---- 8 snacks ----
    ev(pop(r, 900), fr(980), -24, 0, "next-week calendar pops")
    ev(crunch(r), fr(1001), -26, -0.3, "apple")
    ev(pop(r, 1200), fr(1020), -24, 0, "right-now clock pops")
    for k in range(4): ev(tick(r, k % 2 == 0), fr(1024) + 0.25 * k, -30, 0)
    ev(crinkle(r, 0.6), fr(1049), -22, -0.2, "chocolate wrappers")
    ev(crinkle(r, 0.4), fr(1052), -25, 0.2)
    # ---- 9 Monday Ted / Sunday Ted ----
    for k in range(4): ev(I.glock(F(91 + 3 * k), 0.5, r, 0.6), fr(1080) + 0.06 * k, -26, -0.3, "Monday Ted shine" if k == 0 else "")
    ev(crunch(r, 0.3), fr(1095), -25, -0.3, "apple crunch")
    ev(crinkle(r, 0.5), fr(1117), -23, 0.3, "chocolate unwrap")
    ev(crunch(r, 0.2), fr(1130), -28, 0.3)
    # ---- 10 the runners ----
    for k in range(int(fr(190) / 0.17)):
        t = fr(1150) + k * 0.17
        alive = sum(1 for q in (1182, 1212, 1240, 1265, 1291) if fr(q) > t) + 1
        if r.random() < alive / 6: ev(G.stroll_step(r, 0.1), t + 0.03 * r.random(), -28, r.uniform(-0.5, 0.5))
    cue(fr(1150), "runners' footfalls, thinning as they quit")
    for k, q in enumerate((1182, 1212, 1240, 1265, 1291)):
        ev(G.oof(r, "oof"), fr(q), -27, -0.4 + 0.2 * k, "runner quits: oof + flop" if k == 0 else "")
        ev(thud(r, 80, 0.3), fr(q) + 0.08, -28, -0.4 + 0.2 * k)
    ev(pop(r, 900), fr(1310), -23, 0.2, "January calendar pops")
    ev(squeak(0.4, r), fr(1318), -26, 0.2, "marker circles the second Friday")
    # ---- 11 Friday night ----
    ev(crinkle(r, 0.4), fr(1345), -25, 0.1, "chocolate")
    ev(squeak(0.4, r), fr(1381), -26, 0.1, "marker circles Friday")
    ev(squeak(0.45, r, 2000), fr(1418), -25, 0.1, "marker circles next Monday")
    ev(pop(r, 800), fr(1446), -24, 0.3, "plan icon pops again")
    ev(scribble(1.0, r), fr(1452), -30, 0.2, "pencil: a new plan")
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
        fh.write("# Sound cues: The 'I'll Start Monday' Illusion\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
