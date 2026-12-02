# Level Design Rulebook

This is the shared, evolving guide for planning, building, and learning from
levels in this game. Read it before starting level design. Use the linked
movement and playtest documents when the work depends on their details.

These principles guide decisions; they are not substitutes for testing. Keep
observations, hypotheses, and validated lessons distinct so one playtest does
not become an unsupported universal rule.

This is a working design aid for the assistant and the team, not a rigid
formula. Follow the players' explicit goals, use judgment when the rules do not
fit, and propose a harder or more interesting option when it serves the level.

## Start-of-work review

Before sketching or editing a level:

1. Read this rulebook, the level's current notes, and relevant playtest notes.
   Use rooms 0-1 and 0-2 as accepted references for spacing, flow, and
   challenge structure, not as layouts to copy.
2. Review the relevant character movement profiles and abilities. Separate
   verified mechanics from intended future mechanics.
3. Describe the intended route, any deliberate alternate routes, each
   character's job, and what the player should understand or feel at the end.
4. Draw the room boundaries, entrances, exits, gates, and challenge beats
   before placing detailed platforms. Try likely bypasses on paper.

The GitHub **Level design session** issue form asks contributors to confirm
this review before starting a level-design task. Repository contributors and
coding agents should follow the same review even when work starts outside
GitHub.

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

## Route shape and rhythm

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

Add concise, evidence-backed entries as the team learns. Include the level,
what was observed, the change or conclusion, and what still needs checking.

| Status | Level / session | Lesson or open question |
| --- | --- | --- |
| Design acceptance | Tutorial 0-1 review | The player is satisfied with 0-1 for now. Keep its roomy ladder approach, controlled wall-slide drop, one early recovery edge, clear wall-jump shaft, and concise finish as a spacing and flow reference. It remains open to future improvement; do not copy its geometry. |
| Design acceptance | Tutorial 0-2 review | The player is satisfied with 0-2 for now. Keep its enclosed, character-specific puzzle flow, flush adjoining terrain edges, offset puzzle targets, clear Pilot wall-jump sequence, sparse spike crossing, and optional Brute pit staircase as references. The room remains open to further tweaks; future rooms should be distinct. Jump reach and hazard reset still need playtesting. |
| Design review | Tutorial 0-2 reviews | Keep the pressure plate and smash hatch away from pit-wall edges. The door must not be jumpable, but its moving panel should stay at character height and out of the pit; fixed wall geometry can close the space above it to the roof. Give Pilot a vertical climb-and-cross maze rather than a short, flat beam sequence. |
| Design review | Tutorial 0-2 pit | The pit had too much empty space between the pressure plate and right wall. Give large open areas a deliberate movement or puzzle purpose; this pit gets one optional three-tier Brute jump, kept out of the heavy-block route. Keep the rest open enough to push the block clearly. |
| Observation | Tutorial 0-2 playtest | Pilot could not clear the first pillar of the second wall-jump shaft. The next iteration makes both shafts the same height as the first shaft; playtest again to confirm the second climb is reachable and still teaches wall-jumping. |
| Hypothesis | Tutorial 0-2 current blockout | Keep Brute's smash/drop and heavy-object plate inside a flat, walled pit; only the block activates the plate. A 96 px door opens at the bridge floor, with a fixed wall above it to the roof. Pilot climbs two equal-height wall-jump shafts, drops to the rest platform between them, then makes one jump to a single small platform over spikes before reaching the rope ledge. Spike contact returns Pilot to the jump entrance while preserving the solved puzzle. Brute may use the shallow optional pit steps; the heavy-block route remains clear. Verify jump reach, spike reset, Brute step clearance, and that the door cannot be bypassed through the pit before activation. |
| Design hypothesis | Tutorial 0-2.1 → 0-3 | Use a short, obstacle-free corridor to let the player regroup the full party. Recruit Tinkerer on entry, require all three crew at the shaft exit, then remove the cover and let their normal airborne poses sell the drop. Keep the camera following down through the shaft and preserve its position at the handoff, with 0-3's main deck directly below so the crew land in its authored start positions. Reuse the Crew Abilities Lab for 0-3 so Pilot, Brute, and Tinkerer each apply an established ability. Playtest that the exit gathers all three comfortably, the fall reads clearly, and the reused lab's scale and pacing feel like a coherent next tutorial step. |
| Design hypothesis | Tutorial 0-3 opening | Continue the 0-2.1 shaft side walls flush into 0-3's receiving walls, with no separate roof at the handoff. Keep the existing service wall solid above and around the doorway; the moving panel is 96 px high, slightly above the crew's 72 px character height. Preserve the hidden room, plug puzzle, elevator, and all other lab systems while correcting this entry section. |
| Design hypothesis | Tutorial 0-3 Brute device | Replace only the Brute's floor-smash puzzle with a smashable barrel on the first platform between the arriving crew and pressure plate, just beyond the landing-side wall. Suspend a fixed pulley in the air close to the pressure plate, with the weight hanging from the rope's right end. Breaking the barrel disconnects its anchor and releases the weight to fall under gravity to the deck. Treat it as a ragdoll-like dynamic body that tumbles and rolls clear when blocked by a character or object; Brute then grips and moves it onto the plate. Keep movement across the connected floors unrestricted. Playtest that the barrel is reachable, the weight reaches the floor, clears blockers, and the push route remains clear. |

## Further reading

- Rodrigo Monteiro, [The Guide to Implementing 2D Platformers](https://gamedev.net/tutorials/programming/general-and-gameplay-programming/the-guide-to-implementing-2d-platformers-r2936): movement, collision-model tradeoffs, and control of jump arcs.
- Gillian Smith, Mee Cha, and Jim Whitehead, [A Framework for Analysis of 2D Platformer Levels](https://eis.ucsc.edu/papers/smith-sandbox-08.pdf): level components, challenge areas, rhythm, pacing, and how cells connect through portals.
- [Level Design Principles for 2D Platformers](https://egmatic.com/blog/level-design-2d-platformers): a practitioner overview of mechanic teaching, jump envelopes, rhythm, visual signposting, and forgiving input. Treat its recommendations as heuristics and validate them against this game's controls.
- Jeffrey Chou, [Flow Theory: Example from Celeste](https://medium.com/@chow0531/flow-theory-336c9278dbd0): an example-based discussion of challenge, player skill, and low-cost retries. Its high-difficulty example is not a default target for this tutorial.
- Peter McDonald, [Run and Jump: The Meaning of the 2D Platformer](https://mitpress.mit.edu/9780262547390/run-and-jump/): how movement, pacing, and other formal choices communicate meaning.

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

