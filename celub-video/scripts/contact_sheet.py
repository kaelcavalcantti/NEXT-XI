"""Monta uma folha de contato com várias imagens lado a lado (para revisão visual).
Uso: python contact_sheet.py saida.png largura_miniatura img1 img2 ..."""
import sys
from PIL import Image, ImageDraw

out, tw, *files = sys.argv[1:]
tw = int(tw)
ims = []
for f in files:
    im = Image.open(f).convert('RGB')
    im = im.resize((tw, int(im.height * tw / im.width)))
    ims.append((f.split('/')[-1], im))
H = max(i.height for _, i in ims) + 24
sheet = Image.new('RGB', (len(ims) * (tw + 8), H), 'white')
d = ImageDraw.Draw(sheet)
for k, (name, im) in enumerate(ims):
    sheet.paste(im, (k * (tw + 8), 24))
    d.text((k * (tw + 8) + 4, 4), name[:40], fill='black')
sheet.save(out)
print(sheet.size)
