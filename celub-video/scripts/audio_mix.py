"""Trilha de áudio do vídeo, 100% gerada por código (reprodutível, semente fixa):
  - música ambiente original (pad + arpejo + baixo + batida leve), 100 BPM, Ré maior
  - efeitos sonoros sintetizados: toque, rótulo, transição (whoosh), impacto e brilho da logo
  - narração posicionada pela timeline, com ducking da música sob a voz
Saída: audio/music.wav, audio/sfx.wav, audio/voice.wav, audio/mix.wav
"""
import json, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = os.path.join(os.path.dirname(__file__), '..')
SR = 44100
TL = json.load(open(f'{ROOT}/project/timeline.json'))
DUR = TL['duration']
N = int(DUR * SR) + SR
rng = np.random.default_rng(20261201)

def lp(x, f, order=2): return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2): return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def env_adsr(n, a, r):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na) if na else 1
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def put(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    sig = sig[: len(buf) - i]
    buf[i:i + len(sig)] += sig * gain

# ---------------------------------------------------------------- música
BPM = 100; BEAT = 60 / BPM; BAR = 4 * BEAT
# Ré maior: D  Bm  G  A  (I vi IV V), 2 compassos cada
PROG = [(50, [62, 66, 69, 74]), (47, [62, 66, 71, 74]), (43, [62, 67, 71, 74]), (45, [61, 64, 69, 73])]
phone = [s for s in TL['scenes'] if s['kind'] == 'phone']
outro = [s for s in TL['scenes'] if s['kind'] == 'outro'][0]
T_DRUMS_IN = phone[0]['start']
T_DRUMS_OUT = outro['start'] + 3.0
music = np.zeros((N, 2))
t_axis = np.arange(N) / SR

def pad_note(freq, dur, det):
    n = int(dur * SR); t = np.arange(n) / SR
    sig = np.zeros(n)
    for k in range(1, 7):
        sig += np.sin(2 * np.pi * freq * k * (1 + det) * t + k) / k ** 1.6
    return sig * env_adsr(n, 0.9, 1.2)

chord_len = 2 * BAR
nchords = int(np.ceil(DUR / chord_len)) + 1
padL = np.zeros(N); padR = np.zeros(N)
for c in range(nchords):
    root, notes = PROG[c % 4]
    t0 = c * chord_len
    for m in notes:
        put(padL, pad_note(midi(m), chord_len + 1.2, -0.0025), t0, 0.05)
        put(padR, pad_note(midi(m), chord_len + 1.2, +0.0025), t0, 0.05)
    # baixo: tônica nos tempos 1 e 3
    for b in range(8):
        if b % 2 == 0 and t0 + b * BEAT > 0.5:
            n = int(BEAT * 1.8 * SR); tt = np.arange(n) / SR
            s = (np.sin(2 * np.pi * midi(root - 12 + 12) * tt) + 0.3 * np.sin(4 * np.pi * midi(root) * tt)) * np.exp(-tt * 2.6) * env_adsr(n, 0.01, 0.1)
            put(padL, s, t0 + b * BEAT, 0.16); put(padR, s, t0 + b * BEAT, 0.16)
    # arpejo em colcheias (oitava acima), com eco
    for b in range(16):
        tb = t0 + b * BEAT / 2
        m = notes[[0, 1, 2, 3, 2, 1, 3, 2][b % 8]] + 12
        n = int(0.5 * SR); tt = np.arange(n) / SR
        s = (np.sin(2 * np.pi * midi(m) * tt) + 0.25 * np.sin(4 * np.pi * midi(m) * tt)) * np.exp(-tt * 9) * env_adsr(n, 0.004, 0.05)
        pan = 0.5 + 0.35 * np.sin(b * 0.9)
        put(padL, s, tb, 0.045 * (1 - pan) * 2); put(padR, s, tb, 0.045 * pan * 2)
        put(padL, s, tb + 0.45, 0.012); put(padR, s, tb + 0.3, 0.012)
music[:, 0] = lp(padL, 5200); music[:, 1] = lp(padR, 5200)

# batida leve (só durante o tutorial)
drums = np.zeros(N)
nb = int(DUR / BEAT) + 1
kick_n = int(0.22 * SR); kt = np.arange(kick_n) / SR
kick = np.sin(2 * np.pi * (48 + 70 * np.exp(-kt * 28)) * kt) * np.exp(-kt * 14)
hat_n = int(0.05 * SR)
hat = hp(rng.standard_normal(hat_n), 7000) * np.exp(-np.arange(hat_n) / SR * 90)
for b in range(nb):
    tb = b * BEAT
    if T_DRUMS_IN <= tb < T_DRUMS_OUT:
        put(drums, kick, tb, 0.20)
        put(drums, hat, tb + BEAT / 2, 0.035)
fade_in = np.clip((t_axis - T_DRUMS_IN) / 1.5, 0, 1)
music[:, 0] += drums * fade_in; music[:, 1] += drums * fade_in

# subida da abertura + fade final
music *= np.clip(t_axis / 1.2, 0, 1)[:, None]
music *= np.clip((DUR - t_axis) / 3.0, 0, 1)[:, None]

# ---------------------------------------------------------------- efeitos
sfx = np.zeros(N)
def s_tap():
    n = int(0.06 * SR); t = np.arange(n) / SR
    return (bp(rng.standard_normal(n), 1500, 5000) * np.exp(-t * 160) * 0.6 + np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 70) * 0.5)
