"""Sound for "Why You Wake Up Just Before Your Alarm": an original lullaby / music-hall score, synthesized SFX, and the mix.

Run from shorts/wake-alarm:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Everything is synthesized with the template's own
instruments (remotion-shorts/audio: dsp.py, instruments.py, sfx_gen.py); times are frames of the picture
(src/videos/alarm/story.ts), so any picture timing change means running this again.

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

FPS, TOTAL = 30, 1530
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 100.0
Q = 60.0 / BPM          # quarter = 0.6 s
BAR = 4 * Q
F = I.m2f
CHORD = {"C": (60, 64, 67), "Am": (57, 60, 64), "F": (53, 57, 60), "G7": (55, 59, 62, 65), "Dm": (50, 53, 57)}
ROOT = {"C": 36, "Am": 33, "F": 29, "G7": 31, "Dm": 38}
FIFTH = {"C": 43, "Am": 40, "F": 36, "G7": 38, "Dm": 45}
PROG = ["C", "Am", "F", "G7"]
# our theme: a little lullaby (2-bar phrases, beats from the phrase start)
PH = [
    [(0, 72, 1), (1, 76, 1), (2, 79, 1.5), (3.5, 77, .5), (4, 76, 1), (5, 74, 1), (6, 72, 2)],
    [(0, 74, 1), (1, 77, 1), (2, 81, 1.5), (3.5, 79, .5), (4, 77, 1), (5, 76, 1), (6, 74, 2)],
    [(0, 76, 1), (1, 79, 1), (2, 84, 2), (4, 83, 1), (5, 79, 1), (6, 81, .5), (6.5, 79, .5), (7, 77, 1)],
    [(0, 76, 1), (1, 74, 1), (2, 72, 1), (3, 71, 1), (4, 72, 4)],
]


class Band:
    def __init__(self):
        self.tracks = {k: np.zeros((2, N)) for k in ["bass", "chords", "melody", "drums", "pad", "fx"]}
        self.r = rng(2027)

    def add(self, k, x, t, gain=1.0, p=0.0):
        x = np.asarray(x, float)
        if t >= DUR: return
        place(self.tracks[k], pan(x, p) if x.ndim == 1 else x, t, gain)

    def oompah(self, t0, bars, prog=PROG, vel=0.6, light=False, until=None):
        for b in range(bars):
            c = prog[b % len(prog)]
            tb = t0 + b * BAR
            for beat in range(4):
                tq = tb + beat * Q
                if until is not None and tq >= until: return
                if beat in (0, 2):
                    root = ROOT[c] if beat == 0 else FIFTH[c]
                    if light: self.add("bass", I.pluck(F(root + 12), vel * 0.8, self.r, dur=0.7, bright=0.3), tq, 1.0, -0.1)
                    else: self.add("bass", I.brass(F(root), Q * 0.8, vel, self.r, kind="tuba"), tq, 1.0, -0.1)
                else:
                    for m in CHORD[c]: self.add("chords", I.pluck(F(m), vel * 0.42, self.r, dur=0.45, bright=0.55), tq, 0.6, 0.25)
                    if not light: self.add("drums", I.brush(vel * 0.5, self.r, 0.3), tq, 0.6, 0.15)

    def tune(self, t0, phrases, vel=0.6, inst="box", transpose=0, until=None):
        for i, ph in enumerate(phrases):
            tp = t0 + i * 2 * BAR
            for (b, m, d) in PH[ph]:
                if until is not None and tp + b * Q >= until: return
                if inst == "box": x = I.musicbox(F(m + transpose), vel, self.r, dur=max(0.8, d * Q * 1.8))
                elif inst == "glock": x = I.glock(F(m + transpose), vel, self.r, dur=max(0.6, d * Q * 1.6))
                elif inst == "vibes": x = I.vibes(F(m + transpose), vel, self.r, dur=max(0.8, d * Q * 2))
                else: x = I.brass(F(m + transpose - 12), d * Q * 0.92, vel, self.r, kind="horn")
                self.add("melody", x, tp + b * Q, 1.0, 0.1)

    def pads(self, t0, bars, vel=0.35, prog=PROG, until=None):
        for i in range(bars):
            tb = t0 + i * BAR
            if until is not None and tb >= until: return
            self.add("pad", st(I.pad([F(m) for m in CHORD[prog[i % len(prog)]]], BAR, vel, self.r, att=0.5, rel=0.8)), tb, 0.8)


def build_music():
    B = Band()
    # 0 - 3.6 s hook: the lullaby on music box alone, over a soft pad (night)
    B.pads(0.0, 2, 0.25)
    B.tune(0.0, [0], vel=0.5)
    cue(0.0, "music: hook, music-box lullaby over a soft pad")
    # 3.7 - 9.7 s Meet Mabel (street + clock): light plucks join
    t1 = fr(112)
    B.oompah(t1, 3, vel=0.45, light=True, until=fr(292))
    B.tune(t1, [1, 3], vel=0.5, until=fr(292))
    # 9.7 - 23.6: the body clock (night bedroom): pad + music box, slow
    t2 = fr(292)
    B.pads(t2, 6, 0.3, until=fr(508))
    B.tune(t2, [0, 1, 2], vel=0.45, until=fr(508))
    cue(t2, "music: body clock, pad + music box")
    # 16.9 - 23.6: "lights up": the pad swells and brightens with the dawn ramp; glock joins
    t3 = fr(508)
    for i in range(6):
        v = 0.3 + 0.12 * i
        B.add("pad", st(I.pad([F(m) for m in CHORD[PROG[i % 4]] + (CHORD[PROG[i % 4]][0] + 12,)], BAR, v, B.r, att=0.6, rel=1.0, warm=900 + 250 * i)), t3 + i * BAR, 0.8)
    B.tune(t3 + 2 * BAR, [2, 3], vel=0.5, inst="glock", until=fr(708))
    B.add("fx", I.cymbal(0.35, B.r, 2.4, bright=0.6), fr(690), 0.6)
    cue(t3, "music: pad swell with the light ramp")
    # 23.6 - 31.3: the 1999 lab: light pizzicato + vibes, clinical
    t4 = fr(708)
    B.oompah(t4, 4, vel=0.4, light=True, prog=["Am", "F", "C", "G7"], until=fr(940))
    B.tune(t4 + BAR, [0, 1], vel=0.4, inst="vibes", until=fr(940))
    cue(t4, "music: lab, pizzicato + vibes")
    # 31.3 - 35.7: back in bed, by four: hush (music box only), a bright chord when she wakes
    t5 = fr(940)
    B.pads(t5, 2, 0.2, until=fr(1039))
    for m in (72, 76, 79, 84): B.add("melody", I.musicbox(F(m), 0.55, B.r, 1.6), fr(1052) + 0.05 * (m - 72) / 4, 0.8)
    cue(fr(1052), "music: bright music-box chord, Mabel awake and pleased")
    # 35.7 - 39.7: the jolt: music stops (alarm only), a wobbly tuba on "groggy"
    B.add("fx", I.brass(F(31), 1.4, 0.8, B.r, kind="tuba", fall=-5.0), fr(1177), 1.0)
    cue(fr(1177), "music: groggy tuba wobble")
    # 39.7 - 47.4: the knocker-uppers (1930s): music-hall oom-pah with the theme on horn
    t6 = fr(1192)
    B.oompah(t6, 6, vel=0.6, until=fr(1424))
    B.tune(t6, [0, 1, 2], vel=0.55, inst="horn", until=fr(1418))
    cue(t6, "music: 1930s street, tuba oom-pah, horn theme")
    # "Nobody." (1424): the band stops dead; the lullaby returns for the 4 pm nap; button on "afternoon"
    B.add("fx", I.cymbal(0.4, B.r, 0.25), fr(1424), 0.8)
    t7 = fr(1430)
    B.pads(t7, 2, 0.25, until=fr(1500))
    B.tune(t7, [3], vel=0.5)
    end = fr(1470)
    for m in (60, 64, 67, 72): B.add("melody", I.musicbox(F(m + 12), 0.6, B.r, 2.4), end, 0.8)
    B.add("bass", I.pluck(F(36), 0.7, B.r, 1.5, bright=0.3), end, 1.0)
    cue(end, "music: button chord on \"afternoon\"")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.85, "drums": 0.6, "pad": 0.5, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    # silence the music under the ringing alarm (1077 - 1170) except the groggy tuba
    gate = np.ones(N)
    a, b = ns(fr(1077)), ns(fr(1172))
    gate[a:b] = 0.0
    gate[max(0, a - ns(0.15)):a] = np.linspace(1, 0, a - max(0, a - ns(0.15)))
    m = m * gate + B.tracks["fx"] * (1 - gate) * 0.9
    ir = make_ir(1.1, 7, hf=0.6)
    return m + 0.18 * convolve_st(m, ir)[:, :N]


# ============================================================ sfx
def tick(r, hi=True):
    n = ns(0.05); t = np.arange(n) / SR
    f = 3200 if hi else 2500
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.7 * t)) * np.exp(-t / 0.006) + 0.3 * colored(n, r, 0.0) * np.exp(-t / 0.003)


def bell_ring(dur, r):
    """a twin-bell alarm clock: a hammer at ~18 Hz on two detuned metal bells"""
    n = ns(dur); t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(int(dur * 18)):
        a = ns(k / 18.0)
        m = n - a
        tt_ = np.arange(min(m, ns(0.3))) / SR
        f0 = 2100 if k % 2 else 2380
        h = sum(np.sin(2 * np.pi * f0 * p * tt_) * w for p, w in [(1, 1), (2.76, 0.5), (5.4, 0.25)]) * np.exp(-tt_ / 0.09)
        y[a:a + len(tt_)] += h
    return y * np.minimum(1, t / 0.01)


def mew(r):
    n = ns(0.42); t = np.arange(n) / SR
    f0 = 700 * np.interp(t, [0, 0.12, 0.42], [0.85, 1.15, 0.8])
    amp = np.interp(t, [0, 0.04, 0.3, 0.42], [0, 1, 0.8, 0])
    return G.vox(f0, G.vowel_track(n, [(0, "i"), (0.2, "a"), (0.42, "U")]), amp, r, scale=0.6, breath=0.1)


def snore(dur, r):
    n = ns(dur); t = np.arange(n) / SR
    cyc = (t % 2.6) / 2.6
    inhale = np.clip(np.sin(np.pi * np.clip(cyc / 0.55, 0, 1)), 0, 1)
    rasp = lp(colored(n, r, 1.0), 400) * (1 + 0.8 * np.sin(2 * np.pi * 32 * t))
    whistle = np.sin(2 * np.pi * (900 + 200 * cyc) * t) * np.clip(np.sin(np.pi * np.clip((cyc - 0.6) / 0.35, 0, 1)), 0, 1) * 0.15
    return rasp * inhale + whistle


def slide_up(dur, f0, f1):
    n = ns(dur); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, np.minimum(t / 0.05, (dur - t) / 0.1))


def knock(r):
    n = ns(0.12); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1400 * t) * 0.6 + np.sin(2 * np.pi * 620 * t)) * np.exp(-t / 0.018) + 0.4 * hp(colored(n, r, 0.0), 2000) * np.exp(-t / 0.004)


def build_sfx():
    r = rng(91)
    S = np.zeros((2, N))

    def ev(x, t, db, p=0.0, what=""):
        x = np.asarray(x, float)
        x = x / (np.max(np.abs(x)) + 1e-9)
        if t >= DUR: return
        place(S, pan(x, p) if x.ndim == 1 else x, t, dbg(db))
        if what: cue(t, what)

    def bed(x, a, b, db):
        d = fr(b - a)
        x = np.asarray(x, float)[..., : ns(d)]
        env = np.minimum(1, np.minimum(np.arange(x.shape[-1]) / ns(0.3), (x.shape[-1] - np.arange(x.shape[-1])) / ns(0.3)))
        place(S, (st(x) if x.ndim == 1 else x) * env * dbg(db) / (np.max(np.abs(x)) + 1e-9), fr(a))

    ROOMS = [(0, 112), (174, 708), (940, 1072)]
    # bedroom at night: faint room tone + the clock ticking (tick / tock every half second)
    for a, b in ROOMS:
        bed(lp(colored(ns(fr(b - a)), r, 1.5), 300), a, b, -40)
        for k in range(int(fr(b - a) / 0.5)):
            ev(tick(r, k % 2 == 0), fr(a) + 0.2 + k * 0.5, -30, -0.35)
    cue(0.0, "amb: room tone + clock tick-tock (bedroom shots)")
    # street at night: crickets
    bed(G.crickets(fr(62), r), 112, 174, -32)
    cue(fr(112), "amb: crickets (night street)")
    # lab: hum + monitor beeps once a second
    bed(lp(colored(ns(fr(232)), r, 1.0), 200) + 0.3 * np.sin(2 * np.pi * 100 * np.arange(ns(fr(232))) / SR), 708, 940, -36)
    for k in range(int(fr(232) / 1.0)):
        n = ns(0.12); t = np.arange(n) / SR
        ev(np.sin(2 * np.pi * 1760 * t) * np.minimum(1, np.minimum(t / 0.005, (0.12 - t) / 0.02)), fr(708) + 0.4 + k, -32, 0.3)
    cue(fr(708), "amb: lab hum + monitor beep")
    bed(lp(colored(ns(fr(120)), r, 1.0), 200), 1072, 1192, -38)
    # 1930s dawn street: birds + breeze; afternoon room: birds through the window
    bed(G.breeze(fr(230), r, 0.6), 1192, 1422, -32)
    bed(G.bird_chirps(fr(230), r, density=0.5), 1192, 1422, -30)
    bed(G.bird_chirps(fr(108), r, density=0.3), 1422, TOTAL, -34)
    for k in range(int(fr(108) / 0.5)): ev(tick(r, k % 2 == 0), fr(1422) + 0.1 + k * 0.5, -32, -0.35)
    # whooshes on cuts and glides
    for f in [57, 174, 292, 360, 708, 825, 896, 940, 968, 1072, 1192, 1323, 1380, 1422, 1450]:
        ev(G.whoosh(0.5, r, peak=0.18, f_lo=400, f_hi=2400), fr(f) - 0.15, -27, r.uniform(-0.4, 0.4))
    ev(G.whoosh(0.45, r, peak=0.08, f_lo=1200, f_hi=6000, air=0.4), fr(108) - 0.05, -22, 0, "flash")
    ev(I.triangle(0.5, r, 1.2, f=2640), fr(108), -26)
    # the shop door bell as we meet Mabel
    for k in range(2): ev(I.glock(F(91 + 4 * k), 0.6, r, 1.0), fr(118) + 0.09 * k, -24, 0.2, "shop bell" if k == 0 else "")
    # cobwebs + the spider
    for k, m in enumerate((84, 80, 77)): ev(I.vibes(F(m), 0.5, r, 1.2), fr(239) + 0.12 * k, -24, 0.2, "cobweb: descending vibes" if k == 0 else "")
    ev(slide_up(0.4, 900, 300), fr(266), -28, -0.2, "spider drops")
    # brain clock pop, the rice "tink"
    ev(I.pluck(F(79), 0.8, r, 0.3, bright=0.9), fr(299), -24, 0, "brain clock pops in")
    for k in range(6): ev(tick(r, k % 2 == 0), fr(305) + k * 0.25, -28, 0.1)
    ev(I.glock(F(100), 0.6, r, 0.6), fr(372), -26, 0.2, "rice tink")
    # the 24-hour dial sweep and the three routine stamps
    ev(G.whoosh(1.7, r, peak=0.5, f_lo=500, f_hi=2600, width=0.7), fr(418), -28, 0, "dial sweep")
    for f in (485, 491, 497):
        n = ns(0.2); t = np.arange(n) / SR
        ev(np.sin(2 * np.pi * (120 + 80 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.06), fr(f), -21, 0, "routine stamp" if f == 485 else "")
    # thermometer rise, hormone twinkles
    ev(slide_up(1.9, 300, 1200), fr(564), -30, 0.3, "thermometer slide up")
    for k in range(10): ev(I.glock(F(96 + (k * 5) % 12), 0.4, r, 0.5), fr(600) + k * 0.33, -32, r.uniform(-0.5, 0.5))
    cue(fr(600), "hormone twinkles")
    # lab: scientist's clipboard tap, bubble pops with tiny rings
    for k, f in enumerate((899, 904)):
        ev(I.pluck(F(81 + 3 * k), 0.7, r, 0.25, bright=0.9), fr(f), -25, -0.3 + 0.6 * k)
        ev(bell_ring(0.5, r), fr(f) + 0.05, -36, -0.3 + 0.6 * k)
    cue(fr(899), "thought bubbles with tiny alarms")
    # by four: the minute hand clunks onto four; the cat's ear + mew; eyes pop open
    ev(knock(r), fr(951), -24, -0.2, "clock clunks to four")
    ev(mew(r), fr(1021), -24, 0.3, "the cat's tiny mew")
    ev(I.pluck(F(84), 0.8, r, 0.25, bright=1.0), fr(1039), -24, 0, "eyes pop open")
    # the jolt: ringing alarm, the drag (whoomp), groggy wobble
    ev(bell_ring(fr(1170 - 1077), r), fr(1077), -21, 0.2, "alarm clock ringing")
    n = ns(0.8); t = np.arange(n) / SR
    ev(np.sin(2 * np.pi * (45 + 70 * np.exp(-t / 0.08)) * t) * np.exp(-t / 0.3), fr(1087), -19, 0, "jolt whoomp")
    ev(G.whoosh(0.4, r, peak=0.1, f_lo=800, f_hi=4000), fr(1085), -22, 0)
    # knocker-upper's pole taps, Mary Smith's peas
    for f in range(1262, 1323, 9): ev(knock(r), fr(f), -21, 0.2, "pole taps on the glass" if f == 1262 else "")
    for k in range(6):
        ev(hp(colored(ns(0.06), r, 0.0), 1500) * np.exp(-np.arange(ns(0.06)) / SR / 0.01), fr(1360 + 7 * k), -30, -0.2)
        ev(tick(r, True), fr(1369 + 7 * k), -24, 0.1)
    cue(fr(1360), "pea shooter puffs + peas on the glass")
    ev(I.pluck(F(76), 0.7, r, 0.25, bright=0.9), fr(1392), -25, 0.2, "? pop")
    # 4 pm: the knocker-upper snoring
    ev(snore(fr(TOTAL - 1424), r), fr(1424), -22, 0, "snoring")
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
    mix = limiter(mix, -1.9)  # sample ceiling; inter-sample peaks overshoot ~0.5 dB
    for name, x in [("mix", mix), ("stem_voice", voice_s), ("stem_music", music_s), ("stem_sfx", sfx_s)]:
        write_wav(os.path.join(HERE, name + ".wav"), x)
    tp = true_peak(mix)  # already in dBTP
    rep = (f"mix: {integrated(mix):.1f} LUFS, true peak {tp:.1f} dBTP, {mix.shape[1] / SR:.3f} s\n"
           f"music {integrated(music_s) - integrated(voice_s):+.1f} LU vs voice, sfx {integrated(sfx_s) - integrated(voice_s):+.1f} LU vs voice")
    print(rep)
    with open(os.path.join(HERE, "cues.md"), "w") as fh:
        fh.write("# Sound cues: Why You Wake Up Just Before Your Alarm\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
