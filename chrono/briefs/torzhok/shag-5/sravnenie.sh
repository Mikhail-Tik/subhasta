#!/bin/bash
# OLD, NEW contain the two original sequences, both at 30 frames per second.
set -eu
D=briefs/torzhok/shag-5
font=/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf
caption="fontfile=$font:fontsize=29:fontcolor=0xf4dfbd"
ffmpeg -y -v error -framerate 30 -start_number 3090 -i "$OLD/%05d.jpg" \
  -framerate 30 -start_number 3090 -i "$NEW/%05d.jpg" -i "$G/posadka.m4a" \
  -filter_complex "[0:v]scale=960:540:flags=lanczos,setsar=1[a];[1:v]scale=960:540,setsar=1[b];[a][b]hstack=shortest=1,pad=1920:1080:0:270:color=0x131311,drawbox=x=959:y=270:w=2:h=540:c=0x26221a:t=fill,drawtext=$caption:text='Шаг 4    /    Было':x=65:y=200,drawtext=$caption:text='Шаг 5    /    Стало':x=1025:y=200,drawtext=$caption:text='Торжок   ·   Смена лошадей   ·   Реконструкция':x=65:y=864,drawtext=$caption:text='%{pts\\:hms\\:103}':x=w-tw-65:y=864[out]" \
  -map '[out]' -map 2:a -t 20 -c:a copy -c:v libx264 -pix_fmt yuv420p -preset fast -crf 17 -maxrate 8500k -bufsize 9M -threads 4 -movflags +faststart "$D/posadka.mp4"
test "$(stat -c %s "$D/posadka.mp4")" -lt 30000000
