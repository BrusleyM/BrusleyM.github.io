# Hero frames

The CYAN CORE sequence in `public/hero/` comes from the Veo clip `Object_rotating_on_black_background_74635eec.mp4` (1280x720, 24 fps, 190 frames, audio ignored), extracted by `scripts/extract-hero-frames.sh`.

## Command

```bash
CROP_SIZE=640 CROP_X=320 CROP_Y=27 SEGMENT_START=19 SEGMENT_END=101 LOOP_FADE_FRAMES=0 \
  GRID_YAW=33 IDLE_FRAMES=48 \
  scripts/extract-hero-frames.sh /path/to/Object_rotating_on_black_background_74635eec.mp4
```

Needs `ffmpeg`, `ffprobe`, `cwebp` and Node 22.18 or newer. Output is staged and swapped into `public/hero/` only when every step succeeds. `LOOP_MODE` is `crossfade` (default; set `LOOP_FADE_FRAMES` above 0 to blend a tail into the head) or `pingpong` (forward then back, for clips that never return to their start pose).

## What was measured

- Locked camera: the object height stays 152-154 px in every frame (at 320x180), so scale is constant.
- Centring: the object centroid stays within 1.6 percent of the horizontal centre. Object bounds over the whole clip at full size are x 406-874, y 82-612 (centre 640, 347), so the crop is 640x640 at x 320, y 27, leaving 55 px above and below and 86 px left and right.
- Rotation: the pose repeats every 83 frames (3.5 s), frames 19 and 102 being the closest pair (difference 5.8, against 2.35 between neighbouring frames). The degrees per second were not measured: the symmetry order of the cage is unknown and the equator ring gives no phase shift. `yawRangeDeg` in the manifest is a nominal 15.
- Loop seam: the clip as a whole does not loop (first against last frame differs by 15.0, about 6 times a normal step), so only frames 19-101 are used, where the end pose matches the start pose (frame 102 is the closest match to 19). The idle loop therefore needs no cross-fade (`LOOP_FADE_FRAMES=0`): cross-fading frames that are 11 video frames apart produced double-exposed frames. The wrap from the last idle frame to the first differs by 11.3 against 8.0 on average between neighbouring idle frames (measured on 120 px greyscale), a slight hitch rather than a visible jump.
- Grid: 33 yaw columns over the same 83 frames, about 2.6 video frames apart. Neighbouring columns differ by 5.5 on average. The first and last columns show nearly the same pose, so the pointer sweeps exactly one symmetry period.
- Size: 33 grid plus 48 idle frames fit `maxDecodedBytes` up to 680 px; the 640 px crop sets 640 px frames and a 640 px poster.

## Known limits

- The grid has no pitch axis (`gridPitch: 1`); vertical pointer movement is ignored.
- Regenerating adds about 2 MB of binaries to history each time.
