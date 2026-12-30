#!/bin/bash
# RAW5 and RAW6 contain the numbered outputs of the corresponding prohod.mjs.
# WHITE contains the full-size --sample shots made with HORSE=1 on this build.
# No interpolation, re-lighting or cropping of the comparison frames.
set -eu
D=briefs/torzhok/shag-6
mkdir -p "$D/pary"
join_frames(){
  local name="$1" then="$2" now="$3" before="$4" after="$5" to="$D/pary/$1.jpg"
  local style="font='DejaVu Sans':fontsize=22:fontcolor=0xf7e7c8:x=26:y=11"
  ffmpeg -v error -y -i "$then" -i "$now" -filter_complex \
    "[0:v]scale=1280:720:flags=lanczos,pad=1280:768:0:48:0x1e1b18,drawtext=$style:text='Шаг 5     /     $before'[a];[1:v]scale=1280:720:flags=lanczos,pad=1280:768:0:48:0x1e1b18,drawtext=$style:text='Шаг 6     /     $after'[b];[a][b]vstack" \
    -frames:v 1 -q:v 1 "$to"
}
join_frames 01-opora "$RAW5/03165.jpg" "$WHITE/108.5.jpg" '105,5 с     ·     у стремени' '108,5 с     ·     тот же конь после выхода из сеней'
join_frames 02-koleno "$RAW5/03255.jpg" "$WHITE/111.5.jpg" '108,5 с     ·     толчок' '111,5 с     ·     перенос колена'
join_frames 03-vetki "$RAW5/00300.jpg" "$RAW6/00300.jpg" '10 с     ·     над крышами' '10 с     ·     над крышами'
join_frames 04-listy "$RAW5/02130.jpg" "$RAW6/02130.jpg" '71 с     ·     четыре листа' '71 с     ·     четыре листа'
join_frames 05-platok "$RAW5/01770.jpg" "$RAW6/01770.jpg" '59 с     ·     у двери' '59 с     ·     у двери'
join_frames 05-okno "$RAW5/02340.jpg" "$RAW6/02340.jpg" '78 с     ·     у окна' '78 с     ·     у окна'
join_frames 06-dver "$RAW5/01710.jpg" "$RAW6/01710.jpg" '57 с     ·     шаг к сеням' '57 с     ·     шаг к сеням'
join_frames 07-kosyak "$RAW5/02910.jpg" "$RAW6/02994.jpg" '97 с     ·     перед выходом' '99,8 с     ·     перед выходом'
join_frames 07-svet "$RAW5/02934.jpg" "$RAW6/03030.jpg" '97,8 с     ·     переступая порог' '101 с     ·     переступая порог'
join_frames 08-yamshchik "$RAW5/01020.jpg" "$RAW6/01020.jpg" '34 с     ·     ямщик' '34 с     ·     ямщик'
join_frames 08-smotritel "$RAW5/02340.jpg" "$RAW6/02340.jpg" '78 с     ·     смотритель' '78 с     ·     смотритель'
