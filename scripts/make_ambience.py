#!/usr/bin/env python3
"""Season ambience and three battle cues. Synthesized from noise and sine partials only:
no samples, no recordings, no third-party audio, no paid service.

2026-12-29 (민건님 지시: 계절 환경음, 마법 공격·방어·되받기·피격·승패 효과음 원본 생성,
과하지 않은 배경음, 개별 음소거). Writes, into assets/audio:
  amb-spring.mp3  breeze through blossoms, a brook, sparse birds
  amb-summer.mp3  warm wind, a cicada shimmer that swells and rests
  amb-autumn.mp3  dry leaves skittering, low gusts
  amb-winter.mp3  cold wind on snow, a far ice tinkle now and then
  riposte.wav     a parry ring and a quick counter swish (되받기)
  guard-block.wav a dull shield thud for a blow that was blocked
  victory.wav     a short rising harp and bell figure for a won fight
  boss-phase.wav  a low rising swell and dark bell when a guardian enters its second act
  habit-ok.wav    two bright bell notes when a second-act habit is answered
  habit-fail.wav  a dull falling knock when it is missed
Each ambience loop is 24 s with a crossfaded seam, so it loops without a click.
Run: python3 scripts/make_ambience.py   (needs numpy, scipy, ffmpeg)
"""
import json
import subprocess
import tempfile
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'audio'
SR = 32000
RNG = np.random.default_rng(20261229)
LOOP = 24.0


def filt(x, kind, cut, order=2):
    if kind == 'band':
        cut = [cut[0], min(cut[1], SR/2*.95)]
    else:
        cut = min(cut, SR/2*.95)
    return sosfilt(butter(order, cut, kind, fs=SR, output='sos'), x)


def noise(seconds):
    return RNG.standard_normal(int(seconds*SR))


def lfo(t, rate, depth, phase=0.0):
    return 1 - depth/2 + depth/2*np.sin(2*np.pi*rate*t + phase)


def seamless(x, fade=2.0):
    """Crossfade the tail into the head so the loop has no seam."""
    n = int(LOOP*SR); f = int(fade*SR)
    x = x[:n+f].copy()
    ramp = np.linspace(0, 1, f)
    x[:f] = x[:f]*ramp + x[n:n+f]*(1-ramp)
    return x[:n]


def place(buf, sound, at):
    i = int(at*SR) % len(buf)
    end = min(len(buf), i+len(sound))
    buf[i:end] += sound[:end-i]
    rest = len(sound)-(end-i)
    if rest > 0:
        buf[:rest] += sound[end-i:]


def bird(seconds=.35):
    t = np.arange(int(seconds*SR))/SR
    f0 = RNG.uniform(2600, 3800); sweep = RNG.uniform(-900, 900)
    f = f0 + sweep*t/seconds + 260*np.sin(2*np.pi*RNG.uniform(18, 30)*t)
    phase = 2*np.pi*np.cumsum(f)/SR
    env = np.sin(np.pi*np.clip(t/seconds, 0, 1))**2
    return np.sin(phase)*env*.18


def tinkle():
    t = np.arange(int(1.6*SR))/SR
    f = RNG.uniform(2200, 3400)
    return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*d) for r, a, d in ((1, 1, 3), (2.76, .35, 5), (5.4, .12, 8)))*.05


def leaf():
    t = np.arange(int(RNG.uniform(.08, .22)*SR))/SR
    return filt(RNG.standard_normal(len(t)), 'band', (1800, 6500))*np.exp(-t*28)*.22


def spring(t):
    wind = filt(noise(LOOP+2), 'band', (180, 1200))*lfo(t, .07, .7)*.32
    brook = filt(noise(LOOP+2), 'band', (900, 4200))*(.55+.45*np.abs(filt(noise(LOOP+2), 'low', 6)))*.12
    x = wind + brook
    for _ in range(14):
        place(x, bird(RNG.uniform(.18, .4)), RNG.uniform(0, LOOP))
    return x


def summer(t):
    wind = filt(noise(LOOP+2), 'band', (120, 800))*lfo(t, .05, .6)*.28
    carrier = filt(noise(LOOP+2), 'band', (4200, 7600))
    pulse = .5+.5*np.sin(2*np.pi*42*t)
    swell = np.clip(np.sin(2*np.pi*t/12.0), 0, 1)**1.5
    return wind + carrier*pulse*swell*.06


def autumn(t):
    gust = filt(noise(LOOP+2), 'band', (90, 700))*lfo(t, .09, .85, 1.3)*.36
    x = gust.copy()
    for _ in range(70):
        place(x, leaf(), RNG.uniform(0, LOOP))
    return x


def winter(t):
    howl = filt(noise(LOOP+2), 'band', (300, 900), 3)*lfo(t, .06, .9)*.34
    hiss = filt(noise(LOOP+2), "high", 3500)*lfo(t, .11, .6, 2.0)*.02
    x = howl + hiss
    for _ in range(4):
        place(x, tinkle(), RNG.uniform(0, LOOP))
    return x


