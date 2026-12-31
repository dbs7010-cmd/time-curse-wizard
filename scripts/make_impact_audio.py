#!/usr/bin/env python3
"""Two short combat cues (2026-12-31, 민건님 19:37): a dodge and a critical blow had no sound of their own.
Filtered noise and a low thump, the same foley rule as make_family_audio.py (no sweeps that beep). Original, numpy only.
Run: python3 scripts/make_impact_audio.py  -> assets/audio/sfx-dodge.wav, sfx-crit.wav
"""
import wave
from pathlib import Path
import numpy as np

OUT = Path(__file__).resolve().parents[1]/'assets'/'audio'
SR = 32000
RNG = np.random.default_rng(311219)


def band(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1/SR); s = np.fft.rfft(x)
    return np.fft.irfft(s/(1+(lo/np.maximum(f, 1))**4)/(1+(f/hi)**4), len(x))


def dodge():
    """Cloth and air passing the ear: soft in, soft out."""
    n = int(SR*.24); t = np.arange(n)/SR; x = RNG.normal(0, 1, n)
    rise, fall = np.sin(np.pi*np.clip(t/.2, 0, 1))**2, np.sin(np.pi*np.clip((t-.05)/.17, 0, 1))**2
    return band(x, 350, 1500)*rise+.5*band(x, 1500, 4200)*fall


def crit():
    """A hard crack over a low body hit."""
    n = int(SR*.34); t = np.arange(n)/SR; x = RNG.normal(0, 1, n)
    body = np.sin(2*np.pi*np.cumsum(48+85*np.exp(-t/.03))/SR)*np.exp(-t/.085)
    crack = band(x, 1800, 7000); crack /= np.abs(crack).max(); mid = band(x, 300, 1200); mid /= np.abs(mid).max()
    return body+.8*crack*np.exp(-t/.018)+.55*mid*np.exp(-t/.05)


def write(name, x, level):
    x = np.tanh(x/np.abs(x).max()*1.1)/np.tanh(1.1)*level; fade = int(SR*.03); x[-fade:] *= np.linspace(1, 0, fade)
    pcm = np.int16(np.column_stack((x, x))*32767)
    with wave.open(str(OUT/(name+'.wav')), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


if __name__ == '__main__':
    write('sfx-dodge', dodge(), .5); write('sfx-crit', crit(), .7)
