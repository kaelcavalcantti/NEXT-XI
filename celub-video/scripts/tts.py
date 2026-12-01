"""Gera a narração cena a cena (voz masculina pt-BR, Microsoft Neural 'Antonio')
com marcação de tempo por palavra, e valida cada trecho com transcrição Whisper.
Saídas: narration/<id>.mp3, narration/<id>.words.json, narration/report.json
Uso: python tts.py [ids...]   (sem ids = todas as cenas)
"""
import asyncio, json, os, subprocess, sys
import edge_tts

sys.path.insert(0, os.path.dirname(__file__))
from audio_check import levels, load, transcribe, wer  # noqa: E402

# Voz atual: narradora (v2). A v1 (Antonio, +8%) está arquivada em narration/v1_antonio/
VOICE = os.environ.get('TTS_VOICE', 'pt-BR-ThalitaMultilingualNeural')
RATE = os.environ.get('TTS_RATE', '+4%')
PITCH = os.environ.get('TTS_PITCH', '+0Hz')
PROXY = os.environ.get('HTTPS_PROXY')
ROOT = os.path.join(os.path.dirname(__file__), '..')

def scenes():
    out = subprocess.run(['node', '-e', "const s=require('./project/storyboard.js');console.log(JSON.stringify({scenes:s.SCENES.map(x=>({id:x.id,say:x.say})),display:s.DISPLAY}))"],
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return json.loads(out)

async def synth(sid, text):
    mp3 = f'{ROOT}/narration/{sid}.mp3'
    words = []
    com = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary='WordBoundary', proxy=PROXY)
    with open(mp3, 'wb') as f:
        async for ch in com.stream():
            if ch['type'] == 'audio':
                f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                words.append(dict(w=ch['text'], t=ch['offset'] / 1e7, d=ch['duration'] / 1e7))
    json.dump(words, open(f'{ROOT}/narration/{sid}.words.json', 'w'), ensure_ascii=False, indent=1)
    return mp3, words

def main():
    data = scenes()
    only = set(sys.argv[1:])
    rp = f'{ROOT}/narration/report.json'
    report = json.load(open(rp)) if os.path.exists(rp) else {}
    for s in data['scenes']:
        if only and s['id'] not in only:
            continue
        for attempt in range(3):
            mp3, words = asyncio.run(synth(s['id'], s['say']))
            hyp = transcribe(mp3, 'small')
            lv = levels(load(mp3))
            w = wer(s['say'], hyp)
            ok = lv['clipped_samples'] == 0 and lv['longest_internal_silence_s'] < 1.3 and len(words) > 0
            print(s['id'], f"try{attempt}", f"dur={lv['dur']}s wer={w:.3f} words={len(words)} ok={ok}")
            print('   >', hyp)
            if ok:
                break
        report[s['id']] = dict(voice=VOICE, rate=RATE, pitch=PITCH, text=s['say'], transcript=hyp, wer=round(w, 3), **lv)
    json.dump(report, open(rp, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
