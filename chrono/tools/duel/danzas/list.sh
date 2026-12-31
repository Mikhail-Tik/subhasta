#!/bin/sh
# Лист кадров для своей проверки: list.sh <side|view> <с> <по> <кадров в секунду> <столбцов> <файл>
S=${SCRATCH:-/tmp}; rm -rf $S/fr; q=""; [ "$1" = side ] && q="?side"; [ "$1" = face ] && q="?face"
NODE_PATH=$(npm root -g) node "$(dirname $0)/snimi.mjs" "http://localhost:5199/src/duel/danzas/proba.html$q" $S/fr 640 360 $4 $2 $3 | grep -v треуг
ffmpeg -loglevel error -y -i $S/fr/%04d.png -vf "tile=$5x${7:-4}" -q:v 3 $6
