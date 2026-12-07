#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "usage: scripts/extract-hero-frames.sh ORBIT.mp4" >&2
  echo "env: OUT_DIR GRID_YAW IDLE_FRAMES LOOP_FADE_FRAMES YAW_RANGE_DEG PITCH_RANGE_DEG MAX_SIZE WEBP_QUALITY" >&2
  exit 2
}

fail() {
  echo "error: $1" >&2
  exit 1
}

input="${1:-}"
[[ -f "$input" ]] || usage

root="$(cd "$(dirname "$0")/.." && pwd)"
config="$root/src/lib/heroConfig.ts"
out_dir="${OUT_DIR:-$root/public/hero}"
grid_yaw="${GRID_YAW:-9}"
idle_frames="${IDLE_FRAMES:-60}"
fade_frames="${LOOP_FADE_FRAMES:-8}"
yaw_range_deg="${YAW_RANGE_DEG:-15}"
pitch_range_deg="${PITCH_RANGE_DEG:-1}"
max_size="${MAX_SIZE:-1200}"
quality="${WEBP_QUALITY:-80}"

for tool in ffmpeg ffprobe cwebp awk; do
  command -v "$tool" >/dev/null || fail "$tool is required"
done

limit() {
  grep -oE "$1: [0-9_]+" "$config" | head -1 | sed 's/.*: //; s/_//g'
}

max_bytes="$(limit maxDecodedBytes)"
bytes_per_pixel="$(limit bytesPerPixel)"
min_size="$(limit minRenderSize)"
max_frames="$(limit maxFrameCount)"
[[ -n "$max_bytes" && -n "$bytes_per_pixel" && -n "$min_size" && -n "$max_frames" ]] || fail "could not read limits from $config"

[[ "$grid_yaw" =~ ^[0-9]+$ ]] && (( grid_yaw % 2 == 1 )) || fail "GRID_YAW must be an odd integer so the centre frame is the poster"
[[ "$idle_frames" =~ ^[0-9]+$ ]] && (( idle_frames >= 1 )) || fail "IDLE_FRAMES must be a positive integer"
[[ "$fade_frames" =~ ^[0-9]+$ ]] && (( fade_frames < idle_frames )) || fail "LOOP_FADE_FRAMES must be an integer smaller than IDLE_FRAMES"

total_frames=$(( grid_yaw + idle_frames ))
(( total_frames <= max_frames )) || fail "$total_frames frames exceed maxFrameCount $max_frames"

source_size="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$input" | awk -Fx '{print ($1 < $2) ? $1 : $2}')"
duration="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$input")"
[[ -n "$source_size" && -n "$duration" ]] || fail "could not read the video"

budget_size="$(awk -v b="$max_bytes" -v p="$bytes_per_pixel" -v n="$total_frames" 'BEGIN { print int(sqrt(b / (p * n))) }')"
size="$budget_size"
(( size > max_size )) && size="$max_size"
(( size > source_size )) && size="$source_size"
(( size >= min_size )) || fail "frame size $size is below minRenderSize $min_size"

timestamp() {
  awk -v d="$duration" -v i="$1" -v n="$2" 'BEGIN { if (n == 1) printf "%.4f", d / 2; else printf "%.4f", (d - 0.04) * i / (n - 1) }'
}

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

extract() {
  ffmpeg -v error -y -ss "$1" -i "$input" -frames:v 1 \
    -vf "scale=${size}:${size}:force_original_aspect_ratio=increase,crop=${size}:${size}" "$2"
}

encode() {
  cwebp -quiet -q "$quality" "$1" -o "$2"
}

rm -rf "$out_dir/grid" "$out_dir/idle"
mkdir -p "$out_dir/grid" "$out_dir/idle"

for (( yaw = 0; yaw < grid_yaw; yaw += 1 )); do
  extract "$(timestamp "$yaw" "$grid_yaw")" "$scratch/grid.png"
  encode "$scratch/grid.png" "$out_dir/grid/g_0_${yaw}.webp"
done
cp "$out_dir/grid/g_0_$(( (grid_yaw - 1) / 2 )).webp" "$out_dir/poster.webp"

source_frames=$(( idle_frames + fade_frames ))
for (( index = 0; index < source_frames; index += 1 )); do
  extract "$(timestamp "$index" "$source_frames")" "$scratch/source_${index}.png"
done

for (( index = 0; index < idle_frames; index += 1 )); do
  name="$(printf 'i_%03d.webp' "$index")"
  if (( index < fade_frames )); then
    weight="$(awk -v j="$index" -v k="$fade_frames" 'BEGIN { printf "%.4f", (j + 1) / (k + 1) }')"
    ffmpeg -v error -y -i "$scratch/source_$(( idle_frames + index )).png" -i "$scratch/source_${index}.png" \
      -filter_complex "blend=all_expr='A*(1-${weight})+B*${weight}'" -frames:v 1 "$scratch/idle.png"
    encode "$scratch/idle.png" "$out_dir/idle/$name"
  else
    encode "$scratch/source_${index}.png" "$out_dir/idle/$name"
  fi
done

printf '{"width":%d,"height":%d,"gridYaw":%d,"gridPitch":1,"idleFrames":%d,"yawRangeDeg":%s,"pitchRangeDeg":%s}\n' \
  "$size" "$size" "$grid_yaw" "$idle_frames" "$yaw_range_deg" "$pitch_range_deg" > "$out_dir/manifest.json"

echo "wrote $total_frames frames at ${size}px to $out_dir"
