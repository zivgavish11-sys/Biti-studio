#!/usr/bin/env bash
# Full episode build: audio mix + parallel video render + final exports.
# Usage: tools/build.sh episodes/epNNN-slug [SEED]
#   needs EPDIR/index.html, timeline.json, voice.mp3   (run tools/align.py first)
# Outputs: EPDIR/out/<slug>_full.mp4 (publish) and <slug>_light.mp4 (phone preview)
set -euo pipefail
EP=${1%/}; SEED=${2:-$RANDOM}
ROOT=$(cd "$(dirname "$0")/.." && pwd); cd "$ROOT"
SLUG=$(basename "$EP")${STYLE:+-$STYLE}; OUT="$EP/out${STYLE:+-$STYLE}"; mkdir -p "$OUT"   # STYLE=classic -> out-classic/<slug>-classic_*.mp4
END=$(python3 -c "import json;print(json.load(open('$EP/timeline.json'))['end'])")
HALF=$(python3 -c "print(round(int($END*30/2)/30,4))")

echo "== sfx cues + audio"
python3 tools/render.py sfx "$EP" --port 8770
python3 tools/music.py "$EP/music.wav" "$(python3 -c "print($END+0.5)")" --seed "$SEED"
# Ziv 2026-11-04: no sound effects — voice + soft quiet music only
ffmpeg -v error -y -i "$EP/voice.mp3" -i "$EP/music.wav" -filter_complex \
 "[0:a]aresample=44100,pan=stereo|c0=c0|c1=c0,asplit=2[v][sc];[1:a]volume=0.14[m];[m][sc]sidechaincompress=threshold=0.03:ratio=4:attack=60:release=800[md];[v]apad=whole_dur=$END[vp];[vp][md]amix=inputs=2:duration=longest:normalize=0,atrim=0:$END,alimiter=limit=0.95,loudnorm=I=-15:TP=-1.5:LRA=11" \
 -ar 44100 -c:a aac -b:a 192k "$OUT/mix.m4a"

echo "== caption sync check (Ziv 2026-12-31, after #55 captions drifted from the voice)"
python3 tools/check_timeline.py "$EP" || { echo "CAPTIONS OUT OF SYNC — fix $EP/timeline.json before building"; exit 4; }

echo "== hidden-text check (Ziv 2026-12-15)"
python3 tools/render.py occ "$EP" --port 8769 | grep -v "^console" || { echo "HIDDEN TEXT — fix the scene before building (see $EP/occ.json)"; exit 3; }

echo "== video render (2 parallel halves)"
python3 tools/render.py video "$EP" "$OUT/a.mp4" --from 0 --to "$HALF" --port 8771 > "$OUT/a.log" 2>&1 & PA=$!
python3 tools/render.py video "$EP" "$OUT/b.mp4" --from "$HALF" --port 8772 > "$OUT/b.log" 2>&1 & PB=$!
wait $PA; wait $PB
tail -qn1 "$OUT/a.log" "$OUT/b.log"
test -f "$OUT/a.mp4" && test -f "$OUT/b.mp4"

echo "== final exports"
# keep the full file <= ~21 MB for long (~50 s+) episodes (Ziv 2026-11-27): video kbps = min(2800, 21 MB budget - 160k audio)
VBR=$(python3 -c "print(min(2800, int(21*8*1000/$END - 170)))")
LBR=$(python3 -c "print(min(420, int(3.7*8*1000/$END - 70)))")   # light <= ~3.8 MB
printf "file a.mp4\nfile b.mp4\n" > "$OUT/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/list.txt" -i "$OUT/mix.m4a" -map 0:v -map 1:a \
 -c:v libx264 -preset slow -b:v ${VBR}k -maxrate $((VBR*5/4))k -bufsize $((VBR*5/2))k -profile:v high -level 4.1 -pix_fmt yuv420p -r 30 \
 -c:a aac -b:a 160k -shortest -movflags +faststart "$OUT/${SLUG}_full.tmp.mp4" && mv "$OUT/${SLUG}_full.tmp.mp4" "$OUT/${SLUG}_full.mp4"
ffmpeg -v error -y -i "$OUT/${SLUG}_full.mp4" -vf scale=480:854 -r 24 -c:v libx264 -preset slow -b:v ${LBR}k -maxrate $((LBR*10/7))k -bufsize $((LBR*20/7))k \
 -profile:v main -level 3.1 -pix_fmt yuv420p -c:a aac -b:a 64k -ac 1 -movflags +faststart "$OUT/${SLUG}_light.tmp.mp4" && mv "$OUT/${SLUG}_light.tmp.mp4" "$OUT/${SLUG}_light.mp4"
ls -la "$OUT"/*_full.mp4 "$OUT"/*_light.mp4

echo "== QA"
OA=$(grep -o "outroAt: *[0-9]*" "$EP/index.html" | grep -o "[0-9]*$" || true)   # card may start before the last phrase (end question, from ep027)
OUTRO=$(grep -q "outro: *.card" "$EP/index.html" && python3 -c "import json;t=json.load(open('$EP/timeline.json'));i=int('${OA:--1}');print(round(t['end']-t['segA'][i]+0.2,2))" || echo 0)
if python3 tools/qa.py "$OUT/${SLUG}_full.mp4" --outro "$OUTRO" --light "$OUT/${SLUG}_light.mp4" --sheet "$OUT/${SLUG}_qa.jpg"; then
  echo "QA PASS"
else
  echo "QA FAILED — fix the scene and rebuild before sending (see $OUT/${SLUG}_qa.jpg)"; exit 2
fi
