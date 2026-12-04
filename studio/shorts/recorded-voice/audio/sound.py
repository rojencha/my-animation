"""Sound for "Why Your Recorded Voice Sounds Wrong": an original music-hall score, synthesized SFX, and the mix.

Run from shorts/recorded-voice:  python audio/sound.py
Reads voice/voice.wav + voice/words.json, writes audio/mix.wav (48 kHz stereo, exactly TOTAL frames long),
audio/stem_{voice,music,sfx}.wav and audio/cues.md. Everything is synthesized with the template's own
instruments (remotion-shorts/audio: dsp.py, instruments.py, sfx_gen.py); times are frames of the picture
(src/videos/voice/story.ts), so any picture timing change means running this again.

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

FPS, TOTAL = 30, 2070
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
CUES = []


def cue(t, what):
    CUES.append((t, what))


# ============================================================ music
BPM = 120.0
Q = 60.0 / BPM          # quarter = 0.5 s
BAR = 4 * Q
F = I.m2f
CHORD = {"F": (53, 57, 60), "Dm": (50, 53, 57), "Bb": (46, 50, 53), "C7": (48, 52, 55, 58), "Gm": (50, 55, 58), "A7": (49, 52, 55, 57)}
ROOT = {"F": 41, "Dm": 38, "Bb": 34, "C7": 36, "Gm": 43, "A7": 45}
FIFTH = {"F": 48, "Dm": 45, "Bb": 41, "C7": 43, "Gm": 38, "A7": 40}
PROG = ["F", "Dm", "Bb", "C7"]
# our theme (2-bar phrases, beats from the phrase start): a cheeky music-hall tune
PH = [
    [(0, 72, 1), (1, 69, .5), (1.5, 70, .5), (2, 72, 1), (3, 77, 1), (4, 76, 1), (5, 74, 1), (6, 72, 2)],
    [(0, 70, 1), (1, 74, .5), (1.5, 72, .5), (2, 70, 1), (3, 69, 1), (4, 67, 1), (5, 69, .5), (5.5, 70, .5), (6, 72, 2)],
    [(0, 72, 1), (1, 69, .5), (1.5, 70, .5), (2, 72, 1), (3, 77, 1), (4, 79, 1), (5, 77, 1), (6, 76, 2)],
    [(0, 74, 1), (1, 72, 1), (2, 70, 1), (3, 67, 1), (4, 65, 3)],
]


class Band:
    def __init__(self):
        self.tracks = {k: np.zeros((2, N)) for k in ["bass", "chords", "melody", "drums", "pad", "fx"]}
        self.r = rng(2026)

    def add(self, k, x, t, gain=1.0, p=0.0):
        x = np.asarray(x, float)
        place(self.tracks[k], pan(x, p) if x.ndim == 1 else x, t, gain)

    def oompah(self, t0, bars, prog=PROG, vel=0.6, light=False):
        for b in range(bars):
            c = prog[b % len(prog)]
            tb = t0 + b * BAR
            for beat in range(4):
                tq = tb + beat * Q
                if beat in (0, 2):
                    root = ROOT[c] if beat == 0 else FIFTH[c]
                    if light: self.add("bass", I.pluck(F(root), vel * 0.8, self.r, dur=0.6, bright=0.35), tq, 1.0, -0.1)
                    else: self.add("bass", I.brass(F(root), Q * 0.8, vel, self.r, kind="tuba"), tq, 1.0, -0.1)
                else:
                    for m in CHORD[c]: self.add("chords", I.pluck(F(m + 12), vel * 0.45, self.r, dur=0.4, bright=0.6), tq, 0.6, 0.25)
                    self.add("drums", I.brush(vel * 0.5, self.r, 0.3), tq, 0.6, 0.15)

    def tune(self, t0, phrases, vel=0.6, inst="glock", transpose=0):
        for i, ph in enumerate(phrases):
            tp = t0 + i * 2 * BAR
            for (b, m, d) in PH[ph]:
                if inst == "glock": x = I.glock(F(m + transpose), vel, self.r, dur=max(0.6, d * Q * 1.6))
                elif inst == "vibes": x = I.vibes(F(m + transpose), vel, self.r, dur=max(0.8, d * Q * 2))
                else: x = I.brass(F(m + transpose - 12), d * Q * 0.92, vel, self.r, kind="horn")
                self.add("melody", x, tp + b * Q, 1.0, 0.1)


def build_music():
    B = Band()
    # 0 - 3.6 s hook: the tune alone on glockenspiel over light plucks (Harold "sings" it)
    B.oompah(0.0, 2, light=True, vel=0.45)
    B.tune(0.0, [0], vel=0.55)
    cue(0.0, "music: hook, glockenspiel theme over light plucks")
    # 3.6 - 26 s: Harold's square: the full little band; two deflating tuba falls on the "Same voice" punches
    t1 = 4 * BAR * 0.5 + 0.0  # = 4.0 s, bar line after the flash
    B.oompah(t1, 11, vel=0.62)
    B.tune(t1, [0, 1, 2, 3, 0], vel=0.6)
    B.tune(t1 + 10 * BAR, [1, 3], vel=0.5, inst="vibes")
    cue(t1, "music: full band (tuba oom-pah, plucks, brushes, glock theme)")
    for f in (554, 632):
        B.add("fx", I.brass(F(41), 0.9, 0.85, B.r, kind="tuba", fall=-7.0), fr(f), 1.2, -0.1)
        cue(fr(f), "music: tuba deflate (\"Same voice\")")
    # 26.0 - 29.5: Harold plays it to the crowd: band thins to a held pluck pulse, stops dead on "Yep" (847)
    B.oompah(t1 + 11 * BAR, 1, vel=0.4, light=True)
    B.add("fx", I.cymbal(0.4, B.r, 0.25), fr(847), 0.8)
    cue(fr(847), "music: stop on \"Yep\" (choked cymbal)")
    # 29.5 - 34: Luckily / Unluckily: one vibes note each, the second a minor turn
    B.add("melody", I.vibes(F(72), 0.5, B.r, 2.0), fr(885), 1.0)
    B.add("melody", I.vibes(F(68), 0.5, B.r, 2.0), fr(952), 1.0)
    # 34 - 52: the explanation (golden): warm pad + slow vibes arpeggio; bass swell to the "bass boost" (1446)
    t2 = fr(1022)
    for i, c in enumerate(["F", "Dm", "Bb", "C7", "F", "Dm", "Bb", "C7", "F"]):
        tb = t2 + i * BAR
        B.add("pad", st(I.pad([F(m) for m in CHORD[c]], BAR, 0.4, B.r, att=0.5, rel=0.8)), tb, 0.8)
        for k, m in enumerate(CHORD[c] + (CHORD[c][0] + 12,)):
            B.add("melody", I.vibes(F(m + 12), 0.35, B.r, 1.4), tb + k * Q, 0.7, 0.2 * (k % 2 * 2 - 1))
    B.add("fx", I.timpani(F(41), 0.9, B.r, 2.4), fr(1446), 1.2)
    B.add("fx", I.brass(F(29), 1.6, 0.8, B.r, kind="tuba"), fr(1441), 0.9)
    cue(t2, "music: golden explanation, pad + vibes arpeggio")
    cue(fr(1446), "music: timpani + low tuba on \"bass boost\"")
    # 52 - 65.5: the studies: light plucked pizzicato on the progression, building
    t3 = fr(1563)
    B.oompah(t3, 7, vel=0.45, light=True)
    B.tune(t3 + 2 * BAR, [1, 3], vel=0.4, inst="vibes")
    B.add("fx", I.triangle(0.45, B.r), fr(1891), 0.9)
    cue(t3, "music: pizzicato, building")
    # 65.5 - end: the theme reprise, full band, button chord on the last word ("his", 2047)
    t4 = fr(1966)
    B.oompah(t4, 2, vel=0.68)
    B.tune(t4, [3], vel=0.65)
    end = fr(2047)
    for m in CHORD["F"] + (65, 69, 72): B.add("melody", I.brass(F(m), 0.9, 0.7, B.r, kind="horn"), end, 0.7)
    B.add("bass", I.brass(F(29), 0.9, 0.8, B.r, kind="tuba"), end, 1.0)
    B.add("fx", I.cymbal(0.55, B.r, 2.0), end, 0.7)
    cue(end, "music: button chord on \"his\"")
    mixd = {"bass": 1.0, "chords": 0.55, "melody": 0.8, "drums": 0.6, "pad": 0.5, "fx": 0.9}
    m = sum(B.tracks[k] * g for k, g in mixd.items())
    ir = make_ir(1.1, 7, hf=0.6)
    return m + 0.18 * convolve_st(m, ir)[:, :N]


# ============================================================ sfx
def phone_voice(dur, r, base=230.0):
    """the 'recorded Harold': a thin, nasal, wobbly little voice through a tiny phone speaker (no words)"""
    n = ns(dur)
    t = np.arange(n) / SR
    syl = np.clip(np.sin(2 * np.pi * 4.6 * t + r.uniform(0, 6)), 0, 1) ** 0.6
    f0 = base * (1 + 0.12 * np.sin(2 * np.pi * 0.9 * t) + 0.05 * smooth_noise(n, r, 6.0))
    vow = [(0.0, "a")] + [(k * 0.21 + 0.1, "aouUa"[k % 5]) for k in range(int(dur / 0.21) + 1)]
    y = G.vox(f0, G.vowel_track(n, vow), syl, r, scale=1.15, tilt=0.9, breath=0.05)
    y = bp(y, 900, 3600, 2)          # tiny speaker: no lows, no air
    y = peq(y, 1800, 9, 2.5)          # nasal honk
    return fades(y / (np.max(np.abs(y)) + 1e-9), 0.01, 0.08)


def build_sfx():
    r = rng(77)
    S = np.zeros((2, N))

    def ev(x, t, db, p=0.0, what=""):
        x = np.asarray(x, float)
        x = x / (np.max(np.abs(x)) + 1e-9)
        place(S, pan(x, p) if x.ndim == 1 else x, t, dbg(db))
        if what: cue(t, what)

    # ambience: birds + breeze across the day square shots; softer breeze + a few evening birds in golden
    amb = G.breeze(DUR, r, 0.6) * 0.5
    amb[:, :] += st(G.bird_chirps(DUR, r, density=0.35))
    gold = np.ones(N)
    for a, b in [(1022, 1563), (1966, TOTAL)]:
        gold[ns(fr(a)):ns(fr(b))] = 0.5
    place(S, amb * gold * dbg(-30) / (np.max(np.abs(amb)) + 1e-9), 0.0)
    cue(0.0, "amb: breeze + birds (quieter in golden)")
    # crowd murmur under the square shots; applause at the start and the end
    for a, b in [(109, 655), (782, 1022), (1966, TOTAL)]:
        d = fr(b - a)
        mur = widen(lp(G.babble(d, r, 160, 1.0, rate=3.6, active=0.55), 2500), r, 14, 0.8)
        env = np.minimum(1, np.minimum(np.arange(mur.shape[1]) / ns(0.6), (mur.shape[1] - np.arange(mur.shape[1])) / ns(0.6)))
        place(S, mur * env * dbg(-30) / (np.max(np.abs(mur)) + 1e-9), fr(a))
    cue(fr(109), "crowd murmur (square shots)")
    ev(G.applause(2.2, r, people=24), fr(120), -22, 0, "applause: Harold's audience")
    ev(G.applause(2.6, r, people=30), fr(1975), -22, 0, "applause: Harold sings on")
    # whooshes on the camera cuts / glides
    for f in [60, 199, 331, 418, 552, 630, 738, 844, 948, 1150, 1302, 1436, 1700, 1888]:
        ev(G.whoosh(0.5, r, peak=0.18, f_lo=400, f_hi=2400), fr(f) - 0.15, -26, r.uniform(-0.4, 0.4))
    ev(G.whoosh(2.0, r, peak=0.9, f_lo=250, f_hi=1500, tail=0.6), fr(2010), -24, 0, "whoosh: crane out")
    # flash after the hook
    ev(G.whoosh(0.45, r, peak=0.08, f_lo=1200, f_hi=6000, air=0.4), fr(105) - 0.05, -22, 0, "flash")
    ev(I.triangle(0.5, r, 1.2, f=2640), fr(105), -26)
    # the recorded voice (phone / mic playback) every time it is heard
    for f, d, db, what in [(343, 1.1, -20, "phone playback: thin nasal Harold"), (372, 1.4, -21, ""), (554, 0.8, -20, "playback: better phone"),
                           (632, 0.8, -20, "playback: pro microphone"), (799, 1.6, -21, "playback to the crowd"), (1566, 1.2, -22, "playback: the cringe"),
                           (1660, 1.4, -23, "lineup clip"), (1795, 1.4, -23, "lineup clip 2")]:
        ev(phone_voice(d, r, base=230 + r.uniform(-15, 25)), fr(f), db, 0.15, what)
    # comic bonks on the two "Same voice" punches
    for f in (554, 632):
        ev(I.timpani(F(48), 0.8, r, 0.7), fr(f), -20, -0.1, "bonk")
    # studio: the engineer's "..." (a small pop), the crowd's "mm-hm" on "Yep"
    ev(I.pluck(F(84), 0.7, r, 0.25, bright=0.8), fr(761), -24, 0.3, "pop: the engineer's dots")
    for k in range(5):
        n = ns(0.45)
        f0 = (170 + 25 * k) * np.interp(np.arange(n) / SR, [0, 0.2, 0.45], [1.0, 0.92, 1.05])
        amp = np.interp(np.arange(n) / SR, [0, 0.05, 0.18, 0.24, 0.3, 0.42, 0.45], [0, 1, 1, 0.2, 1, 1, 0])
        ev(lp(G.vox(f0, G.vowel_track(n, [(0, "U"), (0.45, "U")]), amp, r, scale=1.0, breath=0.2), 2200), fr(850) + 0.07 * k, -27, (k - 2) * 0.3)
    cue(fr(850), "crowd \"mm-hm\" (yep, that's you)")
    # gleam on the microphone ("nothing wrong")
    ev(I.glock(F(96), 0.6, r, 1.0), fr(903), -26, 0.2, "gleam")
    # the head diagram: pop in, air whoosh round the head, bone rumble
    ev(I.pluck(F(79), 0.8, r, 0.3, bright=0.9), fr(1050), -24, 0, "diagram pops in")
    ev(G.whoosh(1.4, r, peak=0.6, f_lo=1500, f_hi=5000, width=0.6), fr(1091), -27, -0.3, "air path whoosh")
    n = ns(1.8); t = np.arange(n) / SR
    rumble = np.sin(2 * np.pi * (70 + 8 * np.sin(2 * np.pi * 3 * t)) * t) * np.clip(np.sin(2 * np.pi * 2.0 * t), 0, 1) * np.minimum(1, t / 0.2)
    ev(fades(rumble, 0.05, 0.3), fr(1159), -22, 0, "bone rumble")
    # the party next door: muffled band + chatter that disappears, then bass thumps through the wall
    a, b = fr(1213), fr(1346)
    B = Band(); B.oompah(0, 5, vel=0.6); B.tune(0, [0, 1], vel=0.5)
    party = sum(B.tracks[k] for k in B.tracks)
    muff = np.stack([lp(party[0], 450, 4), lp(party[1], 450, 4)])[:, : ns(b - a)]
    place(S, muff * dbg(-24) / (np.max(np.abs(muff)) + 1e-9), a)
    chat = widen(G.babble(fr(1290 - 1213), r, 200, 1.1, rate=5.0, active=0.8), r, 10, 0.8)
    chat *= np.minimum(1, (chat.shape[1] - np.arange(chat.shape[1])) / ns(0.5))
    place(S, lp(chat, 3000) * dbg(-27) / (np.max(np.abs(chat)) + 1e-9), a)
    for k in range(int((b - fr(1306)) / Q)):
        n = ns(0.35); t = np.arange(n) / SR
        thump = np.sin(2 * np.pi * (55 + 40 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.12)
        ev(thump, fr(1306) + k * Q, -18, 0, "bass thumps through the wall" if k == 0 else "")
    # the bass boost: a big sub whoomp
    n = ns(1.2); t = np.arange(n) / SR
    whoomp = np.sin(2 * np.pi * (40 + 60 * np.exp(-t / 0.12)) * t) * np.exp(-t / 0.45) * np.minimum(1, t / 0.01)
    ev(whoomp, fr(1446), -16, 0, "bass-boost whoomp")
    # the mic: air in, the bass poofs on "gone"
    ev(G.whoosh(1.0, r, peak=0.5, f_lo=2000, f_hi=6000, width=0.5), fr(1475), -28, 0.3)
    nz = lp(colored(ns(0.5), r, 1.0), 900) * np.exp(-np.arange(ns(0.5)) / SR / 0.12)
    ev(nz, fr(1537), -22, -0.2, "poof")
    # "?" pops and heart pops (rising)
    for i in range(5):
        ev(I.pluck(F(72 + 2 * i), 0.7, r, 0.25, bright=0.9), fr(1703 + 3 * i), -26, (i - 2) * 0.3)
        ev(I.glock(F(84 + [0, 4, 7, 12, 16][i]), 0.6, r, 0.8), fr(1891 + 4 * i), -25, (i - 2) * 0.3)
    cue(fr(1703), "pops: question marks"); cue(fr(1891), "pops: hearts")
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
        fh.write("# Sound cues: Why Your Recorded Voice Sounds Wrong\n\n" + rep.replace("\n", "  \n") + "\n\n| time (s) | frame | cue |\n|---|---|---|\n")
        for t, w in sorted(CUES):
            fh.write(f"| {t:6.2f} | {round(t * FPS)} | {w} |\n")


if __name__ == "__main__":
    main()
