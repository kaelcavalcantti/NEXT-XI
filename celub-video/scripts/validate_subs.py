"""Valida as legendas contra o áudio REAL do vídeo:
transcreve audio/voice.wav com Whisper (marcação por palavra) e, para cada legenda do SRT,
mede quanto do texto aparece na transcrição dentro da janela de tempo da legenda.
Também verifica: caracteres corrompidos, duplicações, sobreposição e duração mínima.
Saída: subtitles/validation.json + resumo no terminal."""
import json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(__file__))
from audio_check import load  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), '..')
MODEL = sys.argv[1] if len(sys.argv) > 1 else 'small'

def norm(t):
    t = unicodedata.normalize('NFKD', t.lower()); t = ''.join(c for c in t if not unicodedata.combining(c))
    return re.findall(r'[a-z0-9]+', t)

def ts(s):
    h, m, r = s.split(':'); sec, ms = r.split(',')
    return int(h) * 3600 + int(m) * 60 + int(sec) + int(ms) / 1000

srt = open(f'{ROOT}/subtitles/celub-tutorial.srt', encoding='utf-8').read().strip().split('\n\n')
caps = []
for blk in srt:
    ln = blk.split('\n'); a, b = ln[1].split(' --> ')
    caps.append(dict(i=int(ln[0]), t0=ts(a), t1=ts(b), text=' '.join(ln[2:])))

from faster_whisper import WhisperModel
model = WhisperModel(MODEL, device='cpu', compute_type='int8')
segs, _ = model.transcribe(load(f'{ROOT}/audio/voice.wav'), language='pt', beam_size=5, word_timestamps=True, vad_filter=False)
words = [w for s in segs for w in s.words]

issues, scores = [], []
for k, c in enumerate(caps):
    win = [w for w in words if (w.start + w.end) / 2 >= c.get('t0') - 0.35 and (w.start + w.end) / 2 <= c.get('t1') + 0.35]
    hyp = norm(' '.join(w.word for w in win))
    ref = norm(c['text'])
    hit = sum(1 for r in ref if r in hyp)
    score = hit / max(1, len(ref)); scores.append(score)
    c['match'] = round(score, 2); c['heard'] = ' '.join(w.word.strip() for w in win)
    if re.search(r'[�\u0000-\u0008]', c['text']): issues.append(f"#{c['i']} caractere inválido")
    if k and c['text'] == caps[k - 1]['text']: issues.append(f"#{c['i']} duplicada")
    if k and c['t0'] < caps[k - 1]['t1']: issues.append(f"#{c['i']} sobrepõe a anterior")
    if c['t1'] - c['t0'] < 0.5: issues.append(f"#{c['i']} muito curta ({c['t1'] - c['t0']:.2f}s)")
json.dump(dict(model=MODEL, mean_match=round(sum(scores) / len(scores), 3), issues=issues, captions=caps),
          open(f'{ROOT}/subtitles/validation.json', 'w'), ensure_ascii=False, indent=1)
print(f'{len(caps)} legendas · correspondência média texto×áudio na janela: {sum(scores) / len(scores):.1%}')
low = sorted(caps, key=lambda c: c['match'])[:8]
for c in low: print(f"  #{c['i']:>3} {c['match']:.2f} | legenda: {c['text']} | ouvido: {c['heard']}")
print('problemas:', issues or 'nenhum')
