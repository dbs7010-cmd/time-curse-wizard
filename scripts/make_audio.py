#!/usr/bin/env python3
"""Original score and sound design. No samples or third-party music."""
import json
import subprocess
import tempfile
from pathlib import Path
import numpy as np
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'audio'
OUT.mkdir(parents=True, exist_ok=True)
SR = 32000
RNG = np.random.default_rng(230613)


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def voice(note, duration, instrument, strength=1):
    t = np.arange(int((duration + 1.6) * SR)) / SR
    f = hz(note)
    if instrument == 'piano':
        signal = sum(np.sin(2*np.pi*f*(i+1)*t + i*0.07) * np.exp(-t*(1.8+i*.7)) / (i+1)**2 for i in range(5))
        envelope = np.minimum(t/.008, 1) * np.exp(-t/2.6)
    elif instrument == 'flute':
        phase = 2*np.pi*f*t + .014*np.sin(2*np.pi*4.7*t)
        signal = np.sin(phase) + .12*np.sin(phase*2) + .035*np.sin(phase*3)
        envelope = np.minimum(t/.16,1) * np.clip((duration+.26-t)/.36,0,1)
    elif instrument == 'pluck':
        signal = np.sin(2*np.pi*f*t) + .28*np.sin(2*np.pi*f*2*t) + .13*np.sin(2*np.pi*f*3*t)
        envelope = np.minimum(t/.006,1) * np.exp(-t*4.4)
    elif instrument == 'bell':
        signal = np.sin(2*np.pi*f*t) + .18*np.sin(2*np.pi*f*2.003*t) + .07*np.sin(2*np.pi*f*3.99*t)
        envelope = np.minimum(t/.01,1) * np.exp(-t*2.3)
    else:
        signal = (np.sin(2*np.pi*f*.9985*t)+np.sin(2*np.pi*f*1.0015*t))*.5 + .11*np.sin(2*np.pi*f*2*t)
        envelope = np.minimum(t/.6,1) * np.clip((duration+.8-t)/.9,0,1)
    return signal * envelope * strength


def place(track, signal, start):
    start = int(start*SR) % len(track)
    for offset in range(0,len(signal),len(track)):
        block = signal[offset:offset+len(track)]
        first = min(len(block),len(track)-start)
        track[start:start+first] += block[:first]
        if first < len(block):
            track[:len(block)-first] += block[first:]


def write(name, data, mp3=False, loop=False):
    if loop:
        reverb = data + np.roll(data,int(.173*SR))*.12 + np.roll(data,int(.331*SR))*.08 + np.roll(data,int(.619*SR))*.05
    else:
        reverb = data.copy()
        for delay, gain in [(.13,.12),(.29,.07)]:
            n = int(delay*SR)
            reverb[n:] += data[:-n]*gain
    peak = np.max(np.abs(reverb)) or 1
    reverb = np.tanh(reverb/peak*1.05)*.86
    stereo = np.column_stack((reverb,np.roll(reverb,int(.006*SR))*.985))
    if not loop:
        fade = min(int(SR*.04),len(stereo))
        stereo[-fade:] *= np.linspace(1,0,fade)[:,None]
    pcm = np.int16(np.clip(stereo,-1,1)*32767)
    if mp3:
        with tempfile.TemporaryDirectory(prefix='tcw-score-') as folder:
            wave = Path(folder)/'score.wav'
            wavfile.write(wave,SR,pcm)
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(wave),'-codec:a','libmp3lame','-b:a','112k',str(OUT/(name+'.mp3'))],check=True)
    else:
        wavfile.write(OUT/(name+'.wav'),SR,pcm)
    return round(len(data)/SR,3)


