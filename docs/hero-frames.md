# Hero frames

The CYAN CORE sequence in `public/hero/` comes from the Veo clip `Object_rotating_on_black_background_74635eec.mp4` (1280x720, 24 fps, 190 frames, audio ignored), extracted by `scripts/extract-hero-frames.sh`.

## Command

```bash
TONE_FILTER='format=rgb24,colorlevels=rimin=0.035:gimin=0.035:bimin=0.035:romax=0.82:gomax=0.82:bomax=0.82' WEBP_QUALITY=92 \
  CROP_SIZE=640 CROP_X=320 CROP_Y=27 SEGMENT_START=19 SEGMENT_END=101 NEAR_SIDE_TURNS=left \
  GRID_YAW=33 IDLE_FRAMES=48 \
  scripts/extract-hero-frames.sh /path/to/Object_rotating_on_black_background_74635eec.mp4
```

Needs `ffmpeg`, `ffprobe`, `cwebp` and Node 22.18 or newer. Output is staged and swapped into `public/hero/` only when every step succeeds. Every frame is a single video frame; nothing is blended, in the script or in the player.

## What was measured

- Locked camera: the object height stays 152-154 px in every frame (at 320x180), so scale is constant.
- Centring: the object centroid stays within 1.6 percent of the horizontal centre. Object bounds over the whole clip at full size are x 406-874, y 82-612 (centre 640, 347), so the crop is 640x640 at x 320, y 27, leaving 55 px above and below and 86 px left and right.
- Rotation: the pose repeats every 83 frames (3.5 s), frames 19 and 102 being the closest pair (difference 5.8, against 2.35 between neighbouring frames). The degrees per second were not measured: the symmetry order of the cage is unknown and the equator ring gives no phase shift. `yawRangeDeg` in the manifest is a nominal 15.
- Loop: the player runs the idle frames forward then backward, so there is no seam. A forward loop was measured and rejected: the best matching pair in the clip (frames 26 and 109) still wraps with a difference of 5.6 against 2.9 between neighbouring idle frames (160 px greyscale).
- Idle and pointer: both frame sets sample frames 19-101 evenly, so idle frame `i` and grid column `i * 32 / 47` show the same pose. The player switches between them at that pose, one whole frame at a time. The core spins by default and follows a pointer only while it moves over the core (a drag on touch); after `pointerRestSeconds` of rest, a lift or a leave it spins on from that pose. The pointer frames load on the first such movement, which raises decoded memory from 79 MB to 133 MB, on phones too.
- Direction: as this clip plays, the near side of the object turns left, so it is sampled backwards (`NEAR_SIDE_TURNS=left`). With that setting a higher grid column or idle index turns the near side right, which is what makes it follow the pointer; leaving it out for this clip reverses the pointer.
- Grid: 33 yaw columns over the same 83 frames, about 2.6 video frames apart. Neighbouring columns differ by 5.5 on average. The first and last columns show nearly the same pose, so the pointer sweeps exactly one symmetry period.
- Size: 672x672, 1.34 MB to download, 87 MB decoded (budget `maxExplosionBytes`, 90 MB). Frames load on the first mouse hover or keyboard focus, and on touch only on a tap.
- Handoff: size, centre and brightness match, but the shapes do not: this clip's object has no front joint and its middle ring sits differently. The best spin frame, idle frame 2, differs by 31 against 12 for one spin step, so the switch is still a visible cut.
- Playback always draws frame 0 before returning to the spin, even after a stalled screen.
- The footage itself cuts the top cap against its upper edge between video frames 50 and 105; a baked 28 px fade softens it.
