# Tutorial room transition lab

The tutorial prototype progresses through 0-1, 0-2, 0-2.1, then 0-3. Rooms
0-1 and 0-2 use 3840 px wide tutorial spaces; transition room 0-2.1 is a
2048 px straight corridor with a shaft at its exit. Rooms 0-1 and 0-2 use a
camera pan at their exits. At the end of 0-2.1, the camera follows the crew
down through the shaft into 0-3. Room 0-3 reuses the Crew Abilities Lab scene
and its authored layout and mechanics, positioned below the shaft.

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

## Room 0-2 blockout

Room 0-2 starts at the same y=640 height as the 0-1 exit. It is an enclosed
grid blockout with a visible roof and side walls. Pilot starts at the room
entrance and Brute stands just ahead of him, with a clear approach to the
cracked floor. Switch with `1`/`2` or `Q`/`E`.

1. Brute advances to find and smash the cracked floor with `F`. The 96 px
   hatch is shifted 64 px right of the pit's left wall, so it opens over clear
   pit floor rather than directly above the wall. Pilot can hop over it to
   reach the bridge.
2. The pit contains the heavy block and pressure plate, placed well inside the
   floor area. Only the block activates the plate; Brute holds `F` beside it
   and pushes it onto the target. A small optional three-step rise sits around
   the midpoint between the plate and right pit wall, giving Brute a short
   jumping challenge without obstructing the push route. Each step rises 32 px.
3. The plate opens a 96 px tall door at the end of the bridge. The door panel
   spans only the character-height opening at the floor. A fixed wall continues
   from its top to the roof, so Pilot cannot jump over the closed door. The
   door panel does not extend into the pit.
4. Beyond the door, Pilot crosses a higher jump maze. He wall-jumps up a
   320 px shaft to a top shelf, drops to a lower rest platform, then wall-jumps
   up a second shaft of the same height. From the upper landing, Pilot makes
   one jump to a small floating platform above the spike floor, then jumps to
   the rope ledge. There are no extra recovery platforms in this spike section;
   touching the spikes returns Pilot to the jump-area entrance while preserving
   the solved pressure-plate puzzle.
5. At the far edge, Pilot lowers the rope through the 80 px opening. Brute
   walks across the pit, climbs out, and crosses the gap to the exit deck. Its
   left edge aligns with the top of the pit's right wall. Both crew members
   must enter the exit together.

This revision gives 0-2 distinct challenge groups: smash and drop, push the
weight, pass the opened door, climb/drop/climb through two equal wall-jump
shafts, then make a committed jump to one small platform over spikes before
using the rope to rescue Brute. The room stays at the shared lab height; its
vertical complexity comes from the raised route within the enclosed space.
The platform reach and spike reset are hypotheses until play-tested, as is
whether the continuous pit offers an unintended route around the door before
it opens.

## Room 0-2.1 transition blockout

Room 0-2.1 is a short, straight corridor at the same start elevation as 0-2.
It has no traversal obstacles. The exit is centered over a 448 px covered
shaft, with enough room for Pilot, Brute, and Tinkerer to stand together.
Entering this room adds the fully animated Tinkerer to the party. The roster
persists through resets in this room and into 0-3; restarting the whole
tutorial returns the party to Pilot and Brute until 0-2.1 is entered again.

All three characters must overlap the exit before the cover disappears. They
are aligned with the lab's authored start positions, then fall through the
walled shaft using their normal airborne animations. The camera follows the
fall continuously. The lab's main deck sits below the shaft; the scene handoff
preserves the camera position and crew coordinates so they continue falling
into the lab and land at its start positions without a camera pan or reset.

## Room 0-3 base

Room 0-3 loads the existing Crew Abilities Lab data and gameplay systems as the
tutorial's final room. It provides Pilot's rope and wall traversal, Brute's
smashable pulley release and counterweight puzzle, and Tinker's plug powered
lift. The room continues below 0-2.1 without a second roof, leaving open vertical
space above the arriving crew. Keep the left boundary and door pillar; the
door pillar still rises to the top of the room. In the Brute puzzle, a crushable
barrel sits on the first platform between the arriving crew and the pressure
plate, just beyond the landing-side wall. A fixed pulley hangs suspended in the
air near the pressure plate, with the weight on the rope's right end. Smashing
the barrel releases the rope and lets the weight fall under gravity onto the
deck close to, but not centered on, the pressure plate. Brute must grip and move
the weight onto the plate. The weight can be pushed or pulled across the room's
connected floors; it is not dropped onto the plate or snapped to a limited travel
range. The rest of the lab's routes and mechanisms are preserved.
The layout is offset beneath the 0-2.1 shaft, with the main deck aligned to the
crew's fall. The scene handoff translates the lab geometry and mechanisms while
preserving the camera scroll; its normal floor positions remain the restart
checkpoints. Reusing the existing scene keeps tutorial mechanics aligned with
the lab implementation while the room receives its tutorial label. Its
challenge pacing and geometry remain open to a dedicated playtest and future
revision.
