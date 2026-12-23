#!/bin/sh
# Copy the GE5071 games (14 games x 4 sections) from the course folder into the app, byte for byte.
# They are made there by Teaching Slides/_toolkit/build_hakoot.py; never edit the copies in src/sets/ge5071/.
# The key workbook stays in the course folder.   Usage: sh scripts/sync-ge5071.sh [--check]
set -e
SRC="${GE5071_HAKOOT:-$HOME/OneDrive - University of the Thai Chamber of Commerce/Teaching/GE5071:071 [2:2026]/Teaching Slides/Hakoot}"
DST="$(dirname "$0")/../src/sets/ge5071"
n=0
[ "$1" = "--check" ] || mkdir -p "$DST"
for f in "$SRC"/*/GE5071_Hakoot_*.json; do
  if [ "$1" = "--check" ]; then cmp "$f" "$DST/$(basename "$f")"; else cp "$f" "$DST/"; fi
  n=$((n + 1))
done
[ "$n" = "$(ls "$DST" | wc -l | tr -d ' ')" ] || { echo "src/sets/ge5071 has files the course folder doesn't have"; exit 1; }
echo "$n games $([ "$1" = "--check" ] && echo identical || echo copied)"
