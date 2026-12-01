"""Métricas objetivas de expressividade de uma voz (substituto parcial da audição humana):
- f0_med_hz / f0_std_st: altura média e variação de entonação em semitons (monotonia = valor baixo)
- f0_range_st: amplitude de entonação (percentis 5–95)
- energy_cv: variação de intensidade entre sílabas (ênfase)
- pauses: nº de pausas > 180 ms; speech_rate: proporção de tempo com fala
Uso: python voice_metrics.py a.mp3 b.mp3 ..."""
import sys, subprocess, json
import numpy as np

SR = 16000
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def f0_track(x, fmin=65, fmax=320, win=0.04, hop=0.01):
    n, h = int(win * SR), int(hop * SR)
    out = []
    for i in range(0, len(x) - n, h):
        fr = x[i:i + n] * np.hanning(n)
        e = np.sqrt(np.mean(fr ** 2))
        if e < 0.01: out.append((0, e)); continue
        ac = np.correlate(fr, fr, 'full')[n - 1:]
        lo, hi = int(SR / fmax), int(SR / fmin)
        k = lo + np.argmax(ac[lo:hi])
        conf = ac[k] / (ac[0] + 1e-9)
        out.append((SR / k if conf > 0.45 else 0, e))
    return np.array(out)

def metrics(p):
    x = load(p); tr = f0_track(x)
    f0 = tr[:, 0][tr[:, 0] > 0]
    st = 12 * np.log2(f0 / np.median(f0))
    e = tr[:, 1]; voiced = e > 0.01
    sil = ~voiced; pauses, run = 0, 0
    for s in sil:
        run = run + 1 if s else 0
        if run == 18: pauses += 1
    ev = e[voiced]
    return dict(file=p.split('/')[-1], dur=round(len(x) / SR, 2), f0_med_hz=round(float(np.median(f0)), 1),
                f0_std_st=round(float(np.std(st)), 2), f0_range_st=round(float(np.percentile(st, 95) - np.percentile(st, 5)), 2),
                energy_cv=round(float(np.std(ev) / np.mean(ev)), 2), pauses=pauses, speech_ratio=round(float(voiced.mean()), 2))

if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(json.dumps(metrics(p), ensure_ascii=False))