major = [0,2,4,5,7,9,11,12]
dorian = [0,2,3,5,7,9,10,12]
minor = [0,2,3,5,7,8,10,12]
tracks = {
 'title': (72,62,dorian,'flute',.78),
 'spring': (86,60,major,'flute',.8),
 'summer': (102,62,major,'pluck',.87),
 'autumn': (70,57,minor,'pad',.68),
 'winter': (66,62,dorian,'bell',.62),
 'battle': (112,62,dorian,'pluck',1.0),
 'boss': (126,57,minor,'piano',1.1),
 'chapter': (76,60,major,'flute',.75),
}
metadata = []
melody = [0,2,4,6,5,4,2,1,0,3,5,4,2,1,2,0,4,5,6,4,3,2,1,2,5,4,2,1,0,2,1,0]
for name,(tempo,root,scale,lead,energy) in tracks.items():
    beat = 60/tempo
    duration = 32*beat
    track = np.zeros(round(duration*SR))
    progression = [0,5,3,4,0,5,3,4]
    for bar,chord in enumerate(progression):
        chord_notes = [root-12+scale[(chord+i)%7]+(12 if chord+i>=7 else 0) for i in [0,2,4]]
        for note in chord_notes:
            place(track,voice(note,beat*3.7,'pad',.045),bar*4*beat)
        place(track,voice(chord_notes[0]-12,beat*2.6,'piano',.16),bar*4*beat)
        for eighth in range(8):
            note = chord_notes[eighth%3]+(12 if eighth in [3,7] else 0)
            place(track,voice(note,beat*.4,'pluck' if name=='summer' else 'piano',.065*energy), (bar*4+eighth*.5)*beat)
        for pulse in range(4):
            note = root + scale[melody[bar*4+pulse]]
            if name=='winter': note += 12
            place(track,voice(note,beat*.8,lead,.12*energy), (bar*4+pulse+.06)*beat)
        if name in ['battle','boss']:
            for pulse in [0,2]:
                t=np.arange(int(.2*SR))/SR
                drum=np.sin(2*np.pi*(76*t-95*t*t))*np.exp(-t*25)*.12
                place(track,drum,(bar*4+pulse)*beat)
            for pulse in [1,3]:
                t=np.arange(int(.09*SR))/SR
                tap=RNG.normal(0,1,len(t))*np.exp(-t*65)*.026
                place(track,tap,(bar*4+pulse)*beat)
    seconds = write(name,track,mp3=True,loop=True)
    metadata.append({'file':name+'.mp3','seconds':seconds,'bpm':tempo,'loop':True,'source':'Original composition and additive synthesis; scripts/make_audio.py'})
    print('Rendered music:',name,seconds,'s',flush=True)

t=np.arange(int(5.6*SR))/SR
death=np.zeros(len(t))
for note,start in [(69,0),(65,.65),(62,1.3),(57,2.2)]:
    sample=voice(note,1.8,'bell',.3)
    offset=int(start*SR); n=min(len(sample),len(death)-offset)
    death[offset:offset+n]+=sample[:n]
seconds=write('death',death,mp3=True)
metadata.append({'file':'death.mp3','seconds':seconds,'loop':False,'source':'Original four-note descending coda and additive synthesis'})

for name,duration in [('tap',.13),('choice',.28),('cast',.5),('impact',.35),('enemy-hit',.24),('player-hit',.35),('reward',.9),('upgrade',1.1),('boss-intro',1.5),('death-sfx',1.5),('rewind',1.8),('heal',.9),('guard',.32),('focus',.65)]:
    t=np.arange(int(duration*SR))/SR
    noise=RNG.normal(0,1,len(t))
    if name in ['tap','choice']:
        signal=np.sin(2*np.pi*(640 if name=='tap' else 850)*t)*np.exp(-t*45) + np.sin(2*np.pi*1280*t)*np.exp(-t*55)*.2
    elif name=='cast':
        phase=2*np.pi*(180*t+1000*t*t)
        signal=(np.sin(phase)*.25+noise*.1)*np.sin(np.pi*t/duration)**1.3
    elif name in ['impact','enemy-hit','player-hit']:
        signal=(np.sin(2*np.pi*(130*t-90*t*t))*.6+noise*.22)*np.exp(-t*15)
    elif name in ['reward','upgrade','heal']:
        signal=np.zeros(len(t))
        notes=[72,76,79,84] if name!='heal' else [69,74,78]
        for i,note in enumerate(notes):
            start=i*.11; local=np.maximum(0,t-start)
            signal+=np.where(t>=start,np.sin(2*np.pi*hz(note)*local)*np.exp(-local*6)*.3,0)
    elif name=='boss-intro':
        signal=(np.sin(2*np.pi*73.4*t)+.35*np.sin(2*np.pi*110*t))*np.sin(np.pi*t/duration)*.4 + noise*np.exp(-t*4)*.08
    elif name=='rewind':
        phase=2*np.pi*(900*t-180*t*t)
        signal=(np.sin(phase)*.4+noise*.12)*np.sin(np.pi*t/duration)**1.3
    elif name=='guard':
        signal=(np.sin(2*np.pi*290*t)+.35*np.sin(2*np.pi*580*t))*np.exp(-t*20)
    elif name=='focus':
        signal=np.sin(2*np.pi*(300*t+220*t*t))*np.sin(np.pi*t/duration)*.3
    else:
        signal=(np.sin(2*np.pi*(160*t-30*t*t))*.45+noise*.08)*np.exp(-t*3)
    seconds=write(name,signal)
    metadata.append({'file':name+'.wav','seconds':seconds,'loop':False,'source':'Original procedural sound design; scripts/make_audio.py'})
(OUT/'score.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2))
subprocess.run(['python3',str(ROOT/'scripts/make_blade_audio.py')],check=True)
print('Finished',len(metadata)+1,'original audio assets.',flush=True)
