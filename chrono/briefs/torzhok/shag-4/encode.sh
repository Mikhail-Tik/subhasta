#!/usr/bin/env bash
# Run from chrono/, DIR is the sequence made by prohod.mjs.
set -euo pipefail
: "${DIR:?Укажите каталог кадров}"
out=${1:-briefs/torzhok/shag-4/prohod.mp4}
track=src/field3d/torzhok/evening.mp3
# Match sound.ts. Only the reply about the prince ducks the yard.
quiet="volume='1-0.799*(st(0,clip((t-5.06)/0.53,0,1))*ld(0)*(3-2*ld(0))-st(1,clip((t-8.3)/0.78,0,1))*ld(1)*(3-2*ld(1)))':eval=frame"
if [[ ${HUSH:-0} == 1 ]]; then quiet=anull; fi
if [[ ${ANSWER:-0} == 1 ]]; then
  filter="[1:a]atrim=96:107,asetpts=PTS-STARTPTS,$quiet,afade=t=out:st=10.73:d=0.27[sound]"
  start=930
  length=11
else
  filter="[1:a]asplit=5[a][b][c][d][e];
[a]atrim=0:31,asetpts=PTS-STARTPTS,afade=t=out:st=30.98:d=0.02[road];
[b]atrim=96:107,asetpts=PTS-STARTPTS,$quiet,afade=t=out:st=10.98:d=0.02[yard];
[c]atrim=31:64,asetpts=PTS-STARTPTS,afade=t=in:d=0.02[house];
[d]atrim=108:128,asetpts=PTS-STARTPTS,afade=t=out:st=19.98:d=0.02[room];
[e]atrim=64:96,asetpts=PTS-STARTPTS,afade=t=out:st=31.74:d=0.26[ride];
[road][yard][house][room][ride]concat=n=5:v=0:a=1[sound]"
  start=0
  length=127
fi
ffmpeg -n -loglevel error -framerate 30 -start_number "$start" -i "$DIR/%05d.jpg" -i "$track" \
  -filter_complex "$filter" -map 0:v -map '[sound]' -t "$length" \
  -c:v libx264 -pix_fmt yuv420p -preset medium -threads 4 -crf 19 \
  -maxrate 5610k -bufsize 10M -movflags +faststart -c:a aac -b:a 160k "$out"
