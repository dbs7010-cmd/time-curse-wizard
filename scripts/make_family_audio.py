#!/usr/bin/env python3
"""Hit and cast sounds per skill family.

2026-12-15 (user: "검 소리, 시체 공격 소리 등 감각에 맞게") and 2026-12-16 (user: "네크면 네크답게,
지금 사운드들이 너무 뿅뿅거려"): every sound is built from filtered noise, low thumps and short
grains, the way foley is: no sine sweeps or whistles, nothing that reads as a game beep.
Original synthesis (numpy + scipy), no samples.
Run: python3 scripts/make_family_audio.py  -> assets/audio/sfx-<family>.wav, cast-<talent>.wav
"""
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'audio'
SR = 32000
RNG = np.random.default_rng(161216)


def t_of(s):
    return np.arange(int(SR*s))/SR


def noise(s):
    return RNG.normal(0, 1, int(SR*s))


def lp(x, f, o=2):
    return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)


def env(t, a, d):
    return np.minimum(1, t/max(a, 1e-4))*np.exp(-np.maximum(0, t-a)/d)


def place(base, sig, start):
    i = int(start*SR); end = min(len(base), i+len(sig))
    if end > i: base[i:end] += sig[:end-i]
    return base


def thump(s, f0, f1, decay, amp=1.0):
    """A body hit: a low pitch that drops fast (felt more than heard)."""
    t = t_of(s); f = f1+(f0-f1)*np.exp(-t/.03)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(t, .002, decay)*amp


def grains(s, n, lo, hi, length=(.008, .03), spread=(0, .3), amp=(.3, .8)):
    """Short bursts of band-passed noise: crunch, clatter, crackle, bubbles."""
    base = np.zeros(int(SR*s))
    for _ in range(n):
        g = RNG.uniform(*length); tt = t_of(g); c = RNG.uniform(lo, hi)
        place(base, bp(noise(g), c*.7, min(c*1.4, SR/2-100))*np.exp(-tt/(g/3))*RNG.uniform(*amp), RNG.uniform(*spread))
    return base


def room(x, size=.35, wet=.18, dark=3500):
    ir = lp(noise(size), dark)*np.exp(-t_of(size)/(size/4))
    ir /= np.sqrt(np.sum(ir**2)) or 1
    return x+fftconvolve(x, ir)[:len(x)]*wet


def pad(x, s):
    return np.concatenate([x, np.zeros(max(0, int(SR*s)-len(x)))])


# ---- hits ---------------------------------------------------------------------------------
def fire():
    t = t_of(.6)
    cut = 300+1800*np.exp(-t/.08)
    roar = np.zeros_like(t); n = noise(.6)
    for i in range(0, len(t), 640):
        seg = slice(i, i+640); roar[seg] = lp(n[seg], float(cut[i]))[:len(roar[seg])]
    roar *= env(t, .015, .18)
    return thump(.6, 120, 50, .09, .8)+roar*1.6+hp(grains(.6, 16, 2500, 6000, (.003, .008), (.03, .45)), 1500)*.7


def ice():
    t = t_of(.55)
    crack = hp(noise(.55), 2500)*env(t, .001, .012)*1.2
    crunch = grains(.55, 22, 1800, 5500, (.004, .02), (0, .14), (.3, .9))
    return thump(.55, 150, 70, .05, .7)+crack+crunch+room(np.zeros_like(t), .1)


def shatter():
    t = t_of(.7)
    return thump(.7, 130, 55, .07, .9)+hp(noise(.7), 3000)*env(t, .001, .03)+grains(.7, 34, 2200, 7000, (.004, .025), (0, .25), (.2, .8))


def arcane():
    # A dull pressure blast: low drop, then a short airy rush. No rising tone.
    t = t_of(.6)
    rush = bp(noise(.6), 500, 1600)*env(t, .03, .12)
    return room(thump(.6, 95, 38, .16, 1.3)+rush*.9+lp(noise(.6), 300)*env(t, .002, .06)*.8, .3, .25)


def rune():
    t = t_of(.55)
    grit = bp(noise(.55), 700, 3000)*env(t, .001, .04)
    stone = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f, a, d in ((231, .5, .06), (517, .3, .04), (883, .15, .03)))
    return room(thump(.55, 150, 60, .08, 1.0)+grit+stone, .25, .2)


def bash():
    t = t_of(.45)
    clank = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f, a, d in ((347, .5, .05), (821, .3, .035), (1290, .15, .025)))
    return thump(.45, 110, 45, .1, 1.5)+clank*.7+lp(noise(.45), 1800)*env(t, .001, .03)


