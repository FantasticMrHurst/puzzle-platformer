# Level Design Rulebook

This is the shared, evolving guide for planning, building, and learning from
levels in this game. Read it at the start of every project session. Use the linked
movement and playtest documents when the work depends on their details.

These principles guide decisions; they are not substitutes for testing. Keep
observations, hypotheses, and validated lessons distinct so one playtest does
not become an unsupported universal rule.

This is a working design aid for the assistant and the team, not a rigid
formula. Follow the players' explicit goals, use judgment when the rules do not
fit, and propose a harder or more interesting option when it serves the level.

## Start-of-work review

Discuss the direction with Michael before choosing names, themes, or visual motifs or beginning production. Wait for agreement unless he has clearly delegated the decision. See [working agreements](../AGENTS.md#working-agreements).

Every work session starts with this rulebook and the newest
[session handoff](./SESSION_HANDOFF.md), including art, code, tests, and
documentation work. After opening or syncing the branch, read both and
confirm the baseline or open issue relevant to the session. This applies
to both project owners and coding agents.

Immediately before creating or revising art, reopen the [game art review](#game-art-review), even if the session began with code. Use the copy on the working branch. Repeat the review when changing art tasks or starting a revision after feedback.

Before changing a character, review the [shared character rule](#character-changes-apply-across-the-game). For sound or movement, also review [character autonomy](#character-autonomy-in-sound-and-movement) for each affected character.

Before sketching or editing a level:

1. Read this rulebook, the level's current notes, and relevant playtest notes.
   Identify the last accepted baseline and the parts of it the new work must
   preserve.
   Use rooms 0-1 and 0-2 as accepted references for spacing, flow, and
   challenge structure, not as layouts to copy.
2. Review the relevant character movement profiles and abilities. Separate
   verified mechanics from intended future mechanics.
3. Describe the intended route, any deliberate alternate routes, each
   character's job, and what the player should understand or feel at the end.
4. Draw the room boundaries, entrances, exits, gates, and challenge beats
   before placing detailed platforms. Try likely bypasses on paper.

The GitHub **Level design session** issue form records this review for
level work. Confirm the review in the session chat when starting outside
GitHub. Use the current files on the working branch at each kickoff.

## Keyboard and controller support

Every new room and gameplay mechanic must be playable from start to finish
with keyboard alone and with a standard-mapped controller alone. Route both
through the same gameplay actions. Provide prompts for both control schemes.
Check taps, holds, releases, character switching, resets, and room transitions.
Show keyboard bindings and Xbox button names in separate columns on the opening guide.
Require a fresh confirmation at each screen, including when a player holds the
controller confirm button through a cinematic cut.
Verify a held ability cannot trigger the next character's action. Check
keyboard fallback after disconnecting the controller. Record which checks
used a simulated gamepad and which used physical hardware.

Use the shared ability button for contextual interactions such as plugs and lift consoles. One press should trigger only one action, even when interaction ranges overlap.

### Local co-op in the tutorial

- Honor the explicit solo or co-op title choice. Assign a pending 2P when
  a second controller and playable character are available. Either pad's Options/Menu button
  or Esc pauses the whole simulation with one overlay across both views.
  Keep menu confirmation from triggering an in-game jump on resume.
- Enable Two Players only with two pads and a free character. Preserve
  the choice through room changes. Drop out on uncheck or disconnect,
  keeping 1P's character and puzzle progress. Keep Reset Room separate.

- Preserve solo solutions. Test simultaneous movement and abilities with
  two controllers as soon as two characters are playable. Reserve each
  partner's character during switching. Keep white 1P and purple 2P labels
  attached to their current characters, including during the shaft fall.
- Frame nearby players together. On separation use full-height views with
  a diagonal divider. Assign sides by horizontal position and give the
  lower player more space at the bottom. Hold these choices until reunion
  so jumps never flip the views. Lead movement and show landing space.
  Ease both cameras from the same continuous image and merge at a closer
  distance than the split threshold to avoid flicker near the boundary.
- Check vertical separation in the 0-2 pit and horizontal separation in
  the corridor. Verify regrouping, shared resets, disconnects, the idle
  third character, ladder ownership and the full-party exit requirement.
- Test pause mid-jump and during a split. Confirm the simulation freezes,
  Resume preserves positions, Reset Room restores the current checkpoint,
  and Quit Game returns to the title for a full run and to the labs for shortcuts. Try both controllers and Esc.
  See the [tutorial controls](./TUTORIAL_LAB.md#local-co-op).

### Character dialogue

Keep speech bubbles attached to the speaker as they move. Use a white
fill, black outline and black text. Keep the line, its trigger and its
duration independently adjustable. For wording edits, preserve the other
two and check readability in motion. In 0-1 the Pilot says “I should take
this” at the top of the ladder. That line lasts four seconds. The crash dialogue uses the [Pilot portrait](TUTORIAL_LAB.md#room-0-1-blockout) and waits for Continue. Consume Space through release to prevent a jump.

## Movement and collision

- Design for the movement that exists in the game. Check acceleration,
  deceleration, air control, jump impulse and cut, gravity, fall speed, coyote
  time, jump buffering, and wall-jump behavior for the relevant character.
- Treat quick calculations as estimates. For a simple ballistic jump,
  approximate maximum rise as `jumpSpeed² / (2 × gravity)` and same-height
  airtime as `2 × jumpSpeed / gravity`. Actual reach changes with variable jump
  height, acceleration, air control, collision shape, and wall contact. Verify
  important jumps in the running game and record the result.
- Leave a comfortable margin around required jumps and landings. Do not make
  success depend on a perfect launch frame or maximum jump hold unless that
  precision is the intended lesson.
- The game uses smooth character motion with rectangular collision bodies.
  Grid-sized blockout geometry is a visual and authoring aid; it does not snap
  movement to tiles. Check the actual collision bounds and openings, not only
  the drawn sprite or grid.
- Use forgiving mechanics such as coyote time and jump buffering to support
  responsive movement, not to excuse unclear or unnecessarily tight layout.

For implementation details, see [Movement Controller](./MOVEMENT_CONTROLLER.md)
and [Physics Integration](./PHYSICS_INTEGRATION.md).

### Character changes apply across the game

Implement major character changes in the shared character system so they
follow the character through every room, checkpoint, shortcut, and play lab.
This includes movement, abilities, animation, and action sounds. A room or
instance may override that behavior when the design explicitly calls for
one. Verify shared changes in more than one scene and include any affected
alternate entry points.

### Character autonomy in sound and movement

At the start of any sound or movement change, assess the character on their
own terms. Review their anatomy, mass, equipment, footwear, abilities, and
current movement profile. Identify which part of the character makes contact,
what surface it touches, and how much force the action carries. Use that
assessment for timing, animation, movement feel, and sound selection.

- **Pilot** is a human in a spacesuit. A cushioned suit boot gives the landing a
  soft sole contact with a little scuff. Account for suit weight and mobility
  when tuning starts, stops, and air control.
- **Brute** is a large alien in cloth shoes. His mass gives the landing a low,
  muffled thud. Use his ground contact and weight transfer to sell that mass
  during jumps, stops, and pushes.
- **Tinkerer** has a heavy metal body. A damped metal clink with a short decay
  marks his landing. Account for his weight and mechanical construction when
  tuning balance, contact, and recovery.

Compare the crew on the same surface with the same action, then verify each
character in the actual room mix and traversal route. Check that frequent
cues stay audible under music at default settings, including on ordinary
jumps. Keep them subtle and easy to tell apart by material. Check that movement timing still
fits the character's role and the room's required jumps.

### Current crew reference

Check the source of truth before each level; these abilities and profiles may
change. Current prototype intent:

- **Pilot:** high jump, wall cling/slide/jump, and rope ladder. Strong at
  vertical traversal and crossing the Brute's barriers.
- **Brute:** lower jump, smash breakable terrain, and push heavy objects. Use
  terrain strength and object weight to make routes that require his abilities.
- **Tinkerer:** route power and reconfigure machines. Build device puzzles
  around a clear input, state change, and visible result.

Do not assume a label or color makes a challenge character-specific. Check the
actual collision and movement envelope for every crew member who could reach
it.

When Pilot throws a rope ladder, his position is the anchor. Switch to another
crew member to use the ladder. Pilot's first fresh move or action input only
requests retraction. Once the rope is packed, press the desired control again.
Test held inputs across that boundary so a long press cannot move him by
accident. The pre-placed starter ladder can be climbed before it is stowed.

## Route shape and rhythm

### Building from a room sketch

Start with the team's rough sketch when one is available. Trace the
platforms, label the doors and distinguish solid barriers from background
spaces. Confirm ambiguous destinations before fixing the layout. Use
the drawing for relative positions and the crew's tested movement for
distances. Compare a full-room preview with the sketch, then test jumps
in both directions at normal camera scale. Preserve the areas the player
likes when adjusting a single gap.

For a room that needs repeated playtests, give it a stable lab link and
use the same room definition for normal progression. Check both routes,
including who must reach the previous exit and where reset places the crew.

### Traversal and pacing

- Give every platform, gap, wall, drop, bridge, switch, and recovery area a
  clear purpose. Remove empty travel and hazards that do not teach, test, or
  support the route.
- Build readable challenge beats with a beginning, action, landing or result,
  and a place to regain attention. Connect demanding beats with safe ground or
  another intentional rest.
- For a new mechanic, aim for **teach, develop, combine or twist, payoff**:
  introduce it in a low-risk situation, let the player practice, combine it
  with a familiar skill, then reward or conclude the sequence.
- Increase one main demand at a time where possible: distance, height, timing,
  precision, or the number of mechanics to combine.
- Use recovery space deliberately. A recovery ledge can reduce the cost of a
  useful experiment, but adding one under every jump can flatten the rhythm.
- Make routes respect character abilities. If a path is intended for one
  character, verify that the others cannot bypass it with their actual
  movement. Communicate the intended character and purpose through the route.
- Treat a room as connected challenge groups, not as a pile of obstacles.
  Give each group a readable entry, action, result, and exit; use a safe pause
  when the player needs time to reorient or plan. Groups can vary in size and
  can connect into a longer sequence when the rhythm supports it.
- Make every room distinct in its main mechanic, route shape, or challenge
  rhythm. Reuse principles the team likes, but do not make progression mean
  only longer gaps, taller versions of the same wall, or more platforms.
  Challenge players with a new combination or a more demanding use of an
  established ability, and give the room a clear identity.
- Allow deliberate vertical and horizontal movement, loops, and branches when
  they clarify the challenge or reward exploration. Mark where a branch joins
  the main route and what the player gains or risks. Complexity should come
  from meaningful choices and skill use, not unexplained gaps or clutter.
- A difficulty rise can be a noticeable step, not only a smooth ramp, when the
  player has learned the skill, the challenge is readable, and retry cost is
  fair. For a tutorial, prefer shorter steps that teach before combining.

## World connectivity and movement-fit planning

Metroidvania references inform the campaign-scale map as well as the shape of
individual rooms. Do not confuse the two scales: our early tutorial rooms are
deliberately linear and teach the crew, while later regions can use more
interconnected routes, ability gates, returns, and shortcuts.

- Sketch a world graph before detailed room geometry. Mark entrances, exits,
  locked routes, loops, shortcuts, and where a newly acquired ability makes a
  previously seen obstacle passable. A connection should be deliberate and
  remain understandable after a return visit.
- Show a useful landmark or a glimpse of a blocked route before or near the
  gate when camera and room framing allow. Use consistent visual language to
  distinguish a character-ability gate, a puzzle-state gate, a one-way drop,
  and a route that is merely optional.
- When a new ability opens an old route, make the changed affordance obvious
  and rewarding. Use landmarks, room silhouettes, signs, maps, or a clear
  return path so backtracking tests recognition rather than memory alone.
- Do not make every passage a lock or every obstacle a gate. Keep navigable
  space between major decisions; alternate traversal, puzzle, discovery, and
  recovery beats. A compact linear sequence can be the right design for a
  tutorial or a focused challenge room.
- Keep optional secrets optional. They can reward curiosity and system
  knowledge, but the critical route must not depend on an invisible entrance,
  an unexplained trick, or an object behavior the player has not learned.

Before placing platforms, derive the movement envelope from current controller
code/configuration and test it in the running build. Record at least the
character collision size; short-press and full-press jump height; practical
horizontal reach at a walking start and a running start; wall-jump direction,
separation, and repeatability; and fall/recovery behavior. Use estimates to
draft, then verify the actual launch and landing positions. Do not reuse a
single character's envelope for the whole crew.

- Leave launch room for acceleration and a clear landing surface with margin.
  If a character can change jump height or horizontal speed in the air, check
  the intended jump from both a conservative and a generous input.
- For a wall-jump maze, set beam spacing and height from the actual wall-jump
  impulse, cling duration, and collision box. Confirm the player has room to
  contact, push off, cross, and contact the opposite wall repeatedly. Test the
  tallest required climb and each transition out of the shaft.
- Use the grid to keep blockout geometry aligned and easy to edit, not as a
  proxy for reachability. The game moves smoothly; collision boundaries and
  playable movement envelopes decide whether a jump works.
- When one area needs more room, change only the intended area and explicitly
  preserve adjacent tested geometry. If the whole level must grow, move or
  extend connected pieces as a coherent group, then check every seam, height,
  transition, camera limit, and important jump again. This guards against the
  0-3 pulley-space edit displacing the nearby wall-jump start or elevator.
- Recheck capability gates with every character after edits. Body size, jump
  range, wall behavior, and interaction reach can make an unintended bypass
  appear even when the drawn shape looks unchanged.

## Game art review

**Read this section immediately before each art pass.** It covers sketches, prompts, generated images, paintovers, sprites, animation, lighting and changes to how art is rendered. Use it for both contributors and every coding agent. The [asset pipeline](ART_ASSET_PIPELINE.md) covers production details.

### Before making art

1. Open the latest approved image and the current playable view side by side. Check the adjoining room, the player's latest feedback and the relevant [learning log](#learning-log) entries. Identify what was approved and what needs to change.
2. Write one short note in the session chat or issue covering **keep**, **change** and **verify**. Example for C.3 — Keep the clock, floral arch, deck and 1× camera. Move the glass roof and its ribs with the distant village. Walk both directions and check that the clock stays attached to the arch.
3. Mark the crew’s standing height, walkable edges, openings, contact points and moving parts on a reference view. For unfamiliar architecture or machinery, inspect a real example and trace how it works before drawing it. Resolve uncertain placement with a small study first.

### Background art and playable surfaces

| Layer | What belongs here | Check in motion |
| --- | --- | --- |
| Playable foreground | Crew, platforms, moving devices, switches, pickups, breakable surfaces and crew-scale props like the desk | Feet meet decks, hands meet grips and plugs meet socket centers. Use the live collision and interaction bounds after any room offsets. |
| Fixed surroundings | Walls, floral arch, attached clock and vines, pulley mount, parked train and tracks | Walk past them. The attachments must stay aligned with their supports. Animate only parts with a reason to move. |
| Distant scenery | Complete glass ceiling with its grid, ribs and cavern village, flooded tunnel | Pan in both directions. Move the distant view more slowly and clip it behind fixed openings. Keep one continuous view across adjacent panes. |

Give each object one layer. Trace the entire silhouette at both camera limits and at jump height. Remove any baked-in copy showing through the mask. A noninteractive prop can share the crew’s plane. Check its seat against knee height, its worktop against the waist and its feet against the floor.

Judge scale with the crew in the running game. Keep the standard **1× player camera** and approved platform placements unless a change is explicitly requested. If scenery crowds the player, adjust that scenery’s size, distance, contrast or framing. Preserve proportions. Check at normal zoom before judging a full-room overview.

### Composition and construction

- **Give the room an identity.** Name the landmark and the next action. Place the landmark once, outside repeating textures. Leave quiet space around it. Scan the whole room for copied silhouettes, identical plant clusters, evenly spaced damage and conspicuous tile seams. A regular row of fasteners can make sense. The same broken pipe or repair every few steps needs another pass.
- **Follow the supports.** Trace weight to the ground. In C.3 the pulley axle hangs from a bracket braced against a post on the deck. Trace cables to anchors, pipes through fittings to equipment and floor spans to bearings. Check junctions at full size for floating ends, lines that merge or cross without depth, braces through glass and moving parts that hit solid objects.
- **Connect neighboring rooms.** Carry a material, technology, color or distant landmark between them. In [0-2.1](TUTORIAL_LAB.md#room-0-21-transition-blockout) the lit cavern village remains visible through the station roof. Violet light and growth enter from the left and recede toward the dusty archive. Let moisture, light, age and use explain where things grow, break or wear away.
- **Give light a source.** Show what casts each glow and where it lands. Use dust, webs and damaged glazing to show abandonment. Keep distant silhouettes quieter than the crew and usable surfaces. Ambient light must leave powered and unpowered states distinguishable, even with color muted.
- **Keep drop edges readable.** Set bevels and support plates below the live walking surface. Use the same profile for the visible edge and the solid bodies beneath it. Test the walk off and steer into the cutaway before reaching the lower floor. End trim at a plate, joint or other visible attachment.
- **Show cause and effect.** Keep interactive art separate from the background. Align a subtle secret clue with the actual break point and remove it when opened. Show the difference between a seated plug and a powered circuit. Give motion a physical driver, such as a wheel turning with cable travel. Check character silhouettes, foot planting, hand contact and moving joints at sprite scale. Align visible feet and wood with the floor, ignoring transparent padding or trailing leaves. Check grip and pull poses together. Keep a plate’s signal visible under its load.

### Before accepting art

- Keep a cinematic's final shot visible until the next scene can present its opening frame. Confirm that menu input activates at the intended beat and releases before gameplay.
- When the opening room's music starts on a cinematic cut, load it before the cut and keep the same playback through dialogue and into gameplay. Check for a silent gap, a restart, or overlapping music at the handoff.

- Compare the proposal with the approved baseline. Keep studies separate from live assets until the direction is approved. Preserve unrelated work when revising a single detail.
- Walk the route in both directions. Inspect entry, jumps, the middle of a transition, landing and exit. Test camera limits and split views for gaps, sliding supports, duplicated scenery and occluded action. Check prompts with the guide visible and hidden.
- Exercise relevant states, including idle, moving, activated, broken, paused and reset. Check that scenery never suggests a false ledge or hides a usable route. For animation or parallax, review movement as well as stills.
- Attach or link representative views in the issue, PR or handoff. Record what passed, what still needs a human playtest and any exception to the brief. When a mistake recurs, update the relevant check here and link the evidence in the learning log. Add a regression test when the failure can be measured.

See [Room 0-3 C.3](TUTORIAL_LAB.md#room-0-3-station-art-c3) for the station example. Its palette and scroll rate are local choices.

## Spatial clarity and meaning

- Frame the entry so players can understand where they are and what is nearby.
  Keep the next goal, obstacle, or mechanism visible when the camera allows.
- Let geometry communicate: a reachable platform should suggest a landing; a
  wall pair should read as a wall-jump route; a pressure plate should have an
  obvious relationship to the door it controls.
- Show enough of a challenge before the player commits to it. Avoid requiring
  an unseen landing or surprising the player with an un-signposted hazard.
- Treat movement, geometry, pacing, and feedback as part of the game's
  communication. A mechanic should have a visible result that confirms what
  the player accomplished.
- Give meaningfully different puzzle outcomes distinct, short sound cues. Trigger
  them on the actual outcome. Time creature hints to the moment the player can
  act on them, and pair them with a visible cue such as the creature waiting by
  the object.
- Keep challenge areas physically coherent. A contained pit needs a clear
  floor and boundaries; unrelated platforms or jump obstacles should not
  visually or physically bleed into a reserved puzzle area.
- Align adjoining floor and wall corners flush when they are meant to form a
  continuous boundary or route. Check both visible edges and collision shapes
  for seams, overlaps, and accidental gaps. Keep deliberate openings and jump
  gaps visibly distinct. Place a hatch, plate, or other target far enough from
  a wall to read and operate; flush alignment is for connected terrain edges,
  not puzzle targets.
- Build the room's shell as part of its gameplay. If the fiction is a building
  or cave, use roof and side boundaries to frame the playable route and prevent
  unintended exits. Open air, holes, and alternate passages should be
  intentional and readable; decoration alone does not make a space enclosed.
- Give pushable objects and their target pads room to read and operate. Avoid
  placing a plate flush against a pit wall or edge unless that position is a
  deliberate part of the puzzle. Leave space to approach, grip, push, and see
  when the object activates the target.

## Standard camera

Use the [shared platform camera](../src/game/PlatformCamera.ts) for new rooms
and camera revisions. It implements the approved 0-1 framing used throughout
the tutorial. On the 720 px viewport, frame the active character about 64 px
below center during ordinary movement. Follow smoothly to keep useful space
in view above and below the character.

- Ease down before an intended drop so the player can see the next landing
  or hazard from the ledge. Place the preview according to the room's
  geometry. Use the shared, smaller downward adjustment during fast falls.
- Ease into the destination's vertical framing during a room pan. Keep
  the camera following the crew through continuous falls between sections.
- Playtest ordinary jumps, climbs, drops, and room transitions when applying
  this standard. Check what the player can see before leaving the ground.

## Puzzle gates and bypass checks

- If a mechanic is required to proceed, the route it unlocks must be physically
  unavailable beforehand. Test whether each crew member can jump, wall-jump,
  climb, fall in from above, or move around the gate. A gate that can simply be
  jumped over is decoration, not progression.
- Make the gate's dependency legible: show the blocked route, the relevant
  pressure pad or device, and a clear state change when the puzzle is solved.
  Use framing and sightlines so the player can connect cause and result without
  placing the target directly against a boundary.
- Check the whole room shell as well as the gate. A roof, side wall, floor, or
  shaft may be needed to prevent an unintended bypass. Keep the intended route
  open only after the trigger activates; avoid a second route unless it is a
  deliberate branch with its own purpose.
- Make the moving gate only as large as its passage requires. A character-size
  door can sit at floor level with fixed wall geometry above it up to the roof
  to prevent a jump-over bypass. Keep gate colliders out of adjacent pits or
  rooms unless that extension is explicitly part of the design.

- For Brute's heavy objects, check reach and footing when he takes hold.
  Keep the hold through stops, reversals, and blocked movement until the
  player releases the ability. Use the distance both bodies can travel so
  they stop together against obstacles or travel limits.
- Pulley weights fall under gravity and settle without tumbling or rolling.
  A released rope has a fixed length, stays attached to the weight at one
  end, and trails freely without pulling the weight or limiting travel.
- Give each puzzle trigger one clear job. A release changes the object's
  state. The door responds to its own pressure plate. Keep those signals
  independent unless the design calls for an explicit dependency. Verify an
  empty plate stays inactive through the release and a valid occupant can
  activate it before the release.
- Show when a connection is seated and when it supplies power. If a wrong
  connection can seat, give immediate feedback and let the player retry in
  place after the reaction. Check that wrong connections leave the machine
  offline, disconnecting the correct one cuts power, and reset clears both
  connection and power state.
- Put the operating prompt at the control the player can use. Repeat a
  recognizable mark between a clue and the machine it powers. Show machine
  state with text as well as a light, especially when the input is out of view.
- Declare which occupants can press each weight plate and test them one at
  a time. Use the approved 0-3 setup as a reference. Brute standing on the
  plate or the counterweight resting on it opens the service door. Pilot and
  Tinkerer are too light. Room 0-2 has its own block-only plate rule.

## Blockout and iteration

1. Start with a simple grid-and-block layout. Establish the route, heights,
   gaps, walls, openings, doors, switches, and recovery surfaces before adding
   final art or decoration.
2. Walk the intended route with the intended character and test any important
   alternative route that could bypass the mechanic.
3. Record expected behavior beside observed behavior. Use
   [Movement Play-Test Notes](./PLAYTEST_TEMPLATE.md) to capture the build,
   starting state, action, result, feel, and reproducibility.
4. Change one meaningful variable at a time, then retest the same route and
   nearby movements that could be affected.
5. Record an untested design decision as a **hypothesis**. After playtesting,
   record what actually happened as an **observation**. Promote a finding to a
   **validated lesson** only after checking it across relevant playtests.
   Record unresolved or conflicting evidence as an **open question**.

Use **design review** for feedback about a proposal that has not yet been
playtested. Do not describe a layout critique as a player observation.

## Before committing a playable build

1. Fetch the remote and compare the feature branch with its upstream and
   the PR target. Check both commit history and file differences. Merge
   commits can change the history while leaving identical files.
2. Review staged, unstaged and new files together. Confirm every imported
   module, stylesheet and asset is included with exact filename casing.
   Check for conflict markers and whitespace errors. Keep generated
   bundles, test reports and temporary configuration out of the commit.
3. Test a clean copy of the intended commit using the Node version and
   commands in [CI](../.github/workflows/ci.yml). Run `npm ci`, type checking,
   lint, formatting, unit tests, the production build and Chromium tests.
   Verify the playable build also meets the [Pages workflow](../.github/workflows/deploy-pages.yml).
   Repeat affected checks after fixes.
   For browser tests, compare the total scenario duration with the hosted
   runner's time limit. Separate independent scenarios and wait for game
   state changes. Keep the visual and movement assertions when allowing
   extra time for a multi-camera test.
4. Verify the final file set matches what was tested. A push dry run can
   check the remote connection. Report hosted checks separately once
   GitHub runs them. Record any skipped checks in the handoff.
5. After merge, check the **Deploy playable build** run for the merged
   commit separately from CI. Verify both build and deploy jobs succeeded.
   Open the [public tutorial](https://fantasticmrhurst.github.io/puzzle-platformer/?level=tutorial-lab)
   in a fresh browser and test a feature specific to the release before
   reporting it live. A failed Pages build leaves the prior version online.

## Level completion and learning loop

Close every work session with a dated [handoff](./SESSION_HANDOFF.md)
recording the accepted baseline, what broke, what fixed it, how it was
checked, and any open tweaks. If there was no playtest, mark the result as
pending. Read the newest entry at the next kickoff.

Capture lessons without waiting for a reminder. Player feedback, failed
attempts, regressions, and research can teach us as much as accepted
changes. Add reusable lessons from art, design, implementation, and
testing to the rulebook. Keep project decisions, examples, and supporting
evidence in the relevant notes and link them from the handoff. Label a
promising idea as a hypothesis until it has been checked. Update the
current guidance when later playtests change a decision.

When a room or level is ready for a playtest handoff, close it out before
starting the next one:

1. Compare the built route with its promise and beat plan. Check the entry,
   intended route, alternate routes, gates, character jobs, exits, and room
   transitions.
2. Play the intended route with the relevant characters. Check boundary seams,
   collision geometry, camera framing, reachability, puzzle bypasses, reset
   behavior, and any adjacent areas affected by edits.
3. Record what changed, what the player did, what felt clear or unclear, the
   build/version, and what remains unverified in the playtest notes.
4. Update this guide's learning log. Label each note as **observation**,
   **hypothesis**, **validated lesson**, or **open question**. Promote a
   finding only after repeatable evidence across relevant playtests; keep
   player preferences attached to the room and context that produced them.
5. At the next level-design kickoff, review the log and relevant previous
   room notes with this rulebook before sketching or changing geometry.

Never assume that a fix in one room is safe in another. Preserve what was
accepted, test what changed, and carry forward the cause of a fix rather than
blindly copying its coordinates.

## Reference study: useful patterns, not templates

These games offer different lessons. **The Lost Vikings** is a puzzle
platformer, not a Metroidvania; it is included because its distinct playable
roles are useful for our switchable crew. For Castlevania, use **Symphony of
the Night** when studying interconnected exploration; the older stage-based
Castlevania games are a separate source for focused obstacle sequences.
Recorded footage gives examples to inspect, not proof that a pattern will
work in our controller. Treat each transfer below as a design hypothesis and
verify it with our characters and level scale.

| Reference | Study for | Transfer to our game |
| --- | --- | --- |
| **Super Metroid** | Ability-gated routes within a connected map; seeing a blocker, gaining a tool, then recognizing an earlier route differently. | Put gates on meaningful paths, give them a readable affordance, and make return trips purposeful. Keep our early tutorial rooms more direct. |
| **Castlevania: Symphony of the Night** | A large structure whose rooms, vertical passages, and connectors form a navigable whole. | Use room silhouettes, landmarks, doors, lifts, and map connections to help players orient after a return. Do not let decorative corridors obscure the intended route. |
| **The Lost Vikings** | Different character abilities solve linked parts of a puzzle; the sequence depends on role clarity and deliberate character placement. | Give each crew member a visible, necessary job. Make it clear which character can reach a switch, move an object, traverse a barrier, or support another character. Avoid unclear handoffs and idle waiting. |
| **Hollow Knight** | A region network with vertical shafts, ability upgrades, repeated landmarks, and paths that become traversable after new movement skills. The sampled wall-jump sequence makes its intended left-right climb legible. | Use a changing mix of climb, cross, drop, and regroup beats. Show a clear destination and recovery/reset rule around demanding sections; do not borrow its exact map or difficulty. |
| **Ori and the Will of the Wisps** | The impression of movement as a connected traversal sequence, with momentum and movement tools carrying the player between obstacles. | Connect jumps and ability uses into a readable route rhythm; let a character's movement identity shape the platform forms. Verify spacing against our measured limits rather than Ori's more expansive movement. |
| **Animal Well** | Compact interconnected rooms, layered vertical passages, objects with surprising puzzle uses, and optional secrets that reward observation and experimentation. | Give reusable objects consistent affordances and let optional routes reward curiosity. Keep required tutorial solutions signposted enough that players can infer them without hidden knowledge. |

Do not copy layouts, art, enemy placement, or signature mechanics from these
references. The useful comparison is structural: what the route asks the
player to notice, what movement can reach, how adjoining spaces connect, and
how the level signals progress.

## Free course takeaways

The free [Level Design & World Building course](https://playermotion.games/lessons/ztgc-12-level-design-worlds)
provides a full 2D platformer workflow. Its relevant sequence is to write a
short level promise, sketch a route, greybox the required route, add visual
cues and meaningful obstacles, then test navigation and adjust cues. The
course specifically has the designer try jumps from conservative and generous
launch positions, test with people who have not seen the level, observe
without coaching, change one misleading cue at a time, and compare a second
test before drawing conclusions. These fit our existing blockout and
observation-first playtest process.

Adapt the course's workflow, not its sample Godot dimensions or jump numbers.
Use the project's Phaser controller, current character profiles, and actual
collision geometry as the source of truth. Add art only after the plain-shape
route communicates and plays correctly; then retest because visuals and
camera framing can hide routes or introduce collision confusion.

## Accepted design references: rooms 0-1 and 0-2

The player is satisfied with the current 0-1 and 0-2 structures for now. Use
them as positive design references for future levels, not as finished or locked
designs. Both rooms remain open to further playtesting, tweaks, and improvement
as the game evolves. This design acceptance is not proof that every jump or
mechanic has been validated in a playtest. Keep outstanding movement questions
marked as hypotheses and revisit accepted layouts when new evidence or better
ideas emerge.

### Room 0-1: measured introduction and clean traversal

0-1 is the reference for comfortable approach space and readable Pilot
platforming. It gives the player room to approach and understand the rope
ladder, teaches a controlled wall-slide drop onto continuous floor, then
introduces a gap with one recovery edge. The player practices alternating
wall-jumps in a clear two-beam shaft and finishes with a short sequence of
jumps. Recovery is selective: keep the useful early catch, but do not pad every
later jump with a safety ledge. Preserve its measured spacing and clear flow;
do not copy its exact geometry.

### Room 0-2: enclosed puzzle beats and complementary abilities

0-2 starts at the same elevation as the preceding room's exit and changes the
setting to an enclosed structure. Its sequence gives Brute a clear approach to
an offset smash hatch, contains the heavy block and pressure plate inside a
walled pit, and makes the plate open a character-height door with fixed wall
above it. Pilot then gets a vertical wall-jump sequence, a rest between climbs,
and one committed jump to a small platform over spikes. Missing that landing
returns Pilot to the jump entrance while keeping the solved puzzle intact. At
the pit midpoint, a small optional three-tier Brute staircase makes use of
otherwise empty space without obstructing the block's route. The far exit deck
meets the pit wall flush, while the hatch and pressure plate remain offset from
pit edges.

Carry forward the structural lessons: preserve a clear beginning and route;
group actions into understandable challenge beats; give each character a
meaningful job; align connected terrain cleanly; make hazards and gates
unambiguous; and give empty space a purpose without filling it with clutter.
Make future rooms unique in their mechanic and challenge silhouette, then
raise difficulty by combining skills or asking for a deeper application of
them. See [Tutorial Lab](./TUTORIAL_LAB.md) for the authored geometry and
current open playtest questions.

## Learning log

- **2026-12-19 — [Family playtest](TUTORIAL_LAB.md#family-playtest).** Anchor action hints to the object and check them with the tallest crew member and player label in place. The first hammer badge covered Brute’s marker. Check exit lamps in partial and full states, since the former text counter showed through the completed panel. Let the player see the lit exit before fading, and finish the Archive card before opening the hatch. Check card dismissal separately from the ensuing fall on slow CI runners.

- **2026-12-19 — Audio balance.** In the [measured mix](AUDIO_MIX.md), use integrated loudness for looping music and the loudest 400 ms for short cues, preserving source timing and the player's volume controls. Keep recurring actions audible above music, leave ambient sounds understated, and check peak headroom when multiple sounds overlap. Confirm the final balance by ear in the running game.

- **2026-12-18 — Cavern shortcut.** The room 0-2 lab shortcut sets `guide=off`. Check direct control there and verify the [crew meeting](TUTORIAL_LAB.md#crew-meetings-and-area-music) on guided entry. Isolate multi-room landing checks so retries identify the affected room.

- **2026-12-18 — Dialogue audio.** Scene updates stop during [meetings](TUTORIAL_LAB.md#crew-meetings-and-area-music). Refresh only the music from the modal input poll to handle late audio unlock.

- **2026-12-18 — Audio handoff.** Keep the [underground theme](TUTORIAL_LAB.md#crew-meetings-and-area-music) playing across the fall by retaining the same sound instance. Verify the pause menu and dialogue transitions with both controllers.

### 2026-12-15 — Workshop character animation

Clean the original pose out of the scenery before animating a character that was painted into it. Build full-body poses around tool contact and planted feet. Inspect the raised, contact and recovery poses, then watch the loop at gameplay scale. For the workshop workers, start with a separate character reference and draw clean key poses. Each limb appears once, with the near and far sides ordered consistently. Keep feet planted for standing tasks and draw the canister throughout its bend and lift without flipping the worker. Review the loop over the stationary workshop before using it in the room.

### 2026-12-15 — Split-screen timing

Check both test and job limits. In [main CI](https://github.com/FantasticMrHurst/puzzle-platformer/actions/runs/49543444351/attempts/1), three split-screen attempts used nearly five minutes before the job ran out of time during a later test. [Pages](https://github.com/FantasticMrHurst/puzzle-platformer/actions/runs/49543444453) completed the same split-screen journey in 49 seconds. Keep the rendered divider and regroup checks when adjusting CI time limits.

### 2026-12-15 — Browser test timing

Compare timings across the suite on the same commit before changing gameplay. In [the Pages run](https://github.com/FantasticMrHurst/puzzle-platformer/actions/runs/49533636679/attempts/1), even unrelated browser tests took nearly twice as long as in CI. Allow extra total time for multi-step journeys on slow runners while retaining individual state checks.

### 2026-12-15 — Cavern village

- **Art feedback.** Leave mist between small groups of homes. Use existing ledges around one waterfall to place warm windows and path lights. Check the ridge with the guide visible and hidden. In [0-2](TUTORIAL_LAB.md#room-0-2-blockout), the bookcase joins three steps visually while keeping the original landing heights.

### 2026-12-14 — Station art and group drops

- **Contact and scale.** In 0-3 the original weight left Brute gripping air. Compare the art with his hands about 49 px above the deck and follow the eye through the drop. Michael removed the decorative diagonal above the lift. Keep the space between the rails open and check both stops. Michael wanted the foreground books more legible. Judge small details at normal zoom alongside the crew.

- **Playtest feedback.** Separate glass masks left stationary pieces of the old window beside the clock. A jump revealed edges hidden at deck height. Keep the complete roof grid on one scrolling layer. Keep the parked train with its rails. Trace the desk and stool separately from the wall so scaling them preserves the diagonal support.

- **Design review.** A wider player camera changed the scale of the crew and controls along with the scenery. Michael restored 1× framing. Review [art scale and layers](#game-art-review) before revising scenery.
- **Observation.** At the [upper hatch](TUTORIAL_LAB.md#room-0-21-transition-blockout), Tinkerer could overlap the trigger and still stand on a lip while the other two landed. Verify full body clearance at both ends of a drop. Test a running arrival with held controls alongside a centered start.

### 2026-12-14 — Camera follow during slow frames

During the [crew fall](TUTORIAL_LAB.md#room-0-21-transition-blockout), one render can contain several physics steps. Apply the follow fraction over the elapsed time the simulation can consume. In a Chromium replay with 100 ms added per frame, the lowest sampled player position improved from 993 px to 584 px on a 720 px viewport. Exercise the existing fall and landing assertions under slow rendering as well as at normal speed.

### 2026-12-14 — Optional rescue and exit

The [archive rescue](TUTORIAL_LAB.md#room-0-3-archive-and-optional-rescue) can start from either break order. Return the view to the player during an indefinite wait and let movement dismiss the shot without cancelling the animation. Phaser startFollow recenters immediately, so preserve the previous scroll when easing into and out of a shot. Keep the completed exit on screen for a second so the crew sees the illuminated doorway before changing scenes.

### 2026-12-14 — Exit presentation

In [0-3](TUTORIAL_LAB.md#room-0-3-visual-studies), the completion tick starts the HUB immediately. Check whether a final visual state has time to render before binding it to a scene transition.

### 2026-12-14 — Stationary masks

The [0-3 specimen preview](TUTORIAL_LAB.md#room-0-3-visual-studies) caught a ray wing clipping at the top of travel near a vine. Test all integer motion offsets against the actual aperture alpha. Keep decorative occlusion in the foreground layer.

### 2026-12-14 — Optional rescue art

The [0-3 F](TUTORIAL_LAB.md#room-0-3-visual-studies) preview exposed a 20 px gap when a 180 px alcove texture stood in for the 200 px deck. Size the surface to its own bounds after the tutorial transform. For optional rescues with separate release and destination barriers, plan a waiting pose and check both orders in play. The waiting behavior remains a proposal.

### 2026-12-14 — Wall sockets

The [0-3 browser check](TUTORIAL_LAB.md#room-0-3-visual-studies) showed that the supplied socket strip already had oval openings. Compare the native sprite to the concept before adjusting scale. Use the same centers for the rendered rims and snap checks. Verify the seated cable anchor from both facing directions, especially when the carry sprite mirrors.

### 2026-12-14 — Boarding through glass

In [0-3 study E](TUTORIAL_LAB.md#room-0-3-visual-studies), checking feet against the deck exposed a sprite anchor error in the staged animation. Check deck alignment at rest before judging travel. Hypothesis for playtest — fading a fixed brace as riders pass behind it can preserve depth while keeping the cabinet and crew readable.

- **Art feedback, 2026-12-14.** For [0-3 D](TUTORIAL_LAB.md#room-0-3-visual-studies), Michael dropped the floor circuit. Show the cable coming from the wall and reserve its illumination for actual lift power. A seated plug alone is insufficient.

- **Design hypothesis, 2026-12-14.** For [0-3](TUTORIAL_LAB.md#room-0-3-visual-studies), separate light from local repairs and light driven by the puzzle. Check that a player can tell when the lift is powered even if the specimen tanks or desk lights are already on.

- **HUB arrival test, 2026-12-13.** Chromium returned 229.99999999999997 for a spawn at y=230. In [the HUB checks](../tests/e2e/hub.spec.ts), compare simulated coordinates to six decimal places while keeping roster identity and platform bounds strict.

- **Observation, 2026-12-13 — hub spacing.** Test both directions when
  raising an arrival above an occupied shop. In the [hub](TUTORIAL_LAB.md#hub-after-0-3),
  raising the entry by 122 px cleared the green bay. An offset step
  restored a return path for all three characters. Tinkerer has the
  shortest vertical jump here. Check horizontal run-up separately for
  Brute. Preserve the single ladder-dependent ledge at 1-0.

- **Break timing, 2026-12-13.** Michael wants the full swing before terrain breaks. Use the [authored contact frame](ART_ASSET_PIPELINE.md#brute-v2-playback) for the gameplay change and feedback together. Chromium confirmed a pause during the windup keeps the hatch solid and losing support after impact allows recovery to finish.

- **Stationary wall strikes, 2026-12-13.** In the [Brute V2 test](ART_ASSET_PIPELINE.md#brute-v2-playback), a resting character against the 0-2 wall lost side contact and selected the floor swing. A short static-body query at hammer height selected the correct strike on both sides. Keep this visual selection separate from break eligibility.

- **Art feedback, 2026-12-13.** In [Brute V2 movement](ART_ASSET_PIPELINE.md#brute-v2-playback), Michael wants the right hand beside the hammer head, a rocking two-handed carry and a lift through the jump. Check which hand is nearest the stone across poses, including direction changes. Keep the visual lift separate from jump physics.

- **Ambient motion, 2026-12-13.** Michael chose [the hammer study’s floating pixels](TUTORIAL_LAB.md#ambient-particles) with a local palette for each environment. Keep the steady drift separate from impact bursts. Place the particles behind collision surfaces and characters. Chromium checks confirmed the offsets freeze on pause.

- **Animation hypothesis, 2026-12-13.** Michael wants repeat presses to feel rewarding even on solid ground. Compare [Brute’s hammer clips](ART_ASSET_PIPELINE.md#brute-v2-playback) with terrain breaking disabled. Judge anticipation, impact and recovery separately. The preview’s airborne poses already include lift, so adding a second rendered jump would double the height.

- **Art feedback, 2026-12-13.** Michael chose the [Master Craftsman](SESSION_HANDOFF.md#2026-12-13--brute-v2-master-craftsman) over C4. Show the crown flowing continuously into one braid at the nape. Check braid separation from the hammer at sprite scale.

- **Art direction, 2026-12-13.** Michael wants Brute’s blue skin and bulk retained while his clothes reflect the [0-2 workshops](TUTORIAL_LAB.md#room-0-2-blockout). Use handmade clothing, leather and locally refined materials. Check that his silhouette stays distinct from residents at gameplay scale.

- **Gate feedback, 2026-12-13.** In [0-2](TUTORIAL_LAB.md#room-0-2-blockout), Chromium confirmed a character can occupy the doorway after the plate releases. Drive the panel from passability and the circuit lights from the signal. Verify that intermediate state alongside fully open and closed views.

- **Surface review, 2026-12-13.** In the [0-2 art pass](TUTORIAL_LAB.md#room-0-2-blockout), distinct pixel samples still produced a regular cadence of brass studs. Vary accent spacing and inspect full runs. A floor switch can draw inside the floor with a separate sensor above it. Verify the visual offset against the contact edge.

- **Resident variety, 2026-12-13.** Michael flagged similar-looking residents in the [city studies](TUTORIAL_LAB.md#room-0-2-blockout). Vary builds, ages, faces, hair and work poses while keeping shared species traits. Check silhouettes at gameplay scale.

- **Vertical city studies, 2026-12-13.** A hypothesis for [0-2](TUTORIAL_LAB.md#room-0-2-blockout) is that distant waterfalls can draw attention down the route. Test whether they compete with interactive highlights during descent in both camera views before committing to their brightness.

- **Unapproved art study, 2026-12-13.** In the [0-2 pit](TUTORIAL_LAB.md#room-0-2-blockout), the weight covers the plate and the gate can be offscreen. Place redundant feedback above the block and draw the cable behind it. Anchor pit lighting to world height and evaluate slow layers separately per camera. Recognition remains a playtest question.

- **Dialogue art direction, 2026-12-13.** For the first meeting, keep Pilot on the left looking right and Brute on the right looking left. For the stoic take, turn his torso left and cross his arms. Keep “And who are you supposed to be?” separate from the portrait so both characters can remain on screen.

- **Art direction, 2026-12-13.** At the [first exit](TUTORIAL_LAB.md#room-0-1-blockout), maintain side view, scale, opacity and foot contact. Let foreground rock hide the trailing cape before the pan.

- **Design review, 2026-12-13.** The [mountain exit](TUTORIAL_LAB.md#room-0-1-blockout) initially extended over the final gap. Check the visible silhouette against the landing even when the art has no collision.

- **Design review, 2026-12-12.** Check decorative supports against the [0-1 passage](TUTORIAL_LAB.md#room-0-1-blockout). A bracket below the slide face visually narrowed the 80 px opening. Recessing it preserves the visible clearance.

- **Art feedback, 2026-12-12.** Show the [crash pod](TUTORIAL_LAB.md#room-0-1-blockout) in profile with its exhaust pointing away from the nose. Keep the raised hatch and empty seat readable to suggest a recent exit.

- **Design review, 2026-12-12.** The [Batch A test](TUTORIAL_LAB.md#room-0-1-blockout) shows repeated repair clamps even with matching edge pixels. Space recognizable repairs apart and favor quieter fill.

- **Observation, 2026-12-12.** Compare RGBA along the [terrain joins](TUTORIAL_LAB.md#room-0-1-blockout). Wrapped underside shading differed by a pixel at the boundary until the end samples were aligned.

- **Observation, 2026-12-12.** For the [forest layers](TUTORIAL_LAB.md#room-0-1-blockout), compare RGBA on both edges and inspect a wrapped composite over the far plate to judge foliage continuity.

- **Art direction, 2026-12-12.** Keep unique landmarks like the [opening statue](TUTORIAL_LAB.md#room-0-1-blockout) out of repeating parallax layers. Place them once.

- **Art feedback, 2026-12-12.** For the [0-1 opening](TUTORIAL_LAB.md#room-0-1-blockout), show knots and flexible rails so the rope ladder reads clearly. Give the personal craft an off-world silhouette.

- **Observation, 2026-12-12.** The [opening concept](TUTORIAL_LAB.md#room-0-1-blockout) shifted Pilot despite a layout guide. Place the runtime sprite after resizing and verify its feet against the floor.

- **Observation, 2026-12-12 — diagonal co-op camera.** The current
  [camera](../src/game/TutorialView.ts) splits beyond 850 px horizontally
  or 340 px vertically. It merges once both distances are within 690 px
  and 245 px respectively. The transition takes 480 ms. At full split,
  allow 48 px more space below and up to 76 px of horizontal lead.
  Chromium checks covered the pit, corridor and both player orders.
  Verify the rendered divider as well as the camera state. A completed
  transition alone cannot tell us whether the divider is diagonal.
- **Open question, 2026-12-12 — physical controllers.** With two pads,
  try joining while paused, rapid reversals and wall jumps near the
  divider. Check whether each player can see the landing before takeoff.
  Treat the current camera values as starting points for that playtest.

- **Playtest feedback, Tinkerer shock.** The first raised-arm overlay did
  not read as part of Tinkerer. For pose changes, check the full character
  silhouette at gameplay scale with the effect hidden as well as visible.
  See the [shock animation notes](./ART_ASSET_PIPELINE.md#tinkerer-shock).

- **Art feedback, Tinkerer shock.** The player asked for electricity that
  surrounds the whole character. Test a connected shape behind the sprite
  with smaller arcs in front so the helmet, gloves, and boots stay legible.

- **Playtest feedback, static shock pose.** Moving cutout limbs made the
  body's pixels and proportions look distorted. Hold a whole atlas frame
  with a small sprite-wide tilt and lift. Keep the motion in the electricity.
  See the [shock animation notes](./ART_ASSET_PIPELINE.md#tinkerer-shock).

- **Playtest feedback, shock brightness.** The static pose read well, and
  the bright background drew too much attention. Keep the full-body aura
  faint and let the foreground arcs carry the strongest highlights.

- **Crew ladder climb approved.** In the first pass, rapid limb changes
  and shifting side views made the climb look sporadic. A consistent rear
  view and a longer cycle fixed the sway and gave each reach time to read.
  Keep the cycle tied to vertical travel, including pauses and descent.
  See the [ladder animation notes](./ART_ASSET_PIPELINE.md#ladder-climbing).

- **Brute's push and pull gait approved.** Keep the slower pace, visible
  alternating steps, and stable hand contact as the reference for moving
  heavy objects. Drive stepping from actual travel so the feet stop when
  collision stops the object. See the [art asset pipeline](./ART_ASSET_PIPELINE.md#moving-objects)
  for the animation checks.

- **0-1 camera approved, 2026-12-03.** The previous framing hid the lower floor at
  the first drop. The camera now starts with Pilot slightly below center
  and eases down on approach. The browser check confirmed the lower floor
  is visible before Pilot leaves the ledge. The player approved the feel
  after playtesting and selected it as the standard for future work.
- When neighboring rooms use different camera framing, ease into the
  destination's vertical framing during the pan. A browser check with the
  crew placed at the exits confirmed both pans and the continuous drop
  into 0-3 after this adjustment.

### Room 0-3 plug and lift — accepted working baseline, 2026-12-06

- **Clue.** A chalkboard replaces the three signs. It shows a yellow square
  plus a blue square equals a yellow lightning bolt. The same bolt appears on
  the lift console. The intended deduction is that yellow and blue point to
  the green outlet.
- **Connection and power.** The gray plug seats in any of the three unmarked
  outlets. Green supplies power while connected. Red and purple seat the plug,
  show `CONNECTED · NO POWER`, and immediately shock Tinkerer. Press F (Square/X) again
  near the plug to unplug it after recovery and retry in place.
- **Shock.** The five-second lock holds Tinkerer's movement and interactions
  while crew switching remains available. The accepted look uses one intact
  atlas pose, lifted slightly and tilted back, with a faint yellow aura behind
  him and brighter arcs in front.
- **Lift.** The console rides on the platform. Its lamp pulses green when
  power is restored and returns to red when power is cut. Tinkerer operates
  it from beside the cabinet to travel directly between Ground and Exit
  (updated 2026-12-14). Reset
  restores the plug, lamp, and lift to their starting states.
- **Verified in Edge.** Both wrong outlets accepted the plug and triggered
  the timed shock. The green outlet powered the lift. The browser check also
  covered console range, each stop, recovery, unplugging, and reset.
- **Open playtest questions.** Watch a first-time player infer green from the
  chalkboard without coaching. Check how the five-second lock feels on a
  wrong attempt.

See the [power chamber notes](./TUTORIAL_LAB.md#room-0-3-power-chamber),
[lift console notes](./TUTORIAL_LAB.md#room-0-3-lift-console), and
[shock animation notes](./ART_ASSET_PIPELINE.md#tinkerer-shock).

### 0-2.1 to 0-3 — accepted working baseline, 2026-12-02

- The previous scene handoff could show a black screen. Keep the floor drop,
  crew, camera, and basement in a single continuous scene. Room labels can
  mark separate spaces in the same scene.
- A coordinate offset sent the original pillars and separate puzzle objects
  to different places. Apply the existing room layout in its local coordinates
  first, then translate the whole room and its mechanisms together. Compare
  the result with the accepted room's dimensions and relative positions.
- Removing the extra shaft walls still left the crew trapped. The corridor
  floors extended roughly 800 px down into the basement and took away the
  headroom above the original purple pillars. The fix keeps the corridor
  floors 32 px thick, with the hatch aligned to the original landing pocket.
  Check collision from adjoining rooms as well as the destination's own
  geometry. World height and a successful landing alone cannot prove a route
  is open.
- The browser check confirmed all three characters landed and Pilot could
  wall-jump out and reach the right ledge. The player then completed 0-3 with
  no reported issues. Use this layout and transition as the working
  baseline. See the December 6 baseline for the plug and lift puzzle. For
  transition changes, replay the fall,
  climb out, use the ladder, and finish the room with the crew.

Add concise, evidence-backed entries as the team learns. Include the level,
what was observed, the change or conclusion, and what still needs checking.

| Status | Level / session | Lesson or open question |
| --- | --- | --- |
| Reference study (hypotheses) | Research review, 2026-12-02 | Study Super Metroid and Castlevania: Symphony of the Night for ability-gated routes and readable connected spaces; Hollow Knight for region landmarks and vertical climbs; Ori and the Will of the Wisps for continuous traversal rhythm; Animal Well for optional, observation-led secrets; and The Lost Vikings for complementary character roles. These are inspiration sources, not validated rules or layouts to copy. Try structural ideas in our own geometry and keep only what playtests support. |
| Process reference | Free course review, 2026-12-02 | The Level Design & World Building course reinforces a promise-first workflow: plan the route, greybox only the required path, test actual jumps and navigation, observe unfamiliar players without coaching, then adjust one cue and retest. Adapt its process to our Phaser controller; do not reuse its Godot sample dimensions or movement values. |
| Design acceptance | Tutorial 0-1 review | The player is satisfied with 0-1 for now. Keep its roomy ladder approach, controlled wall-slide drop, one early recovery edge, clear wall-jump shaft, and concise finish as a spacing and flow reference. It remains open to future improvement; do not copy its geometry. |
| Design acceptance | Tutorial 0-2 review | The player is satisfied with 0-2 for now. Keep its enclosed, character-specific puzzle flow, flush adjoining terrain edges, offset puzzle targets, clear Pilot wall-jump sequence, sparse spike crossing, and optional Brute pit staircase as references. The room remains open to further tweaks; future rooms should be distinct. Jump reach and hazard reset still need playtesting. |
| Design review | Tutorial 0-2 reviews | Keep the pressure plate and smash hatch away from pit-wall edges. The door must not be jumpable, but its moving panel should stay at character height and out of the pit; fixed wall geometry can close the space above it to the roof. Give Pilot a vertical climb-and-cross maze rather than a short, flat beam sequence. |
| Design review | Tutorial 0-2 pit | The pit had too much empty space between the pressure plate and right wall. Give large open areas a deliberate movement or puzzle purpose; this pit gets one optional three-tier Brute jump, kept out of the heavy-block route. Keep the rest open enough to push the block clearly. |
| Observation | Tutorial 0-2 playtest | Pilot could not clear the first pillar of the second wall-jump shaft. The next iteration makes both shafts the same height as the first shaft; playtest again to confirm the second climb is reachable and still teaches wall-jumping. |
| Hypothesis | Tutorial 0-2 current blockout | Keep Brute's smash/drop and heavy-object plate inside a flat, walled pit; only the block activates the plate. A 96 px door opens at the bridge floor, with a fixed wall above it to the roof. Pilot climbs two equal-height wall-jump shafts, drops to the rest platform between them, then makes one jump to a single small platform over spikes before reaching the rope ledge. Spike contact returns Pilot to the jump entrance while preserving the solved puzzle. Brute may use the shallow optional pit steps; the heavy-block route remains clear. Verify jump reach, spike reset, Brute step clearance, and that the door cannot be bypassed through the pit before activation. |
| Previous hypothesis | Tutorial 0-2.1 → 0-3 | The original plan handed the crew and camera from the corridor scene to a separately offset 0-3 scene during the fall. Player reports later showed this transition could produce a black screen. Replace that scene-handoff plan with the combined-section design below; retain the fall and recruitment beats. |
| Observation / design hypothesis | Tutorial 0-2.1 → 0-3 transition review | The player reports that entering 0-3 from 0-2.1 can show a black screen. Combine the labeled corridor and basement within one playable scene so removing the floor continues the same physics world and camera through the fall. This is a transition fix only: preserve 0-3's original geometry and mechanics, including the two purple pillars that wedge the crew on landing. The Pilot's first action is to wall-jump out of that pocket and deploy the ladder. Do not add side walls, roof pieces, or other geometry around the 0-3 landing pocket. Preserve the pulley/weight, pressure plate, hidden room, plug puzzle, elevator, and other authored lab systems. Verify the full fall, landing, Pilot escape, ladder, and remaining mechanisms in playtest. |
| Implementation observation | Tutorial 0-2.1 → 0-3 combined scene | The 0-3 layout transform expects a room-local horizontal offset. Passing the tutorial world's absolute X to that transform split the coordinate spaces: most geometry moved globally while custom pillar positions remained room-local. Keep the established local transform unchanged, then translate the entire transformed room and all its mechanics by the tutorial room's world X. Keep the 0-2.1 drop open-sided; additional walls above the original 0-3 landing pillars turn a short wall-jump exit into a tall enclosed shaft and trap the crew. Preserve the original 0-3 world height and relative coordinates exactly. |
| Design clarification | Tutorial 0-3 opening | The two purple pillars around the landing pocket are intentional traversal geometry, not stray blockers. Crew land between them; Pilot wall-jumps out and deploys the ladder to bring the others along. Keep the existing service wall solid above and around the doorway, with only the 96 px moving door panel. Preserve the hidden room, plug puzzle, elevator, and all other lab systems while fixing the corridor-to-basement transition. |
| Browser verification | Tutorial 0-2 and 0-3 heavy objects | Brute held the 0-2 block through movement, the travel limit, and reversal until F was released. In 0-3 the barrel released the weight, the weight dropped with Pilot underneath, Pilot could not shove it after landing, and Brute pulled it onto the plate. The rope stayed attached and reset with the puzzle. The barrel, wheel, weight spawn, and plate positions stayed fixed. |

## Further reading

- Rodrigo Monteiro, [The Guide to Implementing 2D Platformers](https://gamedev.net/tutorials/programming/general-and-gameplay-programming/the-guide-to-implementing-2d-platformers-r2936): movement, collision-model tradeoffs, and control of jump arcs.
- Gillian Smith, Mee Cha, and Jim Whitehead, [A Framework for Analysis of 2D Platformer Levels](https://eis.ucsc.edu/papers/smith-sandbox-08.pdf): level components, challenge areas, rhythm, pacing, and how cells connect through portals.
- [Level Design Principles for 2D Platformers](https://egmatic.com/blog/level-design-2d-platformers): a practitioner overview of mechanic teaching, jump envelopes, rhythm, visual signposting, and forgiving input. Treat its recommendations as heuristics and validate them against this game's controls.
- Jeffrey Chou, [Flow Theory: Example from Celeste](https://medium.com/@chow0531/flow-theory-336c9278dbd0): an example-based discussion of challenge, player skill, and low-cost retries. Its high-difficulty example is not a default target for this tutorial.
- Peter McDonald, [Run and Jump: The Meaning of the 2D Platformer](https://mitpress.mit.edu/9780262547390/run-and-jump/): how movement, pacing, and other formal choices communicate meaning.
- [Super Metroid full playthrough](https://www.youtube.com/watch?v=Y9tufNHthJE): inspect ability-gated traversal and how room connections reward revisiting.
- [Castlevania: Symphony of the Night full walkthrough](https://www.youtube.com/watch?v=NIT21yxwDUk): inspect castle room connections, vertical routes, and travel between landmarks.
- [The Lost Vikings SNES longplay](https://www.youtube.com/watch?v=jcqziDlhhRI): inspect the separate character abilities and how stage geometry asks the player to use them together. This is a puzzle-platformer comparison, not a Metroidvania example.
- [Hollow Knight full walkthrough](https://www.youtube.com/watch?v=PYINIXlZWGk): chaptered route with movement ability milestones, including dash and wall jump; inspect how new traversal changes reachable routes.
- [Ori and the Will of the Wisps full walkthrough](https://www.youtube.com/watch?v=fXUrR6EiEcY): inspect traversal sequences and the continuity between movement abilities and platforms.
- [Animal Well full walkthrough](https://www.youtube.com/watch?v=hdBpAOv877I): inspect connected rooms, tool-based puzzles, vertical paths, and the optional secret layer.
- [Free Level Design & World Building course](https://playermotion.games/lessons/ztgc-12-level-design-worlds): promise, route sketch, greybox, visual guidance, measured jumps, playtest notes, and camera checks. The project has different physics; use the workflow only.

## Visual references from the team

Use the supplied platformer images as examples of authored flow and spatial
variety, not templates to reproduce. They suggest useful questions:

- Can horizontal traversal, vertical climbs, descents, and pauses form one
  coherent route rather than a flat row of jumps?
- Do repeated platform or wall patterns communicate a skill sequence, and is
  there a clear end or rest point for that sequence?
- Are alternate paths, drops, and connected spaces intentional and legible?
- Does enclosure help frame the challenge and direct attention to the route?
- Does each gap have a landing, recovery plan, or deliberate consequence?

Across the examples, routes alternate between horizontal travel and vertical
climbs or drops; platform clusters create local challenges and places to
regroup; some layouts connect branches back into a main route; and cave or
temple boundaries frame the playable space. Apply those structural ideas with
our own geometry and established character abilities. The examples do not
require a particular art style, number of branches, or amount of difficulty.

The images do not establish exact spacing or difficulty for our game. Derive
those from our movement profiles and confirm them in playtests.

