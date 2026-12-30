#!/bin/bash
# 16 real frames in four seconds. The interval alternates 8 and 7 frames.
# Use the same unscaled video clock for both halves of a second.
set -eu
D=briefs/torzhok/shag-6
for start in 108 112 116; do
  ffmpeg -v error -y -ss "$start" -i "$D/prohod.mp4" -an \
    -vf "select=eq(mod(n\,15)\,0)+eq(mod(n\,15)\,8),scale=512:288:flags=lanczos,tile=4x4:padding=3:color=0x1e1b18" \
    -frames:v 1 -q:v 1 "$D/$start.jpg"
done
ffmpeg -v error -y -i "$D/prohod.mp4" -an \
  -vf "select=not(mod(n\,111)),scale=384:216:flags=lanczos,tile=5x8:padding=3:color=0x1e1b18" \
  -frames:v 1 -q:v 1 "$D/put.jpg"
