# Tutorial room transition lab

The tutorial prototype has three connected rooms labeled 0-1, 0-2, and 0-3.
Each room is 3840 × 1440. The active room stays within the camera bounds until
Pilot reaches its exit, which starts a camera pan to the next room. Rooms 0-2
and 0-3 remain simple transition placeholders.

## Room 0-1 blockout

Room 0-1 uses the same 64 px grid and colored rectangular formations as the
other movement labs. The route teaches Pilot’s tools in sequence:

1. Cross the widened starting floor to the first high ledge and climb the
   waiting rope ladder with `W` or Up. The jump is too short to clear it. Stow
   the rope with `F` at the top.
2. Drop through the clear shaft beside the starter ledge, catch the vertical
   block with a wall slide, then pass underneath it to the lower floor. The
   floor is continuous below the shaft.
3. Jump up across the first gap. A small recovery platform sits below it.
4. Enter the base of the two-beam shaft, then alternate wall jumps between the
   beams to climb to the upper shelf. The shaft floor provides a safe retry.
5. Make two more rising jumps to reach the 0-1 exit. Only the first gap has a
   recovery shelf; the final jumps have no recovery ledges.

Movement controls are `A`/`D` or the arrow keys; jump with `W`, Up, or Space.
Use `W`/Up while on the starter rope to climb and `F` to stow it. Falling out of
a room resets Pilot there; press `R` to restart the tutorial.

The layout follows a teach, practice, then combine rhythm: introduce ladder
and wall slide in isolated low-risk spots, then ask for the wall jump in a
clear shaft. It applies general platformer level-design research about making
mechanics legible through space and grouping challenges into readable
sequences; this is guidance, not a copied layout.

Use [Platforming level design](./PLATFORMING_LEVEL_DESIGN.md) as the shared
reference for spacing, flow, and difficulty progression in future levels.

## Transition rules

Only the active room is within the camera bounds during play. On exit, player
input locks while the camera pans for 1.2 seconds. The camera bounds expand for
that pan, then contract to the destination room when it completes.
