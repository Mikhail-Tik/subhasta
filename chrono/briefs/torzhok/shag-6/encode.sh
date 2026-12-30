#!/bin/bash
# Run from chrono with G set to the output directory of zvuk.py.
set -eu
D=briefs/torzhok/shag-6
DIR=${DIR:-"$G/film"}
name=${1:-prohod}
out=$D/$name.mp4
case $name in
  prohod) start=0; seconds=148; rate=1380; peak=3500;;
  vyezd) start=3090; seconds=45; rate=4920; peak=8600;;
  *) exit 2;;
esac
src=(-framerate 30 -start_number "$start" -i "$DIR/%05d.jpg")
opts=(-t "$seconds" -threads 4 -c:v libx264 -pix_fmt yuv420p -preset medium -b:v "${rate}k" -maxrate "${peak}k" -bufsize 6M -passlogfile "$G/$name-pass")
ffmpeg -y -v error "${src[@]}" "${opts[@]}" -pass 1 -an -f null -
ffmpeg -y -v error "${src[@]}" -i "$G/$name.m4a" "${opts[@]}" -pass 2 -c:a copy -movflags +faststart "$out"
test "$(stat -c %s "$out")" -lt 30000000
ffprobe -v error -show_entries stream=width,height,duration,avg_frame_rate,nb_frames:format=size -of compact "$out"
python3 "$D/svet.py" "$out"
