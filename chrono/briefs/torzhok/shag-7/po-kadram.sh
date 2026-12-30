#!/bin/bash
set -eu
D=briefs/torzhok/shag-7
mkdir -p "$G/listy"
# Four frames per second, alternating 8 and 7 actual frames apart.
for start in {0..80..4}; do
  ffmpeg -v error -y -ss "$start" -i "$D/ulica.mp4" -an \
    -vf "select=eq(mod(n\,15)\,0)+eq(mod(n\,15)\,8),scale=480:270:flags=lanczos,tile=4x4:padding=3:color=0x1e1b18" \
    -frames:v 1 -q:v 2 "$G/listy/$start.jpg"
done
ffmpeg -v error -y -i "$D/ulica.mp4" -an \
  -vf "select=not(mod(n\,70)),scale=336:189:flags=lanczos,tile=4x9:padding=3:color=0x1e1b18" \
  -frames:v 1 -q:v 2 "$D/put.jpg"
