#!/usr/bin/env bash
# Pipeline completo do vídeo CELUB. Uso: ./scripts/build.sh [fast]
set -euo pipefail
cd "$(dirname "$0")/.."
PY=${PY:-/home/user/venv/bin/python}
export HF_HUB_DISABLE_XET=1
if [ "${1:-}" != "fast" ]; then
  $PY -I scripts/tts.py                 # narração por cena + validação Whisper
  node scripts/capture.js               # gravação real do site
fi
node scripts/build_timeline.js          # sincronia, legendas, efeitos
node scripts/make_docs.js               # roteiro e storyboard atualizados
$PY -I scripts/audio_mix.py             # música + efeitos + voz (ducking)
node scripts/render.js --workers 3      # quadros determinísticos → H.264
$PY -I scripts/export.py                # loudness -14 LUFS + MP4 final
echo "pronto: final/CELUB_Tutorial_Site_9x16.mp4"
