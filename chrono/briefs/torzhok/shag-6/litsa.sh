#!/bin/bash
# Extra comparison beside uncut 08-yamshchik and 08-smotritel plates.
# Express both crops in the 1920 x 1080 frame of the earlier take.
set -eu
D=briefs/torzhok/shag-6
style="font='DejaVu Sans':fontsize=24:fontcolor=0xf7e7c8:x=20:y=12"
ffmpeg -y -v error -filter_complex_threads 1 \
  -i "$RAW5/01020.jpg" -i "$RAW6/01020.jpg" -i "$RAW5/02340.jpg" -i "$RAW6/02340.jpg" \
  -filter_complex "
  [0:v]scale=1920:1080:flags=lanczos,crop=500:510:474:88,pad=500:564:0:54:0x1e1b18,drawtext=$style:text='Шаг 5      ·      00.34'[a];
  [1:v]scale=1920:1080:flags=lanczos,crop=500:510:474:88,pad=500:564:0:54:0x1e1b18,drawtext=$style:text='Шаг 6      ·      00.34'[b];
  [2:v]scale=1920:1080:flags=lanczos,crop=500:510:474:336,pad=500:564:0:54:0x1e1b18,drawtext=$style:text='Шаг 5      ·      01.18'[c];
  [3:v]scale=1920:1080:flags=lanczos,crop=500:510:474:336,pad=500:564:0:54:0x1e1b18,drawtext=$style:text='Шаг 6      ·      01.18'[d];
  [a][b]hstack[top];[c][d]hstack[bottom];[top][bottom]vstack" \
  -frames:v 1 -q:v 1 "$D/pary/08-litsa.jpg"
