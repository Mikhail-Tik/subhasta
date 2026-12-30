#!/bin/bash
# G contains film/. RAW6 contains lossless-in-time step 6 captures (1280x720).
# No crop, the old and new frames have the same 30 Hz clock and camera.
set -eu
D=briefs/torzhok/shag-7
mkdir -p "$D/pary"
join_frames(){
  local name="$1" frame="$2" label="$3" to="$D/pary/$1.jpg"
  local style="font='DejaVu Sans':fontsize=23:fontcolor=0xfee4b6:x=26:y=10"
  ffmpeg -v error -y -i "$RAW6/$frame.jpg" -i "$G/film/$frame.jpg" -filter_complex \
    "[0:v]pad=1280:768:0:48:0x1e1b18,drawtext=$style:text='Шаг 6     /     $label'[a];[1:v]pad=1280:768:0:48:0x1e1b18,drawtext=$style:text='Шаг 7     /     $label'[b];[a][b]vstack" \
    -frames:v 1 -q:v 1 "$to"
}
join_frames 01-zatylok 03177 'Гонец     /     105,9 с'
join_frames 02-sukno 03165 'Сукно за седлом     /     105,5 с'
join_frames 03-kibitka 03240 'Подножка и борт     /     108 с'
join_frames 04-seno 03168 'У навеса     /     105,6 с'
join_frames 05-yamshchik 03480 'Ямщик     /     116 с'
join_frames 06-platok 02340 'Хозяйка     /     78 с'
join_frames 07-ulica 04230 'Встреча     /     141 с'
join_frames 08-shrift 03495 'Слова ямщика     /     116,5 с'
