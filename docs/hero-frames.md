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
- Size: 33 grid plus 48 idle frames fit `maxDecodedBytes` up to 680 px; the 640 px crop sets 640 px frames and a 640 px poster.

## Sharpness and tone

- The tone is baked in, so the page applies no live filter: the black point drops the clip's blue haze below the page colour and the white point dims the core. Frames are composited with `mix-blend-mode: lighten`; the CSS mask is opaque to 88 percent of the radius (the whole object) and only fades the floor reflection and the frame edge.
- The object is about 468x530 px in the source, so 640 px frames are already native. At 560 CSS px on a 2x screen they are upscaled 1.75 times; sharper than that needs a higher resolution clip.
- Quality 92 with sharp YUV makes `public/hero/` about 3.4 MB (about 2.0 MB at quality 80). With the grid, 81 frames at 640 px are 133 MB of the 150 MB budget. Until the first drag or hover only the 48 idle frames are decoded; because the canvas follows pixel ratios up to 3, a 3x phone decodes them at 640 px (79 MB) instead of about 510 px (50 MB).

## Known limits

- The grid has no pitch axis (`gridPitch: 1`); vertical pointer movement is ignored. Idle frames sit on the centre pitch row, so a future grid with pitch rows would need an eased return before idling.
- Regenerating adds about 3.4 MB of binaries to history each time.

## Explosion

`scripts/extract-hero-explosion.sh /path/to/Object_explodes_into_component_p*501fdf9e.mp4` writes `public/hero/burst/` and `public/hero/explosion.json`. Reassembly is the same frames played backwards.

- Frames: 48 samples of video frames 12-128. The first 12 barely move; the side parts are widest at frames 124-128 and drift back inward afterwards.
- Registration: each frame is cut from the footage around `CENTRE_X`/`CENTRE_Y` at `SCALE`, so frame 0 draws the assembled core within 1 px of the spin frames. `.core-burst` in `globals.css` is 105% of the stage, matching 672 against the 640 spin frames; a test ties the two together.
- Size: 672x672, 1.34 MB to download, 87 MB decoded (budget `maxExplosionBytes`, 90 MB). Frames load on the first mouse hover or keyboard focus, and on touch only on a tap.
- Zoom: baked into the frames with a smoothstep, from 1.0 at frame 0 to `END_ZOOM` (0.58) at full spread, so the widest parts fit down to a 320 px screen and the core is full size at both handoffs. The stylesheet never scales the core.
- Handoff: size, centre and brightness match, but the shapes do not: this clip's object has no front joint and its middle ring sits differently. The best spin frame, idle frame 2, differs by 31 against 12 for one spin step, so the blend shows the front joint dissolving.
- Blend: at both handoffs the spin holds on its frame and cross-fades with explosion frame 0 for `heroBurst.blendSeconds` (0.2 s), added together on the spin canvas so brightness does not dip. A brief cyan flash was compared and rejected as a pale haze. Nothing else is ever blended.
- Each playback step is at most one frame long, so a stuttering screen slows the burst instead of skipping a frame or a blend.
- Mask: the first frames carry the spin canvas's circular mask, opening up as the parts separate, so the glow under the core does not appear at the switch.
- The footage itself cuts the top cap against its upper edge between video frames 50 and 105; a baked 28 px fade softens it.
