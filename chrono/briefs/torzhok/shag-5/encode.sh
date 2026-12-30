#!/bin/bash
# From chrono. DIR has the camera's full-size JPEGs. G has zvuk.py outputs.
set -eu
D=briefs/torzhok/shag-5
name=${1:-prohod}
out=$D/$name.mp4
if [[ $name == prohod ]];then
  # Allow 128 kbit/s stereo, container overhead and headroom below 30 MB.
  opts=(-threads 4 -c:v libx264 -pix_fmt yuv420p -preset medium -b:v 1660k -maxrate 3700k -bufsize 5M -passlogfile "$G/vpass")
  ffmpeg -y -v error -framerate 30 -i "$DIR/%05d.jpg" "${opts[@]}" -pass 1 -an -f null -
  ffmpeg -y -v error -framerate 30 -i "$DIR/%05d.jpg" -i "$G/prohod.m4a" "${opts[@]}" -pass 2 -c:a copy -movflags +faststart "$out"
else
  ffmpeg -y -v error -framerate 30 -start_number 930 -i "$DIR/%05d.jpg" -i "$G/$name.m4a" -t 11 \
    -threads 4 -c:v libx264 -pix_fmt yuv420p -preset medium -crf 16 -maxrate 12000k -bufsize 10M -c:a copy -movflags +faststart "$out"
fi
test "$(stat -c %s "$out")" -lt 30000000
ffprobe -v error -show_entries stream=width,height,duration,avg_frame_rate,nb_frames:format=size -of compact "$out"
