#!/bin/bash
# From chrono, export G as the directory supplied to kadr.py and zvuk.py.
set -eu
D=briefs/torzhok/shag-7
out=$D/ulica.mp4
python3 "$D/kadr.py" "$G"
python3 "$D/svet.py" "$G/frames"
src=(-framerate 30 -i "$G/frames/%05d.jpg")
opts=(-t 84 -threads 4 -c:v libx264 -pix_fmt yuv420p -preset medium -b:v 2490k -maxrate 5300k -bufsize 7M -passlogfile "$G/ulica-pass")
ffmpeg -y -v error "${src[@]}" "${opts[@]}" -pass 1 -an -f null -
ffmpeg -y -v error "${src[@]}" -i "$G/ulica.m4a" "${opts[@]}" -pass 2 -c:a copy -movflags +faststart "$out"
test "$(stat -c %s "$out")" -lt 30000000
ffprobe -v error -show_entries stream=width,height,duration,avg_frame_rate,nb_frames:format=size -of compact "$out"
python3 "$D/svet.py" "$out"
