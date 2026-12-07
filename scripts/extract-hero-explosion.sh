#!/usr/bin/env bash
set -euo pipefail

fail() {
  echo "error: $1" >&2
  exit 1
}

input="${1:-}"
[[ -f "$input" ]] || fail "usage: scripts/extract-hero-explosion.sh EXPLOSION.mp4"

root="$(cd "$(dirname "$0")/.." && pwd)"
out_dir="${OUT_DIR:-$root/public/hero}"
first_frame="${FIRST_FRAME:-12}"
last_frame="${LAST_FRAME:-128}"
frames="${FRAMES:-48}"
idle_frame="${IDLE_FRAME:-4}"
crop="${CROP:-1120:672:77:0}"
width="${WIDTH:-860}"
height="${HEIGHT:-516}"
quality="${WEBP_QUALITY:-85}"
tone_filter="${TONE_FILTER:-format=rgb24,colorlevels=rimin=0.035:gimin=0.035:bimin=0.035:romax=0.82:gomax=0.82:bomax=0.82}"
edge_fade="geq=r='r(X,Y)*clip(Y/28,0,1)*clip((H-1-Y)/28,0,1)':g='g(X,Y)*clip(Y/28,0,1)*clip((H-1-Y)/28,0,1)':b='b(X,Y)*clip(Y/28,0,1)*clip((H-1-Y)/28,0,1)'"

for value in "$first_frame" "$last_frame" "$frames" "$idle_frame" "$width" "$height" "$quality"; do
  [[ "$value" =~ ^(0|[1-9][0-9]*)$ ]] || fail "frame, size and quality settings must be non-negative integers"
done
(( frames > 1 && last_frame - first_frame >= frames - 1 )) || fail "the frame range is too short for the frame count"
for tool in ffmpeg cwebp; do
  command -v "$tool" >/dev/null || fail "$tool is required"
done

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
staged="$scratch/burst"
mkdir -p "$staged"

for (( index = 0; index < frames; index += 1 )); do
  source_frame=$(( first_frame + ((last_frame - first_frame) * index + (frames - 1) / 2) / (frames - 1) ))
  ffmpeg -v error -y -an -i "$input" \
    -vf "select=eq(n\,${source_frame}),crop=${crop},${tone_filter},${edge_fade},scale=${width}:${height}" \
    -frames:v 1 "$scratch/frame.png"
  [[ -s "$scratch/frame.png" ]] || fail "video frame $source_frame could not be extracted"
  cwebp -quiet -q "$quality" -sharp_yuv "$scratch/frame.png" -o "$staged/$(printf 'b_%03d.webp' "$index")"
  rm "$scratch/frame.png"
done

mkdir -p "$out_dir"
rm -rf "$out_dir/burst" "$out_dir/explosion.json"
mv "$staged" "$out_dir/burst"
printf '{"width":%d,"height":%d,"frames":%d,"idleFrame":%d}\n' "$width" "$height" "$frames" "$idle_frame" > "$out_dir/explosion.json"
echo "wrote $frames explosion frames at ${width}x${height} to $out_dir/burst"
