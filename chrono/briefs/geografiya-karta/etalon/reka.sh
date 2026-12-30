#!/bin/bash
# Из каталога chrono. Фонотека V-10, атрибуция в README.
set -eu
part() {
  git show "ab018224:docs/audio/foley/$1.mp3" | ffmpeg -nostdin -loglevel error -i pipe:0 -ss "$2" -t "$3" -ac 1 -ar 48000 -f s16le -
}
{
  part river/beds 0.3 15
  part river/beds 15.85 15
  part river/beds 31.4 5.6
  part station/strikes 20.8676 6.87
  part station/beds 25.4 8
} | ffmpeg -nostdin -loglevel error -ar 48000 -ac 1 -f s16le -i pipe:0 -b:a 112k -y src/atlas1785/msta/reka.mp3
