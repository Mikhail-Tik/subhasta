#!/bin/bash
# From chrono, with object ab018224 (claude/V-10-real-sounds) available.
set -eu
slice() {
  git show "ab018224:docs/audio/foley/$1.mp3" | ffmpeg -loglevel error -i pipe:0 -ss "$2" -t "$3" -ac 1 -ar 48000 -f s16le -
}
{
  slice field/beds 0.30 9.5
  slice river/beds 15.85 15
  slice table/strikes 0.10 1.30
  slice table/strikes 21.4235 3
  slice duel/strikes 10.3123 3.4
} | ffmpeg -loglevel error -ar 48000 -ac 1 -f s16le -i pipe:0 -b:a 112k -y src/atlas1785/window.mp3
