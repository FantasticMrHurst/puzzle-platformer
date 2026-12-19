# Tutorial room transition lab

The tutorial progresses through 0-1, 0-2, 0-2.1, then 0-3. Rooms 0-1 and
0-2 use 3840 px wide tutorial spaces; 0-2.1 is a 2048 px straight corridor
with a shaft at its exit. Rooms 0-1 and 0-2 use a camera pan at their exits.
The corridor and basement are now two labeled sections in one playable scene:
after the 0-2 transition, the party enters 0-2.1, gathers at the shaft exit,
and falls continuously into 0-3. Room 0-3 reuses the Crew Abilities Lab layout
and mechanics below the corridor.

All tutorial rooms use the shared platform camera. It frames the active
character 64 px below center in normal movement and looks down during fast
falls. The two horizontal pans ease into the destination framing, and the
camera follows the crew through the drop from 0-2.1 into the basement.

## Family playtest

Open the [playable tutorial](https://fantasticmrhurst.github.io/puzzle-platformer/?level=tutorial-lab) on a computer. Choose 1 Player with keyboard or controller, or 2 Player with two controllers. The second player joins when Brute appears. The opening controls panel and pause menu are available in the game.

The family build uses Crash Site (0-1), Cavern Village (0-2), the Upper Viaduct connector (0-2.1), The Archive (0-3) and HUB. The three lamps follow Pilot, Brute and Tinkerer from left to right. Dim sockets mark crew who have yet to join. Bring everyone currently in the party into the exit. The Archive card appears before the floor opens so the full fall stays visible. The HUB is the end of this playtest and its future destinations are locked.

### 2026-12-19 playtest build

From main 4ba246a, removed the lab navigation, permanent instructions and debug labels from the tutorial. The [interaction artwork](../src/rendering/InteractionPrompt.ts) pairs a tool icon with the action and keyboard F / controller X when usable. Route hints cover the first drop, wall jumps, Brute's hatch and the Archive landing. The [level cards](../src/ui/LevelCard.ts) fade for 320 ms on each side of a 1.2-second hold. The HUB reuses city art on the existing geometry.

Staged Chromium review covered the ladder, shaft, first passage, Brute's requested wording, hatch, partial and full exit lights, Archive landing, plug and HUB transfer. Moved the hammer instruction above the player marker and removed the older exit counter behind the lamps. Observe how new players discover character switching and the rope on a continuous family run.

## Moonbottom title screen

Choose the tutorial from the lab list to see the [Moonbottom opening](title-screen/README.md).
When the title settles, use Up and Down or the controller stick or D-pad to
choose a mode. Press Enter, Space, or Cross/A to confirm. The ship loses its
access panel and banks toward the planet. Room 0-1 prepares behind the title screen before the choices appear.
The wreck appears for two seconds and cuts directly to Pilot’s opening
dialogue. Cavern artwork loads in the background during Room 0-1 gameplay.

Choose **1 Player** to begin solo or **2 Player** to queue co-op until Brute
and a second controller are available. **Quit** closes a script-opened
window or shows a message in a regular browser tab. Reduced-motion mode
uses a still menu and a short wreck shot. Room shortcuts open directly.

## Brute V2 hammer

In 0-2, select Brute with 2 or a bumper. Tap F or Square while grounded in open space for a floor strike or beside a wall for a sideways strike. Hold the same control next to the weight to grip it. The hatch, pulley barrel and concealed wall break on [hammer contact](ART_ASSET_PIPELINE.md#brute-v2-playback). Stay in place through the windup. Brute finishes the swing while falling through the opened hatch. Staged Chromium tests covered the hatch fall, block grip, rope climb and pulley release. Review the swing timing with a physical pad.

## Ambient particles

The [shared particle layer](../src/rendering/AmbientMotes.ts) follows the Brute V2 hammer study. For each 320 × 180 reference view, about 42 specks drift two pixels right and nine up per second. A repeating transparent texture moves in whole pixel steps behind the action. The world-space layer is shared across cameras and pauses with gameplay. Forests use pollen gold and green, the city uses the original amber and cyan, and the corridor, basement and mechanical labs use blue and violet. Check the brighter forest sky and dark pit separately when adjusting contrast.

## Controls across the tutorial

| Action | Keyboard | PlayStation | Xbox |
| --- | --- | --- | --- |
| Move and climb | A/D and W/S or arrows | Left stick or D-pad | Left stick or D-pad |
| Jump | Space, W or Up | Cross | A |
| Rope, smash, grip or lift console | F | Square | X |
| Grab, place or unplug | F | Square | X |
| Switch character | Q/E or 1–3 | L1/R1 | LB/RB |
| Pause or resume | Esc | Options | Menu |
| Reset current room | R or Reset Room | Pause → Reset Room | Pause → Reset Room |

Hold the ability button to move a heavy object. With Pilot anchored, the
first movement or action retracts the ladder. Press again after it packs.

## Local co-op

Choose **2 Player** on the title screen to assign purple **2P** once Brute
joins and a second standard controller is available. In a solo start, pause
after Brute joins, connect two controllers and check **Two Players**. Resume
to assign 2P to a free character. White **1P** keeps their character and
can also use the keyboard. Uncheck to drop out without resetting the room.
From 0-2.1, either player can use the bumpers to take the idle character.
The labels follow the players. Disconnecting after 2P joins clears the co-op selection.

Either controller can pause. Use the stick, D-pad or arrows to move,
Cross/A or Enter to select, and Circle/B or Esc to resume. Mouse clicks
work too. Reset Room restores the current checkpoint for both players.
Quit Game returns title-screen players to the title and direct lab starts to the lab list.

Stay together for a shared view. Move apart for a diagonal split. The
leftmost player takes the left side at separation. Both views keep their
full height and look ahead when moving. The divider stays put until the
players regroup. Disconnecting one pad returns
control to 1P on the remaining pad and keyboard.

## Hub after 0-3

Gather the full crew in the 0-3 exit, or choose **HUB** in the
lab list (`?level=hub`). Both routes use the same [room data](../src/levels/data/hub.json)
and [door and shop artwork](../src/rendering/Hub.ts). The previous
`?level=tutorial-lab&startRoom=hub` shortcut also works. The 2048 × 1152 blockout uses the
tutorial controls, pause menu and shared or diagonal camera. Reset returns
the crew to the upper-left arrival. This door has no return trigger.

Walk right from arrival to descend. From the ground, climb the roof of
the locked alcove, then the two short steps to the right green bay.
Jump left via the middle shelf to reach the left green bay. The small
return step above it splits the climb to arrival into two 116 px jumps.
The shared shelves allow jumps through their undersides.

The upper-right 1-0 ledge is 202 px above the right bay. Pilot jumps up
and deploys the ladder from its left lip for Brute and Tinkerer. The
lower-right 2-0 door is on the main floor. The blue barrier physically
blocks 3-0 at bottom left. All destinations are placeholders. The red
area reserves the Gardener shop and both green areas are unassigned.
Future stage chains should return to the hub after their last stage.

## Room 0-1 blockout

The A2 Pilot portrait pauses the tutorial on entry. Click or tap Continue, press Enter, release Space or press the bottom face button on a standard controller. Room resets skip the intro. The ladder bubble retains its own four-second timer.

The Fallen Hand passage replaces the decorative threshold. With the rope stowed, entering the existing exit zone on foot starts a short rightward run at normal sprite scale. The foreground cliff hides Pilot before the camera pans to room 0-2. The deck and exit zone keep their authored footprints.

Batch B skins the remaining nine room 0-1 colliders at native size. The recovery shelf has a bright lip, and bronze supports and teal glows mark floating structures. All nine terrain images match their collider footprints and top edges.

Batch A pod revision keeps the original anchor and raises the glass hatch. The separate smoke now sits at world (53, 1053) behind the rear housing. Static preview checked.

Batch A uses the existing moss terrain as its baseline. The 352 × 384 carving replaces the exposed tiled face visually at (768, 896). Broad stone patches break up the starting wall, and foliage connects the statue to the opening landscape. The live build was checked at spawn and after climbing the rope.

The starting floor and ladder plinth use the 32 px `moss-stone.png` tiles over the original colliders. Row one contains four tops then four fills. Row two contains left and right walls, outer corners, inner corners, then plain and vine undersides. Chromium checks covered the floor approach and ladder landing.

The 2048 × 512 midground repeats horizontally and moves at 40% of horizontal and 20% of vertical camera travel. A foliage ridge and continuous hillside share its scroll factors. The hillside fills the space under the roots and extends below the lowest visible part of the room. The 336 × 304 statue and ring appear once between the forest layers, with foliage at the base. A world-space shade crosses the lower stone and fades to near-black below it. It stays below the final-jump and exit view. The support glows render in front of the shade. The carved plinth extends into its foundation and blends into the wide stone patches.

The far forest plate omits the statue and gameplay objects. Room 0-1 displays it at 2× with nearest-neighbor sampling, moving at 15% of horizontal camera travel and 12% of vertical travel. The layer fades during the pan into 0-2. Chromium captures at spawn and after the ladder climb confirmed coverage and readable foreground silhouettes.

Forest revision room-0-1-v2.png replaces the rigid ladder and plane with lashed rungs and a coral and violet pod. Static review only. Check hand contact in motion before adoption.

December 12 forest concept only. At spawn the solo guide puts the floor at screen y=458, landing at y=74 and ladder at x=742. Corrected the generated scale and sprite drift and checked the preview. Live alignment and tile seams remain untested.

The camera normally frames Pilot slightly below center. As Pilot approaches
the first drop after the rope, it eases down to bring the lower floor into
view before takeoff. Faster falls also get a smaller downward adjustment.
The browser smoke test confirmed the lower floor enters view while Pilot is
still on the ledge. The player approved the framing on December 3, 2026.
Room 0-1 is the playtest reference for the rulebook's camera standard.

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
input locks while the camera pans behind a 1.84-second level card. The camera bounds expand for
that pan, then contract to the destination room when it completes. The pan
from 0-1 also eases into 0-2's vertical framing so the view stays smooth when
follow resumes.

## Room 0-2 blockout

### Crew meetings and area music

Keep the active theme playing through the crash and recruitment dialogues. Verify that the pause menu still silences the music separately.

Lineup 1 appears after the city pan and at recruitment in 0-2.1. Advance by button, Enter, Space release or controller confirm. The archive conversation precedes the drop. Focused drop and guide-free shortcuts skip dialogue.

The three supplied MP3s have loop overlaps baked into the area assets. Title Screen uses 1.55 seconds, 0-1 and Hub uses 1.26 seconds and 0-2 and 0-3 uses 3.7 seconds. The opening portion of each track blends into its tail. Use the existing title and Phaser playback transitions. Verify controller input, speaker changes and sound balance during live playback. See the [measured game audio mix](AUDIO_MIX.md) for the current playback gains and volume targets.

Select **Room 0-2 · Cavern Village** in the local playtest menu or open `/?level=tutorial-lab&startRoom=0-2&guide=off`. Omit `guide=off` for controls. Production still begins with Pilot in 0-1. Add `&startAt=basement` on the
development preview to start as Brute beside the pressure switch.

The [city renderer](../src/rendering/TutorialCity.ts) reads the [ordered placements](../src/assets/tutorial/city/placement.json). Both cameras share the freight clock. The 0-2 waterfall panorama renders at 1880 × 1058 with 0.22 scroll on both axes. Its lit cliff homes and bridge share one plane. The old city and columns remain available to later rooms. The pit shading, workshops and terrain stay fixed in world space. The canister is part of the weight image. The flush plate draws at y=1120 and its 12 px trigger starts at 1108. Its check, wire, lights and header follow the signal while the gate follows actual passability. The arch keeps both arrivals lit during the outgoing pan.

The entrance workshop uses its existing world position at full opacity, behind
the playable crew. A six-second loop staggers the standing worker's valve
turn, the kneeling worker's two taps, and the carrier's canister inspection.
Bubbles move inside the cyan tubes. The furnace casts a small flickering glow
and releases a few sparks. The workshop has no collision. The
[frame tool](../tools/art/workshopFrames.mjs) rebuilds the cropped sprite
sheets from the hut artwork using Chromium.

**Integration checks, 2026-12-13.** Preserved all 23 terrain bodies and five device footprints. Staged Chromium checks covered Brute smashing the hatch, pushing the weight, the occupied gate delay, spike recovery, Pilot deploying the rope, Brute climbing out, reset, split views with simulated pads and the corridor handoff. Still play through both wall-jump shafts continuously and check signal readability with physical controllers.

Michael’s 0-2 brief is an inhabited underground city of Brute’s people. Their builders craft natural obsidian into intricate structures and objects, combining simple machines with advanced old technology alongside workshops and bodies of water. Three drafts with Brute explore a canal neighborhood, an obsidian workshop and waterfall terraces. Variant D combines these studies. The name remains open.

Room 0-2 starts at the same y=640 height as the 0-1 exit. It is an enclosed
city with a visible roof and side walls. Pilot starts at the room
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
   jumping challenge without obstructing the push route. Each step rises 32 px. The bookcase uses three 96 × 32 tops and a decorative base with no added collision.
   The [basement storage](../src/rendering/BasementStorage.ts) groups blacksmith tools and empty glassware into work areas. A forge bench
   and apron sit by the low trunk, and a vial rack and tray share the far end. Two fixed crates with
   brass top edges sit on either side of the bookcase. The first
   is 44 px high and starts 328 px past the plate. The second is 58 px high
   and starts 328 px past the last bookcase step, with a clear run to the
   rope. The crates' artwork and collision use the same bounds.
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

The upper viaduct uses the cavern city, purple stone and brass fittings from 0-2. A loaded gondola travels on an inclined cable. Gather the crew beneath the swaying lamp to retract the hatch. The arch, supports and winch are visual elements only. The village darkens under the bridge and reappears through the station glass. Start at `?level=tutorial-lab&startRoom=0-2.1&guide=off` on the development server. In test mode add `&testDrop=1` to stage everyone over the hatch.

On 2026-12-14, both main CI and Pages failed the camera check after #67. The shared tutorial view now compounds the original 12% follow adjustment per 1/60 second using raw frame time, capped at the physics catch-up limit. The change preserves the fall preview, 424 px settled target and landing geometry. The original browser test remains unchanged.

Room 0-2.1 is a short, straight corridor at the same start elevation as 0-2.
It has no traversal obstacles. The exit is centered over the covered drop and
keeps the whole crew inside the 288 px opening between 0-3's original pillars.
Entering this room adds the fully animated Tinkerer to the party. The roster
persists through resets in this room and into 0-3; restarting the whole
tutorial returns the party to Pilot and Brute until 0-2.1 is entered again.

All three characters must be grounded and overlap the exit. On 2026-12-14 a
running approach left Tinkerer standing on the lip after Pilot and Brute fell.
The crew now eases into three spaces across the closed hatch in about a
quarter second, keeping their left-to-right order. One physics step releases
everyone. Both players regain movement and ability control when the whole
crew lands. Reset during the gathering or fall returns to the upper corridor.

**Hatch replay, 2026-12-14.** Running Tinkerer onto the near lip last
previously left Tinkerer upstairs while Pilot and Brute landed. The browser
test now walks the crew from spawn, holds movement and tries jumping
during the drop, checks clearance and matching feet heights, then verifies
all three land on the deck and steering resumes.

The floor cover is removed in the same scene that contains the 0-3 basement, so
the crew and camera continue through the open shaft without a scene handoff
during the fall. The combined world retains its 2400 px height. Keep all
0-2.1 collision geometry at corridor height, with 32 px floor slabs on either
side of the hatch. This preserves the original headroom above both 0-3 landing
pillars. Use the existing main deck as the landing surface and
retain the lab's lower-room spawn points as restart checkpoints after the crew
lands.
The combined scene fixes the reported black-screen handoff without redesigning
0-3. Preserve the original landing pocket: the crew lands wedged between its
two purple pillars, and the Pilot wall-jumps out and deploys the ladder as the
first action. Keep the shaft open through the floor and preserve 0-3's authored
walls and room shell; add no new geometry to the basement as part of the
transition merge. Verify the camera tracks the fall and landing while
preserving the pulley, hidden room, plug puzzle, and elevator.

## Room 0-3 base

**2026-12-14 controls.** Use the same ability button to pick up, drop, connect or unplug. A fresh press is required for each action. The Room 0-3 browser test verified F and a simulated standard controller. Physical pad playtesting remains open.

**Working baseline, 2026-12-02.** The player completed 0-3 with no reported
issues after the 0-2.1 corridor floors were reduced to 32 px slabs. A browser
check also confirmed that the crew lands between the original pillars and
Pilot can wall-jump out to the right ledge. Use this version as the reference
for future edits. Room tuning remains open.

Room 0-3 loads the existing Crew Abilities Lab data and gameplay systems as the
tutorial's final room. It provides Pilot's rope and wall traversal, Brute's
smashable pulley release and counterweight puzzle, and Tinker's plug powered
lift. The open drop aligns with the space between 0-3's original pillars.
Keep the existing
solid wall above and around the service door, but make the moving door panel
only 96 px tall, slightly taller than the 72 px characters. In the Brute
puzzle, a crushable barrel sits on the first platform between the arriving crew
and pressure plate, just beyond the landing-side wall. A fixed pulley hangs
suspended in the air near the pressure plate, with the weight on the rope's
right end. Smashing the barrel releases the weight to fall straight down
under gravity and settle on the deck. The falling weight clears characters
on its way down. Once settled, it stays put when characters walk into it.
Brute grips it with F and moves it onto the plate. The rope slips free of
the pulley, stays tied to the weight, and trails behind it across the floor.
The barrel only releases the counterweight. The service door opens while
Brute stands on the pressure plate or the weight rests on it. Pilot and
Tinkerer are too light to press it, and Brute can press it even while the
barrel is intact.
The layout is offset beneath the 0-2.1 shaft, with the main deck aligned to the
crew's fall. One scene owns the corridor, open shaft, landing space, and
basement mechanisms; the camera follows continuously between the two labeled
sections. Preserve 0-3's existing geometry and mechanics during this
transition-only change, including the two-pillar landing pocket and Pilot's
wall-jump-and-ladder escape. Its normal floor positions remain the restart
checkpoints after the initial drop. Reusing the existing lab systems keeps the
tutorial mechanics aligned with the lab implementation. Its challenge pacing
and geometry remain open to a dedicated playtest and future revision.

Current blockout iteration: extend the tutorial version of 0-3 by 600 px to
the right, lengthen the main deck and lower chamber floor to match, and move the
exit gallery, exit, end wall, and lower-room powered plug puzzle group (signs,
plug, outlet, and decoys) right by the same amount so their spacing stays
consistent. Preserve the 120 px overlap between the main deck and gallery.
Move the service door/header to local x=1600 so the door-to-gallery corridor is
longer while its surrounding wall still reaches the ceiling. Move the service
lift and its call point right by the same 600 px as the exit gallery, keeping
its right edge aligned with the gallery start and its top stop aligned with the
platform height. Move the Brute's barrel 60 px right, raise the fixed pulley
40 px, and separate the released weight from the pressure plate by about 288 px
for a purposeful drag. Keep the hidden room fixed, and do not change the
standalone abilities lab. Treat the new spacing as pending playtest, not a
validated final layout.

For the start-pocket adjustment, move only the right-hand purple pillar 96 px
toward the left pillar. Keep the pillar's size, both floor positions, and the
level bounds unchanged. This reduces the wall-jump span while opening more
clearance between that pillar and the barrel; the pulley machinery and the
rest of the level stay fixed. Confirm the Pilot can alternate wall jumps
through the narrower pocket without trapping the starting crew.

### Room 0-3 station art C.3

Approved direction, 2026-12-14. The skylight looks up into the inhabited cavern of 0-2. Violet spill, flowering vines and brass trim give way to a flooded teal tunnel, an idle train and a dusty archive under broken glass. The pump feeds a single copper run. The hairline crack and chips belong to the breakable cover beside the lower passage.

Room 0-3 uses the original 1× tutorial camera throughout the descent and station. The floral arch, clock, parked train, tracks, gate post and archive stay registered to the deck. The complete glass roof, including ribs and panes, moves with the cavern village at 84% of horizontal camera travel. The flooded tunnel uses the same rate. Inspect the clock chain and sill during a jump. The desk, books and stool share the crew’s plane beside the tanks without adding collision. The desk uses 86% of the source size for detail, with the seat 29 px above the floor. The glazed study uses 82% of its former scale at the original sill height. The elevator runs on two vertical rails with no diagonal brace above the cabin. The counterweight renders at 80 × 84 over its original 64 × 55 body. The rope runs to its lifting eye. A light below the plate shows its state when covered. Check the pulley brace and pressure plate at the landing, the lift at the gallery and the reading room behind the rescue puzzle. The actors, pulley, crate, plate, gate, lift, rescue, sockets and exit still use their live states. The test link `?level=tutorial-lab&testHandoff=0-3&guide=off` hides the large guide and retains interaction prompts. Omit the guide parameter for the control list.

Verified the room overview and normal landing view, then staged Brute beside the wall and checked breaking, walking through and resetting. Check the clue's discoverability during an uninterrupted playthrough.

### Room 0-3 archive and optional rescue

Accepted 2026-12-14 for #29 and #33. Use the archive hall, separate pillar faces, crate, suspended weight, animated service gate, foundation and concealed bedroom. Brute breaks the crate on hammer contact. The existing plate and occupancy checks control the gate. The tutorial lift now runs directly between Ground and Exit.

Ember and the violet ray float independently over four and six seconds. The orange specimen alone has a cracked tank. Brute can break its lower glass with F or Square. The shell stays behind and the violet ray remains in place. The burst already contains Ember for the first 480 ms. Continue the release animation from that point, then run left for 3.6 s. If the bedroom is sealed, alternate sitting and looking up outside. When the wall opens, leap onto the cushion, curl up and flick the tail during sleep. Opening the room first reveals an empty bed and skips the wait. This rescue grants no reward and does not control the lift, pressure plate or exit.

The camera briefly follows the rescue, returns to the crew during the wait and follows the leap when the room opens. Moving or jumping can dismiss the shot while the rescue continues. Pause freezes the simulation. Reset restores the glass and wall. All three crew members entering the upper doorway lights the green arrow, slides the doors apart and starts a one-second hold before the HUB.

Chromium checks used staged player positions with gameplay inputs for both break orders, the plate, reset, pausing, camera interruption, a two-pad round trip and exit without rescue. Next check the pace during a continuous playthrough with physical controllers.

### Room 0-3 visual studies

**Implementation review, 2026-12-14.** The rescue film compresses travel. Keeping the camera on the crew means Ember can run offscreen before reaching the cushion. The current exit starts the HUB on the same tick as full arrival, leaving no time to see the ready frame. Confirm both presentation choices. Keep the tank outside the counterweight release logic and use the live room offset for both entry paths.

**Layered specimens, 2026-12-14.** Archive-Tanks keeps the integrated 113 × 226 footprints and separates the creatures from the water, fixed glass and optional orange crack. After adjusting the ray mask near the hanging vine, all offsets passed the alpha check. The proposed 4 s and 6 s motions loop together in 12 s. The preview is offline. Check pause, rescue handoff and reset during integration.

**F, art pack, 2026-12-14.** The integrated station remains the gameplay baseline. Local `Room-03-F/` adds distinct pillar faces, hall and foundation, a crate skin for the existing barrel, the pulley and gate group, exit, concealed room and orange specimen rescue. The 20-second film stages a wall-first rescue. The waiting still covers the tank-first alternative. The proposed creature waits at x=1830 until the alcove opens, then jumps onto the cushion at (1655,959). Keep this optional and independent of lift power. See the pack README and placement.json.

The staged review caught repeated pillar vents and a gap above the alcove. Distinct bases and the full-height deck fix these. Normalized transparent debris end frames and matched all 71 exported frames to their sheets. No gameplay changes or browser playtest. Next check Brute targeting near the loose plug, both break orders and room reset in Phaser.

**Runtime pass, 2026-12-14 (#29, #33).** From main e4986be, use D for station layout and E for the archive and lift. This supersedes E’s separated clue and port. In room pixels, center the sign at (3330, 846), bank at (3330, 943) and feed at (3541, 918). Round inset faces replace the oval openings without resizing the bank. The side-view plug keeps its 42 × 50 interaction box. Its 42 × 30 art rests 10 px lower. When seated, hide the pins, turn the body a quarter turn and attach the cord under the socket. The wall anchor persists through reset. Power runs along the wire over 0.6 s.

In staged Chromium checks, both approach directions seated at the center, both wrong sockets shocked and held until recovery, and unplugging allowed retry. Green powered the lamp and cable. Reset cleared power. Checked the crew at all three deck heights and rode to Service with two virtual pads. Review the transition from prototype machinery into the archive and try physical controllers next. Recruitment and puzzle rules remain unchanged.

Design review, 2026-12-14. Michael wants a centuries-abandoned underground complex with white metal panels, structural glass, overgrown libraries and shared spaces. Tinkerer and the flower companion keep a few areas running. The meeting is staged here for art review. Recruitment still happens in 0-2.1.

Local reference images in `generated_images/` on the art workstation, in review order

- A, `exec-8995de6e-aa18-4247-9f89-ae5668ce0e75.png`. Terraced book galleries and an ivory lift. Test a failing artificial light source instead of apparent daylight.
- B, `exec-040beb42-bfe8-4da8-b463-30042d07a944.png`. Two specimen cylinders behind the path, field sketches and a steel lift. Keep the rest of the facility empty and test tank brightness against the outlets.
- C, `exec-7351dc32-8e13-4f74-a544-0917bb0f4c4a.png`. Dark commons, a single occupied workbench and a powered lift. A proposed floor light links the seated green connection to the cabin.

- D, `exec-55fe1184-fca9-494f-94a5-1c4631856286.png`. Michael requested A’s galleries, B’s specimens and C’s commons and station. A recessed wall feed replaces C’s floor circuit. The connected cord glows green. Keep the wall port in the artwork. Proposed implementation uses the simulated wire path and isPowered() for the glow. The current anchor is set on pickup, so align it to the port during integration. Check loose, carried, incorrect, powered, unplugged and reset states.

Studies A–D compress the encounter and power puzzle into one view. Michael accepted D and requested more varied architecture and separate lift layers.

- E, `Room-03-E/review/Preview.mp4`. The train and glass rooms replace repeating landings. The staged film cuts from plug carry to side boarding, then cycles all three stops. Corrected a preview anchor error that put boots below the deck. Verified the PNG sizes and glass alpha, reviewed stills and checked the ZIP. No layout change or playtest. See `Room-03-E/placement.json` for proposed offsets. Review the truss fade at Service, wall port alignment and two-controller boarding before adopting the art.

The hanging clock is about 14% smaller at its lower chain link. A beveled
steel end cap marks the main deck drop beside the lift. Each step in the
end profile shares its dimensions with the corresponding solid body.
The trim turns back into a bolted plate on the beam. The exit gallery
has a beveled lift-side corner below its walking surface.

### Room 0-3 lift console

The lift carries a 68 × 84 px computer cabinet in the middle of its 240 px
deck. The cabinet travels with the platform and riders can walk past it. The
round lamp stays red until Tinkerer connects the gray plug to the green
outlet. The lamp pulses green once and stays green while that outlet remains
connected. The lift also shows its power or destination in text.

Pilot can deploy the rope at the main deck edge so Tinkerer can return from
the power chamber. After the crew boards, Tinkerer presses F or controller
Square within 48 px of the cabinet center to go directly from Ground to Exit
or back down. The standalone abilities lab retains Service. The tutorial uses the cabinet as its only lift control.
Bring the crew aboard before leaving Ground, and keep Tinkerer aboard until
the rest disembark. R resets the plug, lamp, and platform.

Related issue [Tinkerer lift reconfiguration](https://github.com/FantasticMrHurst/puzzle-platformer/issues/33).

### Room 0-3 power chamber

A chalkboard replaces the three signs. Its diagram shows a yellow square
plus a blue square equals a yellow lightning bolt. The same bolt appears on
the lift console. Players can infer green from the two colors on the left
and use the bolt to connect the clue with lift power.

The gray plug starts on the open floor about 100 px left of the desk. Its
carried shell measures roughly 53 × 38 px and fits the round recess in
each outlet. The connect prompt appears when the tip is within 24 px
horizontally and the plug center is within 30 px vertically of an outlet.
The three sockets sit 100 px apart. Red and purple trigger an immediate shock as the
plug seats. Tinkerer holds a slightly lifted, tilted pose as a jagged yellow
corona pulses from above his helmet to below his boots.
The prototype locks his movement and interactions for five seconds. Players
can switch crew during the reaction. After recovery, press F, PlayStation Square or Xbox X beside the plug to unplug it and try another outlet. Green supplies
power to the console for as long as the plug stays connected.

Related issue [Tinkerer power](https://github.com/FantasticMrHurst/puzzle-platformer/issues/29).
