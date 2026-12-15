#!/usr/bin/env python3
"""Hit sounds per skill family (2026-12-15, user: "검 소리, 시체 공격 소리 등 감각에 맞게").

Original synthesis with numpy only (no samples): each family gets its own texture so fire,
ice, bone, curse, poison, sparks and shields no longer share one generic hit.
Run: python3 scripts/make_family_audio.py  -> assets/audio/sfx-<family>.wav
"""
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'audio'
SR = 32000
RNG = np.random.default_rng(151215)


def t_of(seconds):
    return np.arange(int(SR*seconds))/SR


def lowpass(x, cutoff):
    # One-pole low-pass run twice: soft, no ringing.
    a = np.exp(-2*np.pi*cutoff/SR)
    for _ in range(2):
        y = np.empty_like(x); acc = 0.0
        for i, v in enumerate(x):
            acc = (1-a)*v + a*acc; y[i] = acc
        x = y
    return x


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def env(t, attack, decay):
    return np.minimum(1, t/max(attack, 1e-4))*np.exp(-np.maximum(0, t-attack)/decay)


def noise(seconds):
    return RNG.uniform(-1, 1, int(SR*seconds))


def partials(t, freqs, decays, amps=None):
    amps = amps or [1]*len(freqs)
    return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f, d, a in zip(freqs, decays, amps))


def place(base, sig, start):
    i = int(start*SR); end = min(len(base), i+len(sig)); base[i:end] += sig[:end-i]; return base


def fire():
    t = t_of(.45)
    roar = lowpass(noise(.45), 900)*env(t, .03, .16)
    crackle = np.zeros_like(t)
    for _ in range(14):
        s = RNG.uniform(.02, .35); click = highpass(noise(.006), 2500)*RNG.uniform(.3, .8)
        place(crackle, click*np.exp(-np.arange(len(click))/40), s)
    return roar*1.4 + crackle


def ice():
    t = t_of(.5)
    bell = partials(t, [2093, 3136, 4699, 6272], [.18, .12, .08, .05], [1, .7, .45, .3])
    click = highpass(noise(.5), 3000)*env(t, .001, .015)
    return bell*.6 + click


def shatter():
    t = t_of(.6)
    base = np.zeros_like(t)
    for _ in range(18):
        f = RNG.uniform(2400, 7800); s = RNG.uniform(0, .18); tt = t_of(.25)
        place(base, np.sin(2*np.pi*f*tt)*np.exp(-tt/.05)*RNG.uniform(.2, .6), s)
    return base + highpass(noise(.6), 2000)*env(t, .001, .05)*.8


def arcane():
    t = t_of(.45)
    f = 420 + 900*t/.45
    sweep = np.sin(2*np.pi*np.cumsum(f)/SR)*env(t, .02, .18)
    shimmer = partials(t, [1760, 2640], [.2, .15], [.25, .2])
    return sweep*.7 + shimmer


def rune():
    t = t_of(.5)
    return partials(t, [988, 1482, 2963], [.3, .2, .1], [1, .6, .3])*.7 + highpass(noise(.5), 4000)*env(t, .001, .03)*.5


def bash():
    t = t_of(.4)
    thump = np.sin(2*np.pi*(95 - 30*t)*t)*env(t, .002, .08)
    metal = partials(t, [612, 1453, 2311], [.09, .06, .04], [.7, .5, .3])
    return thump*1.3 + metal*.8 + lowpass(noise(.4), 1500)*env(t, .001, .03)


def charge():
    t = t_of(.6)
    whoosh = lowpass(noise(.6), 700)*np.exp(-((t-.12)/.07)**2)
    hit = np.zeros_like(t); tt = t_of(.45)
    place(hit, np.sin(2*np.pi*(70-25*tt)*tt)*env(tt, .002, .12)*1.6 + lowpass(noise(.45), 1200)*env(tt, .001, .05), .16)
    return whoosh*.9 + hit


