#!/usr/bin/env python3
"""Original score and sound design. No samples or third-party music.

v3 (2026-12-09): string vibrato fixed (it warbled like a siren on long notes).
v2 (2026-12-09): softer, more cinematic palette. Bowed strings, a breathy choir, harp, low
bells and frame drums replace the bright sine plucks and beeps. Every voice goes through a
low-pass filter and a shared noise-tail reverb, so nothing chirps. Death has its own slow,
solemn piece instead of a four-note jingle.
"""
import json
import subprocess
import tempfile
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'audio'
OUT.mkdir(parents=True, exist_ok=True)
SR = 32000
RNG = np.random.default_rng(230613)


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def lp(x, cutoff, order=2):
    return sosfilt(butter(order, min(cutoff, SR/2*.95), 'low', fs=SR, output='sos'), x)


def hp(x, cutoff, order=2):
    return sosfilt(butter(order, cutoff, 'high', fs=SR, output='sos'), x)


def bp(x, low, high, order=2):
    return sosfilt(butter(order, [low, min(high, SR/2*.95)], 'band', fs=SR, output='sos'), x)


def env(t, attack, duration, release):
    rise = np.minimum(t/max(attack, 1e-4), 1)
    fall = np.clip((duration+release-t)/max(release, 1e-4), 0, 1)
    return rise*fall


def saw(f, t, phase=0.0):
    out = np.zeros_like(t)
    for k in range(1, int(min(24, (SR/2*.8)/f))+1):
        out += np.sin(2*np.pi*f*k*t + phase*k)/k
    return out


def voice(note, duration, instrument, strength=1.0):
    tail = {'bell': 5.0, 'harp': 2.4, 'piano': 2.6, 'strings': 1.2, 'cello': 1.2, 'choir': 1.6, 'flute': .5}.get(instrument, 1)
    t = np.arange(int((duration+tail)*SR))/SR
    f = hz(note)
    if instrument in ('strings', 'cello'):
        # Vibrato goes into the phase as an integral, not as t*(1+vib): multiplying time made the
        # pitch swing grow with note length (110 Hz drifted 42-150 Hz by the fourth second).
        vib = .004*np.sin(2*np.pi*5.1*t)*np.minimum(t/.8, 1)
        warped = np.cumsum(1+vib)/SR
        sig = sum(saw(f*(1+d), warped, RNG.uniform(0, 6)) for d in (-.0035, 0, .0035))/3
        sig = lp(sig, 1500 if instrument == 'strings' else 700)
        sig *= env(t, .35 if instrument == 'strings' else .12, duration, .9)
    elif instrument == 'staccato':
        sig = lp(saw(f, t), 650)*np.minimum(t/.012, 1)*np.exp(-t*7)
    elif instrument == 'choir':
        base = sum(saw(f*(1+d), t, RNG.uniform(0, 6)) for d in (-.005, .002, .006))/3
        sig = bp(base, 500, 950)*.9+bp(base, 1050, 1300)*.45
        sig *= env(t, .7, duration, 1.4)*(1+.05*np.sin(2*np.pi*.4*t))
    elif instrument == 'harp':
        sig = sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(2.2+k*1.1))/k**1.4 for k in range(1, 7))
        sig = lp(sig*np.minimum(t/.004, 1), 2600)
    elif instrument == 'piano':
        sig = sum(np.sin(2*np.pi*f*k*t+k*.1)*np.exp(-t*(1.2+k*.9))/k**1.8 for k in range(1, 7))
        sig = lp(sig*np.minimum(t/.006, 1), 2200)
    elif instrument == 'bell':
        sig = sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*d) for r, a, d in ((1, 1, .9), (2.0, .45, 1.4), (2.76, .3, 1.9), (5.4, .12, 3.2), (8.93, .05, 5)))
        sig = lp(sig*np.minimum(t/.003, 1), 3500)
    elif instrument == 'flute':
        ph = 2*np.pi*f*t+.012*np.sin(2*np.pi*4.6*t)
        breath = lp(RNG.normal(0, 1, len(t)), 2400)*.04
        sig = lp(np.sin(ph)+.1*np.sin(2*ph), 2000)+breath
        sig *= env(t, .18, duration, .35)
    else:
        raise ValueError(instrument)
    return sig*strength


