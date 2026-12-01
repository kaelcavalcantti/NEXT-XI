# CELUB Lubrificantes — Guia do site para clientes (vídeo vertical)

Projeto audiovisual programável que transforma o site real **celublubrificantes.com.br** em um tutorial
vertical 9:16 (1080×1920, 30 fps, H.264) para os clientes da CELUB.

**Entrega principal:** `final/CELUB_Tutorial_Site_9x16.mp4` + `final/CELUB_Tutorial_Site_9x16.srt`

## Como funciona (pipeline)

```
storyboard.js ──► tts.py ──────────► narration/*.mp3 + tempos por palavra (validado com Whisper)
      │
      └────────► capture.js ───────► captures/<cena>/*.jpg  (site REAL, Playwright, quadro a quadro)
                                                  │
params.js ──► build_timeline.js ◄─────────────────┘  sincroniza fala ↔ tela (cues), legendas, efeitos
                     │
                     ├──► project/timeline.json, subtitles/celub-tutorial.srt
                     ├──► audio_mix.py ──► música original + efeitos + voz com ducking → audio/mix.wav
                     └──► render.js + motion/ ──► cada quadro = renderFrame(f), determinístico → H.264
                                                      │
                                     export.py ◄──────┘  loudness -14 LUFS (2 passadas) → final/*.mp4
```

| Pasta | Conteúdo |
|---|---|
| `project/storyboard.js` | **Fonte única**: narração, passos de gravação, destaques, zoom, rótulos, sincronia |
| `project/params.js` | Cores CELUB, tempos, zoom, transições, legendas, títulos |
| `motion/` | Compositor (canvas) — `lib/anim.js` (easing/keyframes/semente), `background.js`, `brand.js` (logo), `phone.js` (câmera), `overlays.js` (destaque/toque/rótulo), `text.js` (títulos/legendas) |
| `scripts/` | `capture.js`, `tts.py`, `build_timeline.js`, `audio_mix.py`, `render.js`, `export.py`, `validate_subs.py`, `audio_check.py`, `make_docs.js`, `extract_logo.py`, sondas de exploração (`explore*.js`, `_probe*.js`) |
| `assets/logo/` | Logo oficial recebida + versão HD extraída (fundo removido, sem redesenho) e suas partes |
| `narration/` | Áudio por cena, tempos por palavra, `report.json` (transcrição/níveis) |
| `audio/` | Música, efeitos, voz e mix (WAVs regeneráveis; não versionados) |
| `docs/` | Inventário, roteiro, storyboard, relatório de QA e limitações |
| `captures/`, `render/` | Gerados (não versionados — recriar com os scripts) |

## Reconstruir

Requisitos: Node 22 + Playwright/Chromium, FFmpeg, Python 3 com `edge-tts faster-whisper numpy scipy pillow`.
Rede: `celublubrificantes.com.br`, `speech.platform.bing.com` (voz) e Hugging Face (Whisper, opcional).

```bash
./scripts/build.sh            # tudo: voz → gravação → timeline → áudio → render → export
./scripts/build.sh fast       # sem regravar voz nem site (só timeline → áudio → render → export)
node scripts/render.js --stills 300,1200   # prévia de quadros específicos em render/stills/
node scripts/render.js --range 1500:2100   # prévia de um trecho em render/preview_noaudio.mp4
```

## Ajustes por comando (onde mexer)

| Pedido | Ajuste |
|---|---|
| “Deixe as transições mais suaves” | `params.js` → `push` (navegação), `crossfade`, `camera.transition` |
| “Aumente a duração desta cena” | `params.js` → `sync.tail`, ou acrescente texto em `say` da cena |
| “Diminua o zoom” | `storyboard.js` → `zoom: { scale }` do passo (o capture limita a escala para não cortar texto) |
| “Mude a cor deste elemento para a cor principal da CELUB” | `params.js` → `brand` (usado em todo o compositor) |
| “Deixe o título mais cinematográfico” | `motion/lib/text.js` → `title()` (tempos, easing, tamanho em `params.title`) |
| “Reduza a velocidade dessa animação” | durações/easing em `motion/lib/*.js` (ex.: `Brand.reveal`, `Overlays.highlight`) |
| “Mude o posicionamento da legenda” | `params.js` → `captions.y`, `fontSize`, `maxChars` |
| “Deixe a abertura mais impactante” | `motion/compositor.js` → `drawIntro()`; `params.intro`; `audio_mix.py` (impacto) |
| “Ajuste o ritmo / velocidade da fala” | `scripts/tts.py` → `RATE`; `params.timing` (micro-ações) |
| “Faça a narração acompanhar melhor a demonstração” | `cue` dos passos em `storyboard.js` (o passo começa quando o trecho é falado) |
| “Reduza a quantidade de elementos” | remova `label`/`hl`/`zoom` dos passos |
| “Reorganize essa cena” | reordene `steps` da cena e rode `node scripts/capture.js <cena>` |

Depois de qualquer ajuste visual: `./scripts/build.sh fast`. Só o que mudou precisa ser regravado:
`node scripts/capture.js s07` (uma cena) · `python scripts/tts.py s07` (uma fala).

## Determinismo

Cada quadro é calculado só a partir de `t = f / 30`: posições, zoom, opacidade e cores vêm de
keyframes/easing; o fundo usa gerador pseudoaleatório com semente fixa; nenhuma animação depende de
relógio do sistema. Renderizar o quadro N duas vezes produz a mesma imagem. As gravações do site são
a matéria-prima (o site pode mudar com o tempo; para reproduzir exatamente, preserve `captures/`).
