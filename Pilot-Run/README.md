# Pilot E • Run pass 1

Compare.gif pairs the original Pilot on the left with Pilot E on the right. Both use the same frame index and the default 160 px cycle at 320 px/s. GIF delays approximate 62.5 ms per pose. Ground ticks move 20 px per pose. Pilot.gif isolates the new cycle. Poses.png shows the two alternating steps.

Use the eight right-facing PNGs in frames or Pilot-Run.png with Pilot-Run.json. Draw nearest-neighbor at native 96 × 112 with feet at (48,96). Use travel distance for playback. Only the helmet and head reuse the v1.1 idle pixels. The limbs and suit use new pixel shapes and individually keyed joint positions. Run node Pilot-Run/run.cjs from the project to rebuild the PNGs.

The lowest opaque pixel is row 95 for contact, compression and toe-off, and row 91 in flight. Check the back knee, forearm passing the chest and toe slide at different speeds in play before accepting. No game files replaced.
