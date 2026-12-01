"""Revisão das capturas: para cada cena, monta uma folha com os quadros não-rolagem,
desenhando destaque (laranja), toque (círculo) e zoom (azul) registrados na timeline.
Uso: python review_captures.py s05 [s06 ...]  -> /tmp/claude-0/review_<id>.png"""
import json, sys, os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = os.environ.get('REVIEW_OUT', '/tmp/claude-0')
for sid in sys.argv[1:]:
    tl = json.load(open(f'{ROOT}/captures/{sid}/timeline.json'))
    shots = [s for s in tl['shots'] if not s.get('frame')]
    # mantém só o último quadro de digitação seguidos
    keep = [s for i, s in enumerate(shots) if not (s.get('dur') and s['dur'] < 0.3 and i + 1 < len(shots) and shots[i + 1].get('dur') and shots[i + 1]['dur'] < 0.3)]
    tw = 215; k = tw / tl['vw']
    ims = []
    for s in keep:
        im = Image.open(f"{ROOT}/captures/{s['img']}").convert('RGB').resize((tw, int(tl['vh'] * k)))
        d = ImageDraw.Draw(im)
        if s.get('hl'):
            h = s['hl']; d.rectangle([h['x'] * k, h['y'] * k, (h['x'] + h['w']) * k, (h['y'] + h['h']) * k], outline=(255, 140, 0), width=3)
        if s.get('tap'):
            t = s['tap']; d.ellipse([t['x'] * k - 9, t['y'] * k - 9, t['x'] * k + 9, t['y'] * k + 9], outline=(255, 0, 80), width=3)
        z = s.get('zoom')
        if z and z.get('s', 1) > 1:
            d.ellipse([z['cx'] * k - 5, z['cy'] * k - 5, z['cx'] * k + 5, z['cy'] * k + 5], fill=(0, 120, 255))
        txt = ' '.join(filter(None, [s['img'].split('/')[-1][:4], s.get('label'), ('cue:' + s['cue']) if s.get('cue') else None]))
        d.rectangle([0, im.height - 16, tw, im.height], fill=(0, 0, 0)); d.text((3, im.height - 14), txt[:40], fill='white')
        ims.append(im)
    cols = min(8, len(ims)); rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * (tw + 4), rows * (ims[0].height + 4)), 'white')
    for i, im in enumerate(ims):
        sheet.paste(im, ((i % cols) * (tw + 4), (i // cols) * (im.height + 4)))
    sheet.save(f'{OUT}/review_{sid}.png'); print(sid, len(ims), sheet.size)