def drum(kind, strength=1.0):
    t = np.arange(int(1.2*SR))/SR
    noise = RNG.normal(0, 1, len(t))
    if kind == 'taiko':
        body = np.sin(2*np.pi*(68*t-14*t*t))*np.exp(-t*5.5)
        skin = lp(noise, 900)*np.exp(-t*22)*.5
        return (body+skin)*strength
    if kind == 'frame':
        return (np.sin(2*np.pi*(120*t-30*t*t))*np.exp(-t*12)*.6+bp(noise, 400, 2200)*np.exp(-t*30)*.35)*strength
    raise ValueError(kind)


def place(track, signal, start, loop=True):
    start = int(start*SR)
    if loop:
        start %= len(track)
        for offset in range(0, len(signal), len(track)):
            block = signal[offset:offset+len(track)]
            first = min(len(block), len(track)-start)
            track[start:start+first] += block[:first]
            if first < len(block):
                track[:len(block)-first] += block[first:]
    else:
        n = min(len(signal), len(track)-start)
        if n > 0:
            track[start:start+n] += signal[:n]


def impulse(seconds=2.6, cutoff=4200):
    t = np.arange(int(seconds*SR))/SR
    ir = lp(RNG.normal(0, 1, len(t)), cutoff)*np.exp(-t*3.2)
    ir[0] = 0
    return ir/np.sqrt(np.sum(ir**2))


IR = impulse()
IR_SHORT = impulse(1.1, 5000)


def reverb(dry, wet=.32, loop=False, ir=IR):
    tail = fftconvolve(dry, ir)
    if loop:
        out = tail[:len(dry)].copy()
        rest = tail[len(dry):]
        for i in range(0, len(rest), len(dry)):
            block = rest[i:i+len(dry)]
            out[:len(block)] += block
    else:
        out = np.concatenate([dry, np.zeros(len(ir)-1)])
        out = out[:len(tail)]
        out, tail = out, tail
        return dry_wet(out, tail, wet)
    return dry_wet(dry, out, wet)


def dry_wet(dry, wet_signal, wet):
    return dry*(1-wet*.5)+wet_signal*wet*.5


def write(name, data, mp3=False, loop=False, level=.8):
    peak = np.max(np.abs(data)) or 1
    data = np.tanh(data/peak*1.2)/np.tanh(1.2)*level
    stereo = np.column_stack((data, np.roll(data, int(.009*SR))*.97))
    if not loop:
        fade = min(int(SR*.06), len(stereo))
        stereo[-fade:] *= np.linspace(1, 0, fade)[:, None]
    pcm = np.int16(np.clip(stereo, -1, 1)*32767)
    if mp3:
        with tempfile.TemporaryDirectory(prefix='tcw-score-') as folder:
            wave = Path(folder)/'score.wav'
            wavfile.write(wave, SR, pcm)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wave), '-codec:a', 'libmp3lame', '-b:a', '112k', str(OUT/(name+'.mp3'))], check=True)
    else:
        wavfile.write(OUT/(name+'.wav'), SR, pcm)
    return round(len(data)/SR, 3)


MAJOR = [0, 2, 4, 5, 7, 9, 11]
DORIAN = [0, 2, 3, 5, 7, 9, 10]
MINOR = [0, 2, 3, 5, 7, 8, 10]