def s_pop():
    n = int(0.12 * SR); t = np.arange(n) / SR
    f = 620 + 520 * (t / t[-1]); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 32) * env_adsr(n, 0.004, 0.02)
def s_whoosh():
    n = int(0.6 * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n); seg = 1024
    for i in range(0, n, seg):
        c = 500 + 3500 * np.sin(np.pi * i / n)
        out[i:i + seg] = bp(noise[max(0, i - 2048):i + seg], c * 0.7, min(c * 1.4, 20000))[-len(out[i:i + seg]):]
    return out * np.sin(np.pi * t / t[-1]) ** 2
def s_impact():
    n = int(1.6 * SR); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (40 + 60 * np.exp(-t * 8)) * t) * np.exp(-t * 3.2)
    air = lp(rng.standard_normal(n), 2500) * np.exp(-t * 5) * 0.25
    return boom + air
def s_shine():
    n = int(1.0 * SR); t = np.arange(n) / SR
    tones = sum(np.sin(2 * np.pi * f * t) for f in (1760, 2217, 2637, 3520)) / 4
    return (tones * 0.6 + hp(rng.standard_normal(n), 6000) * 0.2) * np.sin(np.pi * t / t[-1]) ** 2 * np.exp(-t * 1.5)
def s_riser(d):
    n = int(d * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 2000) * (t / d) ** 2.5 * 0.5

LV = {'tap': 0.10, 'pop': 0.05, 'whoosh': 0.11}
cache = {'tap': s_tap(), 'pop': s_pop(), 'whoosh': s_whoosh()}
for e in TL['sfx']:
    t = e['t'] - (0.18 if e['type'] == 'whoosh' else 0)
    put(sfx, cache[e['type']], max(0, t), LV[e['type']])
intro = TL['scenes'][0]
put(sfx, s_riser(0.35), 0.0, 0.08)
put(sfx, s_impact(), intro['start'] + 0.3, 0.32)          # chama aparece
put(sfx, s_shine(), intro['start'] + 0.3 + 1.55, 0.06)    # brilho na logo
put(sfx, s_impact(), outro['start'] + 0.55, 0.22)         # logo no encerramento
put(sfx, s_shine(), outro['start'] + 0.55 + 1.55, 0.05)

# ---------------------------------------------------------------- narração
voice = np.zeros(N)
active = np.zeros(N)
for s in TL['scenes']:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{ROOT}/{s['voice']['file']}", '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)
    v = hp(v, 70)
    put(voice, v, s['voice']['start'], 1.0)
    i0 = int(s['voice']['start'] * SR); active[i0:i0 + len(v)] = 1

# ducking: música cai sob a voz (rampas suaves)
k = int(0.35 * SR)
smooth = np.convolve(active, np.ones(k) / k, mode='same')
duck = 0.72 - 0.44 * np.clip(smooth * 1.2, 0, 1)      # 0.72 sem voz -> ~0.28 com voz
music *= duck[:, None]

mix = music.copy()
mix[:, 0] += voice * 0.95 + sfx
mix[:, 1] += voice * 0.95 + sfx
peak = np.max(np.abs(mix))
print(f'pico antes da normalização: {20 * np.log10(peak):.1f} dBFS')

def wav(name, x):
    x = np.atleast_2d(x.T).T if x.ndim == 1 else x
    data = (np.clip(x / max(1.0, np.max(np.abs(x)) / 0.98), -1, 1) * 32767).astype('<i2')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', str(data.shape[1] if data.ndim > 1 else 1), '-i', '-', f'{ROOT}/audio/{name}'], input=data.tobytes(), check=True)

os.makedirs(f'{ROOT}/audio', exist_ok=True)
wav('music.wav', music[: int(DUR * SR)])
wav('sfx.wav', sfx[: int(DUR * SR)])
wav('voice.wav', voice[: int(DUR * SR)])
wav('mix.wav', mix[: int(DUR * SR)])
print('ok: audio/mix.wav', f'{DUR:.2f}s')
