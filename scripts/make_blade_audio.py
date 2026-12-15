#!/usr/bin/env python3
"""Original short sword swish. No recorded samples or third-party audio."""
from pathlib import Path
import json
import wave
import numpy as np

root=Path(__file__).resolve().parents[1]
rate=32000
t=np.arange(round(.32*rate))/rate
rng=np.random.default_rng(230613)
noise=rng.normal(0,1,len(t))
# High-passed breath plus a quiet, decaying steel partial; restrained rather than explosive.
air=noise-np.convolve(noise,np.ones(19)/19,mode='same')
envelope=np.sin(np.pi*np.clip(t/.3,0,1))**2*np.exp(-t*9)
# The draw: a clear 'shing' of steel over the swish, so a sword never sounds like a drum.
signal=air*envelope*.26+sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,a,d in ((1660,1,14),(3170,.55,20),(4890,.3,26)))*np.minimum(t/.006,1)*.11
pcm=np.int16(np.clip(signal,-.9,.9)*32767)
out=root/'assets/audio/blade-cast.wav'
with wave.open(str(out),'wb') as writer:
    writer.setnchannels(1);writer.setsampwidth(2);writer.setframerate(rate);writer.writeframes(pcm.tobytes())
score=root/'assets/audio/score.json'
rows=[row for row in json.loads(score.read_text()) if row['file']!='blade-cast.wav']
rows.append({'file':'blade-cast.wav','seconds':.32,'loop':False,'source':'Original seeded noise and additive synthesis; scripts/make_blade_audio.py; no samples'})
score.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(out)