def degree(root, scale, d):
    return root+scale[d % 7]+12*(d//7)


# A slow, singable line: half and whole notes, never a run of beeps.
MELODY = [(4, 2), (3, 1), (2, 1), (1, 4), (2, 2), (4, 2), (5, 3), (4, 1), (2, 4), (0, 2), (1, 1), (2, 1), (4, 3), (3, 1), (2, 4)]
PROG = [0, 5, 3, 4, 0, 5, 3, 4]

# name: tempo, root, scale, pad, lead, arpeggio, drums
TRACKS = {
    'title': (62, 62, DORIAN, 'strings', 'piano', 'harp', None),
    'spring': (70, 60, MAJOR, 'strings', 'flute', 'harp', None),
    'summer': (78, 62, MAJOR, 'strings', 'flute', 'harp', None),
    'autumn': (64, 57, MINOR, 'cello', 'piano', 'harp', None),
    'winter': (56, 62, DORIAN, 'strings', 'bell', None, None),
    'chapter': (64, 60, MAJOR, 'strings', 'bell', 'harp', None),
    'battle': (96, 50, DORIAN, 'choir', None, 'staccato', 'battle'),
    'boss': (88, 45, MINOR, 'choir', 'cello', 'staccato', 'boss'),
}

metadata = []
for name, (tempo, root, scale, pad, lead, arp, drums) in TRACKS.items():
    beat = 60/tempo
    bars = len(PROG)
    track = np.zeros(round(bars*4*beat*SR))
    for bar, chord in enumerate(PROG):
        t0 = bar*4*beat
        notes = [degree(root-12, scale, chord+i) for i in (0, 2, 4)]
        for n in notes:
            place(track, voice(n, beat*3.9, pad, .16 if pad == 'choir' else .12), t0)
        place(track, voice(notes[0]-12, beat*3.9, 'cello', .14), t0)
        if arp == 'harp':
            for q in range(4):
                place(track, voice(notes[q % 3]+12, beat*.9, 'harp', .09), t0+q*beat)
        elif arp == 'staccato':
            pattern = [0, 0, 2, 0, 1, 0, 2, 1]
            for e in range(8):
                place(track, voice(notes[pattern[e]], beat*.4, 'staccato', .17 if e % 2 == 0 else .11), t0+e*beat/2)
        if drums == 'battle':
            # A light pulse under the strings: no pounding drum line, so blade and spell sounds stay clear.
            place(track, drum('taiko', .22), t0)
            for p in (1, 2, 3):
                place(track, drum('frame', .1), t0+p*beat)
        elif drums == 'boss':
            for p, s in ((0, .65), (.75, .3), (2, .55), (2.5, .3), (3.25, .35)):
                place(track, drum('taiko', s), t0+p*beat)
    if lead:
        cursor = 0.0
        for d, length in MELODY*2:
            if cursor >= bars*4:
                break
            n = degree(root+(12 if lead in ('bell', 'flute') else 0), scale, d)
            place(track, voice(n, beat*length*.92, lead, .16 if lead != 'bell' else .13), cursor*beat)
            cursor += length
    mix = reverb(track, .42 if name not in ('battle', 'boss') else .28, loop=True)
    mix = lp(mix, 6000)
    seconds = write(name, mix, mp3=True, loop=True, level=.78)
    metadata.append({'file': name+'.mp3', 'seconds': seconds, 'bpm': tempo, 'loop': True, 'source': 'Original composition, procedural strings/choir/harp/bells; scripts/make_audio.py'})
    print('Rendered music:', name, seconds, 's', flush=True)

# Death: a slow minor lament. A low choir holds each chord, a bell tolls, a lone piano falls.
beat = 60/46
length = 30
death = np.zeros(int(length*SR))
for i, chord in enumerate([[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52], [50, 53, 57]]):
    for n in chord:
        place(death, voice(n, beat*4.6, 'choir', .2), i*beat*4, loop=False)
    place(death, voice(chord[0]-12, beat*4.6, 'cello', .2), i*beat*4, loop=False)
for k in range(5):
    place(death, voice(38, 1, 'bell', .32), k*beat*4, loop=False)
for n, at in ((69, 2), (65, 3), (62, 6), (60, 7), (57, 10), (58, 14), (57, 15), (50, 18)):
    place(death, voice(n, beat*1.6, 'piano', .12), at*beat, loop=False)
death = reverb(death, .55)[:int(length*SR)]
death *= np.clip((length-np.arange(len(death))/SR)/5, 0, 1)
seconds = write('death', death, mp3=True, level=.7)
metadata.append({'file': 'death.mp3', 'seconds': seconds, 'loop': False, 'source': 'Original slow lament: choir, tolling bell, piano; scripts/make_audio.py'})


def sfx(name):
    if name == 'tap':
        t = np.arange(int(.08*SR))/SR
        return bp(RNG.normal(0, 1, len(t)), 1800, 4200)*np.exp(-t*90)*.5+np.sin(2*np.pi*180*t)*np.exp(-t*60)*.25
    if name == 'choice':
        t = np.arange(int(.32*SR))/SR
        page = bp(RNG.normal(0, 1, len(t)), 1500, 5000)*np.sin(np.pi*np.clip(t/.22, 0, 1))**2*.45
        return page+np.sin(2*np.pi*140*t)*np.exp(-t*30)*.15
    if name == 'cast':
        t = np.arange(int(.6*SR))/SR
        noise = RNG.normal(0, 1, len(t))
        sweep = np.zeros_like(t)
        for i in range(0, len(t), 800):
            seg = slice(i, i+800)
            c = 300+2200*(i/len(t))
            sweep[seg] = bp(noise[seg], c*.7, c*1.4)
        swell = np.sin(np.pi*np.clip(t/.55, 0, 1))**1.5
        return (lp(sweep, 4000)*.6+np.sin(2*np.pi*(110*t+60*t*t))*.25)*swell
    if name in ('impact', 'enemy-hit', 'player-hit'):
        t = np.arange(int(.5*SR))/SR
        low = {'impact': 85, 'enemy-hit': 100, 'player-hit': 70}[name]
        thud = np.sin(2*np.pi*(low*t-low*.6*t*t))*np.exp(-t*14)
        crunch = lp(RNG.normal(0, 1, len(t)), 2400 if name != 'player-hit' else 1400)*np.exp(-t*28)*.55
        return thud+crunch
    if name in ('blade-hit', 'foe-blade'):
        # Steel: a fast slice of air, then an inharmonic ring. No low thump.
        t = np.arange(int(.45*SR))/SR
        slice_ = bp(RNG.normal(0, 1, len(t)), 2200, 7000)*np.exp(-t*45)*.6
        partials = ((1240, 1, 16), (2930, .6, 22), (4410, .35, 30), (6020, .2, 38)) if name == 'blade-hit' else ((980, 1, 14), (2310, .6, 20), (3720, .3, 28))
        ring = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, a, d in partials)*np.minimum(t/.004, 1)
        return slice_+ring*.32
    if name == 'foe-mage':
        t = np.arange(int(.55*SR))/SR
        chirp = np.sin(2*np.pi*(300*t+1400*t*t))*np.sin(np.pi*np.clip(t/.5, 0, 1))*.3
        sparks = bp(RNG.normal(0, 1, len(t)), 3000, 8000)*(RNG.random(len(t)) > .985)*2.5*np.exp(-t*4)
        return chirp+lp(sparks, 9000)*.5
    if name == 'foe-guard':
        t = np.arange(int(.55*SR))/SR
        grind = bp(RNG.normal(0, 1, len(t)), 250, 1100)*np.exp(-t*9)*.7
        return grind+np.sin(2*np.pi*(150*t-60*t*t))*np.exp(-t*20)*.35
    if name == 'foe-necro':
        t = np.zeros(int(1.0*SR))
        place(t, voice(49, .7, 'choir', .35), 0, loop=False)
        place(t, voice(50, .7, 'choir', .25), .02, loop=False)
        tt = np.arange(len(t))/SR
        return t+bp(RNG.normal(0, 1, len(t)), 900, 3200)*np.sin(np.pi*np.clip(tt/.8, 0, 1))**2*.18
    if name == 'foe-alch':
        t = np.arange(int(.6*SR))/SR
        clink = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, a, d in ((2630, 1, 30), (4120, .6, 40)))*.3
        fizz = bp(RNG.normal(0, 1, len(t)), 3500, 9000)*(.5+.5*np.sin(2*np.pi*31*t))*np.exp(-t*5)*.3
        pop = np.sin(2*np.pi*(220*t-90*t*t))*np.exp(-t*35)*.4
        return clink+np.roll(fizz, int(.04*SR))+np.roll(pop, int(.08*SR))
    if name in ('reward', 'upgrade', 'heal'):
        t = np.zeros(int(2.2*SR))
        notes = {'reward': [62, 69, 74], 'upgrade': [57, 62, 66, 69], 'heal': [64, 69, 73]}[name]
        for i, n in enumerate(notes):
            place(t, voice(n, .6, 'harp', .4), i*.09, loop=False)
        place(t, voice(notes[-1]+12, .3, 'bell', .12), len(notes)*.09, loop=False)
        if name == 'heal':
            place(t, voice(notes[0]-12, 1.0, 'strings', .25), 0, loop=False)
        return t
    if name == 'guard':
        t = np.arange(int(.6*SR))/SR
        ring = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f, a, d in ((410, 1, 9), (1130, .5, 14), (1870, .3, 20), (2950, .15, 26)))
        return lp(ring, 4500)*.5+lp(RNG.normal(0, 1, len(t)), 3000)*np.exp(-t*50)*.3
    if name == 'focus':
        t = np.arange(int(.8*SR))/SR
        air = bp(RNG.normal(0, 1, len(t)), 600, 2400)*np.sin(np.pi*t/.8)**2*.35
        return air+np.sin(2*np.pi*220*t)*np.sin(np.pi*t/.8)*.12
    if name == 'boss-intro':
        t = np.zeros(int(2.6*SR))
        place(t, drum('taiko', 1), 0, loop=False)
        place(t, drum('taiko', .7), .42, loop=False)
        place(t, voice(38, 1.6, 'choir', .5)+0, .1, loop=False)
        place(t, voice(45, 1.6, 'cello', .35), .1, loop=False)
        return t
    if name == 'death-sfx':
        t = np.zeros(int(3.2*SR))
        place(t, voice(33, 2, 'bell', .9), 0, loop=False)
        place(t, voice(38, 2, 'choir', .35), .05, loop=False)
        return t
    if name == 'rewind':
        t = np.arange(int(1.8*SR))/SR
        noise = RNG.normal(0, 1, len(t))
        swell = (t/1.8)**2
        ticks = np.zeros_like(t)
        for k in range(8):
            place(ticks, bp(RNG.normal(0, 1, 600), 2000, 5000)*np.exp(-np.arange(600)/SR*120)*.4, 1.8-k*.18-.1, loop=False)
        return lp(noise, 1800)*swell*.35+ticks
    raise ValueError(name)


