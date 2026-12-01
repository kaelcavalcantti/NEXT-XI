"""Extrai a logo oficial em alta resolução (RGBA) a partir da versão sobre fundo azul.
O fundo azul é estimado por um polinômio 2D ajustado aos pixels de fundo; o alfa vem da
distância de cada pixel em relação a esse fundo, e a cor é 'des-pré-multiplicada'.
Gera também os recortes: chama (símbolo), palavra CELUB e 'Lubrificantes'.
Nenhuma forma da logo é redesenhada: apenas o fundo é removido."""
import numpy as np
from PIL import Image

SRC = 'assets/logo/logo-on-blue.jpg'
im = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float64)
H, W, _ = im.shape
R = im[..., 0]
ys, xs = np.mgrid[0:H, 0:W] / np.array([H, W])[:, None, None]
bgmask = R < 70  # azul do fundo tem R baixo; branco e laranja têm R alto
def feats(y, x):
    return np.stack([np.ones_like(x), x, y, x * y, x * x, y * y, x * x * y, x * y * y, x ** 3, y ** 3], -1)
F = feats(ys, xs)
bg = np.zeros_like(im)
for c in range(3):
    coef, *_ = np.linalg.lstsq(F[bgmask], im[..., c][bgmask], rcond=None)
    bg[..., c] = F @ coef
# alfa pelo canal R (branco 255, laranja ~240)
alpha = np.clip((R - bg[..., 0]) / (238 - bg[..., 0]), 0, 1)
alpha[alpha < 0.04] = 0
a3 = np.maximum(alpha, 1e-3)[..., None]
fg = np.clip((im - (1 - alpha[..., None]) * bg) / a3, 0, 255)
rgba = np.dstack([fg, alpha * 255]).astype(np.uint8)
logo = Image.fromarray(rgba, 'RGBA')
bbox = logo.getbbox()
logo = logo.crop(bbox)
logo.save('assets/logo/celub-logo-hd.png')
print('logo', logo.size, 'bbox', bbox)

# recortes por coluna/linha vazia: chama à esquerda, textos à direita
A = np.asarray(logo)[..., 3]
cols = A.max(0) > 30
gap = None
run = 0
for x in range(int(A.shape[1] * 0.1), int(A.shape[1] * 0.4)):
    run = run + 1 if not cols[x] else 0
    if run > 4:
        gap = x; break
flame = logo.crop((0, 0, gap, logo.height)); flame = flame.crop(flame.getbbox())
text = logo.crop((gap, 0, logo.width, logo.height)); tb = text.getbbox(); text = text.crop(tb)
TA = np.asarray(text)[..., 3]
rows = TA.max(1) > 30
# linha vazia entre CELUB e Lubrificantes
mid = None; run = 0
for y in range(int(TA.shape[0] * 0.35), int(TA.shape[0] * 0.8)):
    run = run + 1 if not rows[y] else 0
    if run > 3:
        mid = y; break
word = text.crop((0, 0, text.width, mid)); word = word.crop(word.getbbox())
sub = text.crop((0, mid, text.width, text.height)); sub = sub.crop(sub.getbbox())
flame.save('assets/logo/part-flame.png'); word.save('assets/logo/part-celub.png'); sub.save('assets/logo/part-lubrificantes.png')
# posições relativas para remontagem exata no compositor
import json
layout = dict(size=logo.size, flame=[0, 0, *flame.size], gap=gap,
              celub=[gap + tb[0], tb[1], *word.size], lub=[gap + tb[0], tb[1] + mid + (sub.getbbox() and 0), *sub.size])
# posição vertical exata do 'Lubrificantes'
sb = text.crop((0, mid, text.width, text.height)).getbbox()
layout['lub'] = [gap + tb[0] + sb[0], tb[1] + mid + sb[1], *sub.size]
fb = logo.crop((0, 0, gap, logo.height)).getbbox(); layout['flame'] = [fb[0], fb[1], *flame.size]
wb = text.crop((0, 0, text.width, mid)).getbbox(); layout['celub'] = [gap + tb[0] + wb[0], tb[1] + wb[1], *word.size]
json.dump(layout, open('assets/logo/layout.json', 'w'))
print(layout)
# prova visual
prev = Image.new('RGBA', (logo.width + 80, logo.height * 2 + 120), (12, 30, 110, 255))
prev.alpha_composite(logo, (40, 40))
dark = Image.new('RGBA', (logo.width, logo.height), (2, 8, 40, 255)); dark.alpha_composite(logo)
prev.alpha_composite(dark, (40, logo.height + 80))
prev.convert('RGB').save('/tmp/claude-0/logo_hd_check.png')