def charge():
    t = t_of(.65)
    whoosh = lp(noise(.65), 700)*np.exp(-((t-.12)/.07)**2)
    hit = np.zeros_like(t); tt = t_of(.5)
    place(hit, thump(.5, 90, 35, .13, 1.7)+lp(noise(.5), 1300)*env(tt, .001, .05), .16)
    return whoosh*.9+hit


def thorn():
    t = t_of(.45)
    crack = hp(noise(.45), 1500)*env(t, .001, .02)
    splinter = grains(.45, 10, 900, 2600, (.006, .02), (0, .1))
    rustle = bp(noise(.45), 2500, 6500)*env(t, .03, .12)*.35
    return thump(.45, 140, 60, .05, .6)+crack+splinter+rustle


def bone():
    # Corpse strike: a wet body thud, a crunch, a dry clatter of bones. Low and heavy.
    t = t_of(.6)
    crunch = bp(noise(.6), 250, 1400)*env(t, .002, .05)*1.4
    clatter = grains(.6, 10, 700, 2000, (.008, .025), (.04, .3), (.3, .7))
    return room(thump(.6, 85, 40, .1, 1.6)+crunch+clatter, .3, .2, 2500)


def dark():
    # A curse lands: a reversed rush sucked into a deep thud, and a low growl under it.
    t = t_of(.75)
    swell = lp(noise(.75), 1400)*(np.clip(t/.32, 0, 1)**3)*np.exp(-np.maximum(0, t-.32)/.015)
    hit = np.zeros_like(t); place(hit, thump(.4, 70, 30, .14, 1.6), .32)
    growl = lp(noise(.75), 220)*(1+.6*np.sin(2*np.pi*27*t))*env(t, .25, .2)*1.2
    return room(swell*.9+hit+growl, .45, .3, 2000)


def wisp():
    # A ghost passes: a breath through two vowel bands with a slow tremble. No whistle.
    t = t_of(.7)
    n = noise(.7)
    breath = (bp(n, 380, 700)*1.0+bp(n, 1000, 1500)*.6)*(.7+.3*np.sin(2*np.pi*6*t))*np.sin(np.pi*np.clip(t/.6, 0, 1))**1.5
    return room(breath+thump(.7, 80, 40, .08, .4), .5, .35, 2500)


def zap():
    t = t_of(.4)
    sparks = np.zeros_like(t)
    for _ in range(24):
        place(sparks, hp(noise(.004), 2500)*RNG.uniform(.4, 1), RNG.uniform(0, .22))
    hum = lp(np.sign(np.sin(2*np.pi*60*t)), 700)*env(t, .002, .08)*.4
    return sparks+hum+thump(.4, 120, 50, .04, .6)


def venom():
    # A wet splat, then bubbling: low band-passed grains, not tones.
    t = t_of(.6)
    splat = lp(noise(.6), 900)*env(t, .002, .04)*1.4
    bubbles = grains(.6, 14, 180, 650, (.015, .04), (.05, .45), (.3, .7))
    return splat+bubbles*1.2+bp(noise(.6), 2500, 6000)*env(t, .02, .12)*.25


def blast():
    t = t_of(.8)
    return room(thump(.8, 70, 28, .24, 1.8)+lp(noise(.8), 500)*env(t, .002, .2)*1.4+hp(noise(.8), 2500)*env(t, .01, .08)*.4, .4, .2)


def combo():
    # A combo switching on: a low gong and a rising shimmer of dust, not a jingle.
    t = t_of(1.2)
    gong = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f, a, d in ((98, 1, .6), (231, .5, .45), (379, .3, .35), (553, .2, .25)))*env(t, .004, 10)
    shimmer = bp(noise(1.2), 3000, 8000)*np.clip(t/.5, 0, 1)*np.exp(-np.maximum(0, t-.5)/.25)*.25
    return room(gong*.9+shimmer+thump(1.2, 90, 40, .12, .6), .8, .35, 3000)


# ---- casts (the hero's wind-up; spellblade keeps its own blade-cast) ----------------------
def cast_mage():
    t = t_of(.5)
    return lp(noise(.5), 1200)*np.sin(np.pi*np.clip(t/.45, 0, 1))**2*1.2+hp(grains(.5, 8, 2500, 6000, (.003, .006), (.1, .4)), 1500)*.5


