# Lineup 1 movement study

Open Review.html offline. Select a character and action, slow playback or step with the arrows. The crew sequence demonstrates the companion state changes on a compressed stage. It is not a physical travel or foot-slip test. Individual clips loop for inspection, including one-shot actions.

The four PNG sheets have eight columns of 160 × 144 cells. Foot origin is (76,126). clips.json gives zero-based row-major start, count and nominal milliseconds per cell. Use simulation height for jumps, hold the fall or wall contact until the contact changes, reverse climb for descent and play impacts once. Slam contact is index 8 within each strike. The wider canvas accommodates the hammer. Do not use its size for collisions.

The sidekick starts seated. Use launch once on motion, hover while following, settle after catching up, then idle. The demo waits 220 ms before following. Legs are fully inside the shell during hover. timing.js supplies only demo timing.

## Review

Based on the Lineup 1 dialogue art and new articulated pixel bodies. The original Cast-sprites-v1.2.zip could not be downloaded. Compare the proportions and palette against those originals before adoption. Game code and existing atlases are unchanged. To regenerate the sheets run node Lineup-Motion/build.cjs from the project with Lineup-Dialogue present. The embedded review is a snapshot.

Reviewed sheet poses and sampled the run. Adjusted the ninja arm separation, foot baseline, hammer contact and jump spacing. audit.txt lists character, clip, cell count, top and bottom opaque rows, largest adjacent silhouette change and end-to-start change as rounded percentages of combined area. Zero can indicate a held pose. All cells have hard alpha, nonempty art and clear outer borders. A large wrap change is expected for one-shot actions. These metrics cannot judge acting or controller feel.

Check grip alignment, hammer overlap during the lift, rear climbing detail, wall transitions, actual foot travel and rapid companion reversals in-engine before replacing playable art. Ladder deployment shows the gesture only. The environment provides the ladder.
