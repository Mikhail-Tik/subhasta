#!/bin/sh
# tools/living/crush1837.sh <folder with MakeHuman's files> : the duel's two files out of what dress1837.mjs has made
cd "$(dirname "$0")" && node pack.mjs "$1" 1837 | tail -1 && node crush.mjs "$1/made" duel1837.bin skin,gloves,trousers37,boots,stock,frock,greatcoat,cape,frockButtons,greatButtons dantes,darchiac oldWait,snow && node crush.mjs "$1/made" officer1837.bin officer,officerButtons - -
