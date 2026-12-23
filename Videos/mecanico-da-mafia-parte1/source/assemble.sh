set -e
cat part0.mjpeg part1.mjpeg part2.mjpeg > all.mjpeg
ffmpeg -y -v error -f mjpeg -framerate 30 -i all.mjpeg -i audio/mix_v1.wav \
 -vf "eq=contrast=1.22:saturation=1.3:gamma=0.9:brightness=-0.03,curves=all='0/0 0.25/0.18 0.75/0.8 1/1',noise=alls=4:allf=t,format=yuv420p" \
 -c:v libx264 -preset slow -crf 22 -profile:v high -movflags +faststart -c:a aac -b:a 192k -shortest out.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 out.mp4
