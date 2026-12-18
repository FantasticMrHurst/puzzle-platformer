# Cast idle v1.1 movement study

Open Review.html offline. Select a character and action, slow playback or step with the arrows. The crew sequence demonstrates the companion state changes on a compressed stage. It is not a physical travel or foot-slip test. Individual clips loop for inspection, including one-shot actions.

The four PNG sheets have eight columns of 160 × 144 cells. Foot origin is (76,126). clips.json gives zero-based row-major start, count and nominal milliseconds per cell. Use simulation height for jumps, hold the fall or wall contact until the contact changes, reverse climb for descent and play impacts once. Slam contact is index 8 within each strike. The wider canvas accommodates the hammer. Do not use its size for collisions.

The sidekick starts seated. Use launch once on motion, hover while following, settle after catching up, then idle. The demo waits 220 ms before following. Legs are fully inside the shell during hover. timing.js supplies only demo timing.

## Review

Pilot E, Brute M and Tinkerer F use the supplied Cast-idle-v1.1 originals. First cells reproduce the original images at offset (28,30). Moving poses use articulated pixel parts. The sidekick comes from the previous study. Run node Cast-Motion/build.cjs then node Cast-Motion/check.cjs from the project root. Review.html and Run.gif are snapshots.

Reviewed sheet poses and sampled the run. Separated boots, adjusted hammer reach and checked idle pixels. audit.txt lists character, clip, cell count, top and bottom opaque rows, largest adjacent silhouette change and end-to-start change as rounded percentages of combined area. Zero can indicate a held pose. All cells have hard alpha, nonempty art and clear outer borders. A large wrap change is expected for one-shot actions. These metrics cannot judge acting or controller feel.

Check grip alignment, hammer overlap during the lift, side-facing climb poses, wall transitions, actual foot travel and rapid companion reversals in-engine before replacing playable art. Ladder deployment shows the gesture only. The environment provides the ladder.