def cast_guard():
    t = t_of(.45)
    return bp(noise(.45), 250, 1200)*env(t, .03, .1)*1.1+grains(.45, 6, 400, 1500, (.01, .03), (0, .2), (.2, .5))


def cast_necro():
    t = t_of(.6)
    exhale = bp(noise(.6), 150, 700)*np.sin(np.pi*np.clip(t/.55, 0, 1))**2*1.3
    rattle = grains(.6, 9, 600, 1800, (.008, .02), (.15, .5), (.2, .5))
    return room(exhale+rattle, .4, .3, 1800)


def cast_alch():
    t = t_of(.45)
    clink = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f, a, d in ((1180, .35, .03), (2650, .2, .02)))
    fizz = bp(noise(.45), 2500, 7000)*env(t, .04, .15)*.4
    return clink+np.roll(fizz, int(.03*SR))+lp(noise(.45), 600)*env(t, .002, .03)*.5


def foe_mage():
    # An enemy spell: a crackling rush toward the hero (replaces the old chirp).
    t = t_of(.55)
    return lp(noise(.55), 1600)*np.sin(np.pi*np.clip(t/.5, 0, 1))**2+hp(grains(.55, 14, 2500, 6500, (.003, .007), (.05, .45)), 1500)*.6+thump(.55, 100, 45, .06, .5)


# ---- interface cues (2026-12-16, user: "띠리링 이런 것도 별로"): no melodies, no chimes ------
def ui_reward():
    # A pouch set down: a soft thud and a few coins settling.
    t = t_of(.5)
    coins = grains(.5, 7, 2600, 5200, (.01, .03), (.04, .28), (.2, .5))
    return thump(.5, 110, 50, .06, .7)+lp(noise(.5), 900)*env(t, .002, .03)*.6+coins


def ui_upgrade():
    # Something settles into place: a dust rush, then a low weighty knock.
    t = t_of(.7)
    rush = bp(noise(.7), 600, 2600)*np.clip(t/.18, 0, 1)**2*np.exp(-np.maximum(0, t-.18)/.04)
    knock = np.zeros_like(t); place(knock, thump(.5, 120, 50, .08, 1.2)+lp(noise(.5), 1200)*env(t_of(.5), .001, .02), .18)
    return room(rush*.8+knock, .35, .25, 2500)


def ui_heal():
    # A slow warm breath in and out.
    t = t_of(.9)
    return room(lp(noise(.9), 900)*np.sin(np.pi*np.clip(t/.85, 0, 1))**2*1.1, .5, .3, 2000)


def ui_guard():
    # A blow caught on a guard: a muffled knock, no ringing.
    t = t_of(.4)
    return thump(.4, 130, 55, .06, 1.1)+bp(noise(.4), 400, 1800)*env(t, .001, .035)


def ui_focus():
    t = t_of(.6)
    return bp(noise(.6), 500, 2000)*np.sin(np.pi*np.clip(t/.55, 0, 1))**2*.9


def write(name, data, level=.75):
    data = data-np.mean(data)
    peak = np.max(np.abs(data)) or 1
    data = np.tanh(data/peak*1.1)/np.tanh(1.1)*level
    fade = min(int(SR*.04), len(data)); data[-fade:] *= np.linspace(1, 0, fade)
    stereo = np.column_stack((data, np.roll(data, int(.006*SR))*.95))
    pcm = np.int16(np.clip(stereo, -1, 1)*32767)
    with wave.open(str(OUT/(name+'.wav')), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


FAMILIES = {'fire': fire, 'ice': ice, 'shatter': shatter, 'arcane': arcane, 'rune': rune, 'bash': bash, 'charge': charge,
            'thorn': thorn, 'bone': bone, 'dark': dark, 'wisp': wisp, 'zap': zap, 'venom': venom, 'blast': blast, 'combo': combo}
CASTS = {'mage': cast_mage, 'guard': cast_guard, 'necro': cast_necro, 'alch': cast_alch}
if __name__ == '__main__':
    for name, make in FAMILIES.items():
        write('sfx-'+name, make())
    for name, make in CASTS.items():
        write('cast-'+name, make(), .55)
    write('foe-mage', foe_mage(), .7)
    write('reward', ui_reward(), .55)
    write('upgrade', ui_upgrade(), .6)
    write('heal', ui_heal(), .45)
    write('guard', ui_guard(), .6)
    write('focus', ui_focus(), .45)
    print('wrote', len(FAMILIES)+len(CASTS))