for name in ['blade-hit', 'foe-blade', 'foe-mage', 'foe-guard', 'foe-necro', 'foe-alch', 'tap', 'choice', 'cast', 'impact', 'enemy-hit', 'player-hit', 'reward', 'upgrade', 'boss-intro', 'death-sfx', 'rewind', 'heal', 'guard', 'focus']:
    dry = sfx(name)
    wet = .35 if name in ('reward', 'upgrade', 'heal', 'death-sfx', 'boss-intro', 'rewind', 'focus') else .15
    sig = reverb(dry, wet, ir=IR_SHORT if wet < .3 else IR)
    end = np.nonzero(np.abs(sig) > np.max(np.abs(sig))*.002)[0]
    sig = sig[:end[-1]+1] if len(end) else sig
    seconds = write(name, sig, level={'tap': .5, 'choice': .45}.get(name, .7))
    metadata.append({'file': name+'.wav', 'seconds': seconds, 'loop': False, 'source': 'Original procedural sound design (filtered noise, additive voices); scripts/make_audio.py'})
(OUT/'score.json').write_text(json.dumps(metadata, ensure_ascii=False, indent=2))
subprocess.run(['python3', str(ROOT/'scripts/make_blade_audio.py')], check=True)
print('Finished', len(metadata)+1, 'original audio assets.', flush=True)
