"""Exportação final: junta vídeo renderizado + mix de áudio, normaliza o loudness
(EBU R128 em duas passadas, alvo -14 LUFS / -1.5 dBTP, padrão de redes sociais)
e gera o MP4 H.264 vertical 1080x1920 30 fps com faststart.
Saídas: final/CELUB_Tutorial_Site_9x16.mp4, final/CELUB_Tutorial_Site_9x16.srt
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.join(os.path.dirname(__file__), '..')
VIDEO = f'{ROOT}/render/video_noaudio.mp4'
AUDIO = f'{ROOT}/audio/mix.wav'
NAME = sys.argv[2] if len(sys.argv) > 2 else 'CELUB_Tutorial_Site_9x16'
OUT = f'{ROOT}/final/{NAME}.mp4'
CRF = sys.argv[1] if len(sys.argv) > 1 else '20'

# 1ª passada: medição
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', AUDIO, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
m = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S).group(0))
print('medido:', {k: m[k] for k in ('input_i', 'input_tp', 'input_lra')})
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
os.makedirs(f'{ROOT}/final', exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-hide_banner', '-v', 'error', '-i', VIDEO, '-i', AUDIO, '-map', '0:v', '-map', '1:a',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p',
                '-r', '30', '-g', '60', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart',
                '-metadata', 'title=CELUB Lubrificantes — Guia do site para clientes', '-metadata', 'language=por', OUT], check=True)
shutil.copy(f'{ROOT}/subtitles/celub-tutorial.srt', f'{ROOT}/final/{NAME}.srt')
# narração isolada, com o mesmo ganho de loudness aplicado ao mix
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{ROOT}/audio/voice.wav', '-af', af, '-c:a', 'libmp3lame', '-b:a', '192k', f'{ROOT}/final/{NAME}_narracao.mp3'], check=True)
print('ok:', OUT, f'{os.path.getsize(OUT) / 1e6:.1f} MB')