def thorn():
    t = t_of(.4)
    crack = highpass(noise(.4), 1200)*env(t, .001, .02)
    wood = partials(t, [310, 720, 1180], [.05, .04, .03], [.8, .5, .3])
    rustle = lowpass(highpass(noise(.4), 2500), 6000)*env(t, .03, .12)*.4
    return crack + wood + rustle


def bone():
    # Corpse attack: a dull crunch and a dry clatter of bones, no metal.
    t = t_of(.5)
    base = lowpass(noise(.5), 600)*env(t, .002, .05)*1.5
    for s in (.03, .09, .14, .2):
        tt = t_of(.08); f = RNG.uniform(500, 900)
        place(base, (np.sin(2*np.pi*f*tt)+lowpass(noise(.08), 2500))*np.exp(-tt/.015)*.6, s)
    return base


def dark():
    t = t_of(.6)
    drone = np.sin(2*np.pi*(62+8*np.sin(2*np.pi*3*t))*t)*env(t, .12, .25)
    hiss = lowpass(noise(.6), 1800)*(t/.6)**2*np.exp(-np.maximum(0, t-.45)/.04)
    return drone*1.2 + hiss*.7


def wisp():
    t = t_of(.55)
    f = 880 + 60*np.sin(2*np.pi*7*t)
    whistle = np.sin(2*np.pi*np.cumsum(f)/SR)*env(t, .05, .2)
    air = lowpass(highpass(noise(.55), 1500), 5000)*env(t, .04, .18)*.5
    return whistle*.5 + air


def zap():
    t = t_of(.35)
    buzz = np.sign(np.sin(2*np.pi*118*t))*env(t, .002, .07)*.5
    crack = highpass(noise(.35), 3000)*env(t, .001, .03)
    return lowpass(buzz, 2500) + crack


def venom():
    t = t_of(.5)
    base = np.zeros_like(t)
    for _ in range(9):
        tt = t_of(.06); f0 = RNG.uniform(300, 700)
        place(base, np.sin(2*np.pi*(f0+f0*2*tt/.06)*tt)*np.exp(-tt/.02)*.5, RNG.uniform(0, .35))
    hiss = lowpass(highpass(noise(.5), 3000), 7000)*env(t, .02, .15)*.4
    return base + hiss


def blast():
    t = t_of(.7)
    boom = np.sin(2*np.pi*(55-20*t)*t)*env(t, .003, .22)*1.6
    body = lowpass(noise(.7), 500)*env(t, .002, .18)*1.4
    debris = highpass(noise(.7), 2500)*env(t, .01, .08)*.4
    return boom + body + debris


def combo():
    # A rising four-note gold chime for a combo switching on.
    t = t_of(1.0); base = np.zeros_like(t)
    for i, f in enumerate([784, 988, 1175, 1568]):
        tt = t_of(.7); place(base, partials(tt, [f, f*2, f*3], [.35, .2, .12], [1, .35, .15])*.5, i*.07)
    return base + highpass(noise(1.0), 5000)*env(t, .25, .3)*.12


def write(name, data, level=.75):
    peak = np.max(np.abs(data)) or 1
    data = np.tanh(data/peak*1.15)/np.tanh(1.15)*level
    fade = min(int(SR*.04), len(data)); data[-fade:] *= np.linspace(1, 0, fade)
    stereo = np.column_stack((data, np.roll(data, int(.007*SR))*.96))
    pcm = np.int16(np.clip(stereo, -1, 1)*32767)
    with wave.open(str(OUT/(name+'.wav')), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


FAMILIES = {'fire': fire, 'ice': ice, 'shatter': shatter, 'arcane': arcane, 'rune': rune, 'bash': bash, 'charge': charge,
            'thorn': thorn, 'bone': bone, 'dark': dark, 'wisp': wisp, 'zap': zap, 'venom': venom, 'blast': blast, 'combo': combo}
if __name__ == '__main__':
    for name, make in FAMILIES.items():
        write('sfx-'+name, make())
    print('wrote', len(FAMILIES))
