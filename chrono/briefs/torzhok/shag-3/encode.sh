#!/usr/bin/env bash
# From chrono/, with DIR pointing to the 2,280 JPEG frames from prohod.mjs.
set -euo pipefail
: "${DIR:?Укажите каталог кадров}"
dest=${1:-briefs/torzhok/shag-3/prohod.mp4}
# As in sound.ts, stop the hoof track at 31 seconds and let the scene
# breathe in real time. The last two 12-second regions are ambience.
filter='[1:a]asplit=4[a][b][c][d];
[a]atrim=0:31,asetpts=PTS-STARTPTS,afade=t=out:st=30.98:d=0.02[road];
[b]atrim=64:75,asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=10.98:d=0.02[yard];
[c]atrim=31:64,asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=32.98:d=0.02[house];
[d]atrim=76:88,asetpts=PTS-STARTPTS,aloop=loop=1:size=576000,atrim=duration=20,afade=t=in:d=0.02,afade=t=out:st=19.5:d=0.5[room];
[road][yard][house][room]concat=n=4:v=0:a=1[sound]'
ffmpeg -n -loglevel error -framerate 24 -i "$DIR/%05d.jpg" -i src/field3d/torzhok/yard.mp3 \
  -filter_complex "$filter" -map 0:v -map '[sound]' -t 95 \
  -c:v libx264 -pix_fmt yuv420p -preset medium -threads 4 -crf 18 \
  -maxrate 7800k -bufsize 15M -movflags +faststart -c:a aac -b:a 160k "$dest"
