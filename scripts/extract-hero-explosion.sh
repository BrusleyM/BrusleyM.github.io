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
idle_frame="${IDLE_FRAME:-2}"
size="${SIZE:-672}"
centre_x="${CENTRE_X:-637.5}"
centre_y="${CENTRE_Y:-342.8}"
scale="${SCALE:-0.9925}"
end_zoom="${END_ZOOM:-0.58}"
quality="${WEBP_QUALITY:-85}"
tone_filter="${TONE_FILTER:-format=rgb24,colorlevels=rimin=0.035:gimin=0.035:bimin=0.035:romax=0.82:gomax=0.82:bomax=0.82}"
fade_geq() {
  local weight="$1"
  echo "geq=r='r(X,Y)*$weight':g='g(X,Y)*$weight':b='b(X,Y)*$weight'"
}
footage_fade="$(fade_geq "clip(Y/28,0,1)*clip((H-1-Y)/28,0,1)")"
canvas_fade="$(fade_geq "clip(X/10,0,1)*clip((W-1-X)/10,0,1)*clip(Y/10,0,1)*clip((H-1-Y)/10,0,1)")"
padding=640
spin_radius=320
mask_opening=8

for value in "$first_frame" "$last_frame" "$frames" "$idle_frame" "$size" "$quality"; do
  [[ "$value" =~ ^(0|[1-9][0-9]*)$ ]] || fail "frame, size and quality settings must be non-negative integers"
done
for value in "$centre_x" "$centre_y" "$scale" "$end_zoom"; do
  [[ "$value" =~ ^[0-9]+(\.[0-9]+)?$ ]] || fail "centre, scale and zoom settings must be non-negative numbers"
done
awk -v scale="$scale" -v end="$end_zoom" 'BEGIN { exit !(scale > 0 && end > 0 && end <= 1) }' || fail "SCALE must be above 0 and END_ZOOM within 0 and 1"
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
  window="$(awk -v i="$index" -v n="$frames" -v size="$size" -v cx="$centre_x" -v cy="$centre_y" -v scale="$scale" -v end="$end_zoom" -v pad="$padding" 'BEGIN {
    t = i / (n - 1); k = scale * (1 - (1 - end) * t * t * (3 - 2 * t)); side = int(size / k + 0.5)
    left = cx - side / 2 + pad; top = cy - side / 2 + pad
    if (left < 0 || top < 0) exit 1
    printf "%d:%d:%.0f:%.0f", side, side, left, top
  }')" || fail "the zoom needs a window wider than the padded footage; raise END_ZOOM or SCALE"
  radius="$(awk -v i="$index" -v n="$frames" -v radius="$spin_radius" -v opening="$mask_opening" 'BEGIN { printf "%.1f", radius * (1 + opening * i / (n - 1)) }')"
  spin_mask="$(fade_geq "clip(($radius-hypot(X-(W-1)/2,Y-(H-1)/2))/(0.12*$radius),0,1)")"
  ffmpeg -v error -y -an -i "$input" \
    -vf "select=eq(n\,${source_frame}),${tone_filter},${footage_fade},pad=iw+2*${padding}:ih+2*${padding}:${padding}:${padding}:black,crop=${window},scale=${size}:${size}:flags=lanczos,${canvas_fade},${spin_mask}" \
    -frames:v 1 "$scratch/frame.png"
  [[ -s "$scratch/frame.png" ]] || fail "video frame $source_frame could not be extracted"
  cwebp -quiet -q "$quality" -sharp_yuv "$scratch/frame.png" -o "$staged/$(printf 'b_%03d.webp' "$index")"
  rm "$scratch/frame.png"
done

mkdir -p "$out_dir"
rm -rf "$out_dir/burst" "$out_dir/explosion.json"
mv "$staged" "$out_dir/burst"
printf '{"width":%d,"height":%d,"frames":%d,"idleFrame":%d}\n' "$size" "$size" "$frames" "$idle_frame" > "$out_dir/explosion.json"
echo "wrote $frames explosion frames at ${size}x${size} to $out_dir/burst"
