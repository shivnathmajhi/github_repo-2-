#!/usr/bin/env bash
# One command to render the video and add its audio.
#   ./render_video.sh [video_folder] [audio_mix.wav] [cores]
#   ./render_video.sh                      (renders 08_hopper with out/audio_mix_b8.wav)
set -euo pipefail
VID="${1:-08_hopper}"; AUDIO="${2:-out/audio_mix_b8.wav}"; CONC="${3:-$(nproc)}"
export VIDEO="$VID"
[ -d node_modules ] || npm install --no-audit --no-fund
mkdir -p out
npx remotion render src/index.ts Video "out/${VID}_silent.mp4" --concurrency="$CONC" --gl=swangle --timeout=300000
ffmpeg -y -i "out/${VID}_silent.mp4" -i "$AUDIO" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "out/${VID}.mp4"
echo "DONE -> out/${VID}.mp4"