def riposte():
    t = np.arange(int(.7*SR))/SR
    ring = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, a, d in ((1180, 1, 7), (2950, .5, 10), (4410, .25, 14)))
    swish = filt(RNG.standard_normal(len(t)), 'band', (1500, 7000))*np.exp(-((t-.16)/.05)**2)*.9
    hit = filt(RNG.standard_normal(len(t)), 'low', 900)*np.exp(-np.maximum(t-.22, 0)*30)*(t > .22)*.8
    return ring*.5 + swish + hit


def guard_block():
    t = np.arange(int(.45*SR))/SR
    thud = np.sin(2*np.pi*(110+60*np.exp(-t*30))*t)*np.exp(-t*16)
    body = filt(RNG.standard_normal(len(t)), 'band', (200, 1400))*np.exp(-t*35)*.6
    return thud + body


def victory():
    t = np.arange(int(2.4*SR))/SR
    out = np.zeros_like(t)
    for i, note in enumerate((67, 71, 74, 79)):
        f = 440*2**((note-69)/12); start = i*.11
        s = np.clip(t-start, 0, None)
        out += sum(np.sin(2*np.pi*f*k*s)*np.exp(-s*(2.4+k))/k**1.5 for k in range(1, 6))*(t >= start)*.5
    f = 440*2**((86-69)/12)
    s = np.clip(t-.44, 0, None)
    out += sum(a*np.sin(2*np.pi*f*r*s)*np.exp(-s*d) for r, a, d in ((1, 1, 1.6), (2.76, .3, 2.6)))*(t >= .44)*.35
    return filt(out, 'low', 5200)


def boss_phase():
    # A guardian's second act: a low swell that rises a fifth, then a dark bell.
    t = np.arange(int(1.8*SR))/SR
    f0 = 55*2**((t/1.1).clip(0, 1)*7/12)
    sweep = np.sin(2*np.pi*np.cumsum(f0)/SR)+.5*np.sin(2*np.pi*np.cumsum(f0*2.01)/SR)
    swell = sweep*np.minimum(1, t/.9)*np.exp(-np.clip(t-1.0, 0, None)*4)
    rumble = filt(noise(1.8), 'low', 180)*np.minimum(1, t/.6)*np.exp(-np.clip(t-1.0, 0, None)*3)*.6
    f = 440*2**((50-69)/12)
    s = np.clip(t-.95, 0, None)
    bell = sum(a*np.sin(2*np.pi*f*r*s)*np.exp(-s*d) for r, a, d in ((1, 1, 2.2), (2.4, .45, 3.0), (3.9, .2, 4.5)))*(t >= .95)
    return filt(swell*.6+rumble+bell*.8, 'low', 3600)


def habit_ok():
    # Answered: two bright bell notes a fifth apart, a short sparkle.
    t = np.arange(int(.9*SR))/SR
    out = np.zeros_like(t)
    for i, note in enumerate((76, 83)):
        f = 440*2**((note-69)/12); s = np.clip(t-i*.09, 0, None)
        out += sum(a*np.sin(2*np.pi*f*r*s)*np.exp(-s*d) for r, a, d in ((1, 1, 4.5), (2.0, .35, 7), (3.01, .15, 9)))*(t >= i*.09)
    return filt(out, 'low', 7000)


def habit_fail():
    # Missed: a dull low knock that falls a tone, no ring.
    t = np.arange(int(.7*SR))/SR
    f = 98*2**(-np.clip(t/.35, 0, 1)*2/12)
    body = np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)
    knock = filt(noise(.7), 'low', 400)*np.exp(-t*22)*.8
    return filt(body+knock, 'low', 1800)


def normalize(x, level):
    return x/(np.max(np.abs(x))+1e-9)*level


def write_wav(name, x, level=.8):
    pcm = (normalize(x, level)*32767).astype(np.int16)
    wavfile.write(OUT/(name+'.wav'), SR, pcm)


def write_loop(name, x, level=.5):
    pcm = (normalize(x, level)*32767).astype(np.int16)
    with tempfile.TemporaryDirectory() as tmp:
        wave = Path(tmp)/(name+'.wav')
        wavfile.write(wave, SR, pcm)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wave), '-codec:a', 'libmp3lame', '-b:a', '64k', str(OUT/(name+'.mp3'))], check=True)


def main():
    t = np.arange(int((LOOP+2)*SR))/SR
    meta = []
    for name, make in (('spring', spring), ('summer', summer), ('autumn', autumn), ('winter', winter)):
        write_loop('amb-'+name, seamless(make(t)))
        meta.append({'file': 'amb-'+name+'.mp3', 'seconds': LOOP, 'loop': True, 'source': 'Original season ambience from filtered noise and sine partials; scripts/make_ambience.py'})
    write_wav('riposte', riposte(), .75)
    write_wav('guard-block', guard_block(), .7)
    write_wav('victory', victory(), .7)
    write_wav('boss-phase', boss_phase(), .75)
    write_wav('habit-ok', habit_ok(), .6)
    write_wav('habit-fail', habit_fail(), .7)
    score = OUT/'score.json'
    data = json.loads(score.read_text()) if score.exists() else []
    data = [e for e in data if not e['file'].startswith('amb-')] + meta
    score.write_text(json.dumps(data, ensure_ascii=False, indent=1)+'\n')
    print('wrote', [m['file'] for m in meta], 'riposte.wav guard-block.wav victory.wav boss-phase.wav habit-ok.wav habit-fail.wav')


if __name__ == '__main__':
    main()
