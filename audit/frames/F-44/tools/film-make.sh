#!/bin/bash
# frames + sound -> one film at the scene's own pace (31.25 frames a second: each frame is 32 ms of the scene)
S=/tmp/claude-0/s/224849495108/scratchpad; F=${2:-$S/f44/film}; OUT=$1
$S/ff/ffmpeg -y -loglevel error -framerate 31.25 -i $F/f%05d.jpg -i $F/sound.wav -c:v libx264 -preset slow -crf ${CRF:-21} -pix_fmt yuv420p -r 31.25 -c:a aac -b:a 160k -shortest -movflags +faststart $OUT
ls -la $OUT | awk '{print $5}'
