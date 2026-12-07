#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "usage: scripts/extract-hero-frames.sh ORBIT.mp4" >&2
  echo "env: OUT_DIR SEGMENT_START SEGMENT_END LOOP_MODE(crossfade|pingpong, default crossfade) CROP_SIZE CROP_X CROP_Y GRID_YAW IDLE_FRAMES LOOP_FADE_FRAMES YAW_RANGE_DEG PITCH_RANGE_DEG MAX_SIZE WEBP_QUALITY TONE_FILTER(comma-separated ffmpeg filters baked into every frame)" >&2
  exit 2
}

fail() {
  echo "error: $1" >&2
  exit 1
}

require_integer() {
  [[ "$2" =~ ^(0|[1-9][0-9]*)$ ]] || fail "$1 must be a non-negative integer without leading zeros"
}

require_number() {
  [[ "$2" =~ ^[0-9]+(\.[0-9]+)?$ ]] || fail "$1 must be a number"
}

input="${1:-}"
[[ -f "$input" ]] || usage

root="$(cd "$(dirname "$0")/.." && pwd)"
out_dir="${OUT_DIR:-$root/public/hero}"
grid_yaw="${GRID_YAW:-9}"
idle_frames="${IDLE_FRAMES:-60}"
fade_frames="${LOOP_FADE_FRAMES:-8}"
loop_mode="${LOOP_MODE:-crossfade}"
crop_size="${CROP_SIZE:-}"
crop_x="${CROP_X:-}"
crop_y="${CROP_Y:-}"
segment_start="${SEGMENT_START:-0}"
segment_end="${SEGMENT_END:-}"
yaw_range_deg="${YAW_RANGE_DEG:-15}"
pitch_range_deg="${PITCH_RANGE_DEG:-1}"
max_size="${MAX_SIZE:-1200}"
quality="${WEBP_QUALITY:-80}"
tone_filter="${TONE_FILTER:-}"

require_integer GRID_YAW "$grid_yaw"
require_integer IDLE_FRAMES "$idle_frames"
require_integer LOOP_FADE_FRAMES "$fade_frames"
require_integer SEGMENT_START "$segment_start"
[[ -z "$segment_end" ]] || require_integer SEGMENT_END "$segment_end"
for crop_value in "$crop_size" "$crop_x" "$crop_y"; do
  [[ -z "$crop_value" ]] || require_integer CROP "$crop_value"
done
require_integer MAX_SIZE "$max_size"
require_integer WEBP_QUALITY "$quality"
require_number YAW_RANGE_DEG "$yaw_range_deg"
require_number PITCH_RANGE_DEG "$pitch_range_deg"
(( quality <= 100 )) || fail "WEBP_QUALITY must be at most 100"

for tool in ffmpeg ffprobe cwebp node; do
  command -v "$tool" >/dev/null || fail "$tool is required"
done

source_dimensions="$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$input")"
source_width="${source_dimensions%x*}"
source_height="${source_dimensions#*x}"
[[ "$source_width" =~ ^[0-9]+$ && "$source_height" =~ ^[0-9]+$ ]] || fail "could not read the video size"
shortest_side=$(( source_width < source_height ? source_width : source_height ))
source_size="${crop_size:-$shortest_side}"
crop_x="${crop_x:-$(( (source_width - source_size) / 2 ))}"
crop_y="${crop_y:-$(( (source_height - source_size) / 2 ))}"
(( source_size <= shortest_side && crop_x + source_size <= source_width && crop_y + source_size <= source_height )) || fail "the crop lies outside the video"
video_frames="$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$input")"
[[ -n "$source_size" && "$video_frames" =~ ^[0-9]+$ ]] || fail "could not read the video stream"

segment_end="${segment_end:-$(( video_frames - 1 ))}"

plan="$(NODE_NO_WARNINGS=1 node "$root/scripts/planHeroExtraction.ts" "$grid_yaw" "$idle_frames" "$fade_frames" "$source_size" "$max_size" "$video_frames" "$segment_start" "$segment_end" "$loop_mode")"
size="$(sed -n 1p <<<"$plan")"
poster_size="$(sed -n 2p <<<"$plan")"
read -r -a grid_indices <<<"$(sed -n 3p <<<"$plan")"
read -r -a idle_indices <<<"$(sed -n 4p <<<"$plan")"
read -r -a fade_weights <<<"$(sed -n 5p <<<"$plan")"
fade_frames="${#fade_weights[@]}"

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
staged="$scratch/staged"
mkdir -p "$staged/grid" "$staged/idle"

extract() {
  local frame_index="$1" frame_size="$2" destination="$3"
  rm -f "$destination"
  ffmpeg -v error -y -an -noautorotate -i "$input" \
    -vf "select=eq(n\,${frame_index}),crop=${source_size}:${source_size}:${crop_x}:${crop_y},scale=${frame_size}:${frame_size}${tone_filter:+,$tone_filter}" \
    -frames:v 1 "$destination"
  [[ -s "$destination" ]] || fail "video frame $frame_index could not be extracted"
}

encode() {
  cwebp -quiet -q "$quality" -sharp_yuv "$1" -o "$2"
  [[ -s "$2" ]] || fail "could not encode $2"
}

for (( yaw = 0; yaw < grid_yaw; yaw += 1 )); do
  extract "${grid_indices[$yaw]}" "$size" "$scratch/grid.png"
  encode "$scratch/grid.png" "$staged/grid/g_0_${yaw}.webp"
done

extract "${grid_indices[$(( (grid_yaw - 1) / 2 ))]}" "$poster_size" "$scratch/poster.png"
encode "$scratch/poster.png" "$staged/poster.webp"

for (( index = 0; index < ${#idle_indices[@]}; index += 1 )); do
  extract "${idle_indices[$index]}" "$size" "$scratch/source_${index}.png"
done

for (( index = 0; index < idle_frames; index += 1 )); do
  name="$(printf 'i_%03d.webp' "$index")"
  if (( index < fade_frames )); then
    weight="${fade_weights[$index]}"
    ffmpeg -v error -y -i "$scratch/source_$(( idle_frames + index )).png" -i "$scratch/source_${index}.png" \
      -filter_complex "blend=all_expr='A*(1-${weight})+B*${weight}'" -frames:v 1 "$scratch/idle.png"
    encode "$scratch/idle.png" "$staged/idle/$name"
  else
    encode "$scratch/source_${index}.png" "$staged/idle/$name"
  fi
done

printf '{"width":%d,"height":%d,"gridYaw":%d,"gridPitch":1,"idleFrames":%d,"yawRangeDeg":%s,"pitchRangeDeg":%s}\n' \
  "$size" "$size" "$grid_yaw" "$idle_frames" "$yaw_range_deg" "$pitch_range_deg" > "$staged/manifest.json"

mkdir -p "$out_dir"
rm -rf "$out_dir/grid" "$out_dir/idle" "$out_dir/poster.webp" "$out_dir/manifest.json"
mv "$staged/grid" "$staged/idle" "$staged/poster.webp" "$staged/manifest.json" "$out_dir/"

echo "wrote $(( grid_yaw + idle_frames )) frames at ${size}px and a ${poster_size}px poster to $out_dir"
