"""Verificação objetiva de áudio (sem audição humana):
- transcreve com faster-whisper e compara com o texto esperado (taxa de erro de palavras)
- mede pico, RMS, silêncios internos longos e cortes no início/fim
Uso: python audio_check.py arquivo.(mp3|wav) "texto esperado"  [modelo]
"""
import sys, re, subprocess, json, unicodedata
import numpy as np

def norm(t):
    t = unicodedata.normalize('NFKD', t.lower())
    t = ''.join(c for c in t if not unicodedata.combining(c))
    return re.findall(r"[a-z0-9]+", t)

def wer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = np.zeros((len(r) + 1, len(h) + 1), int)
    d[:, 0] = range(len(r) + 1); d[0, :] = range(len(h) + 1)
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            d[i, j] = min(d[i-1, j] + 1, d[i, j-1] + 1, d[i-1, j-1] + (r[i-1] != h[j-1]))
    return d[-1, -1] / max(1, len(r))

def load(path, sr=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)

def levels(x, sr=16000):
    peak = float(np.max(np.abs(x))) if len(x) else 0
    rms = float(np.sqrt(np.mean(x ** 2))) if len(x) else 0
    win = int(0.02 * sr); env = np.array([np.sqrt(np.mean(x[i:i+win] ** 2)) for i in range(0, len(x) - win, win)])
    silent = env < 0.006
    longest, cur = 0, 0
    first = int(np.argmax(~silent)) if (~silent).any() else 0
    last = len(silent) - int(np.argmax(~silent[::-1])) if (~silent).any() else 0
    for s in silent[first:last]:
        cur = cur + 1 if s else 0; longest = max(longest, cur)
    return dict(dur=round(len(x) / sr, 2), peak_db=round(20 * np.log10(peak + 1e-9), 1), rms_db=round(20 * np.log10(rms + 1e-9), 1),
                longest_internal_silence_s=round(longest * 0.02, 2), lead_s=round(first * 0.02, 2), tail_s=round((len(silent) - last) * 0.02, 2),
                clipped_samples=int(np.sum(np.abs(x) > 0.999)))

_model = None
def transcribe(path, model='small'):
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        _model = WhisperModel(model, device='cpu', compute_type='int8')
    segs, _ = _model.transcribe(load(path), language='pt', beam_size=5)
    return ' '.join(s.text.strip() for s in segs)

if __name__ == '__main__':
    path, ref = sys.argv[1], sys.argv[2]
    model = sys.argv[3] if len(sys.argv) > 3 else 'small'
    hyp = transcribe(path, model)
    out = dict(file=path.split('/')[-1], **levels(load(path)), wer=round(wer(ref, hyp), 3), transcript=hyp)
    print(json.dumps(out, ensure_ascii=False))
