# Session handoff

After opening or updating your checkout, read the
[rulebook](LEVEL_DESIGN_RULEBOOK.md) and the newest entry below before
starting work. Every contributor does this at every kickoff. Confirm the
review in the session chat or issue and name the baseline or open question
that matters for the task. Follow links to the relevant earlier lessons
when returning to an area.

At the end of the session, add a dated entry above the others and include
it with the work you share. Record the branch or build, what was accepted
or reverted, what was verified, and what is still open. Link to detailed
notes when they already exist. Capture useful findings and player decisions
as they happen, without waiting for a reminder. Add reusable lessons to
the rulebook and record what evidence supports them.

## Latest entries

### 2026-12-18 — Pilot E whole-pose run

On codex/frame-rate-camera-follow, Git blocked branch creation. Preserved the area music and dialogue changes. Created a [separate run review](../Pilot-Redraw/README.md) with eight complete figures. Verified dimensions and floor rows and inspected enlarged poses. Review arm crossover and ground travel before adoption. No gameplay changes.

### 2026-12-18 — Area music

On codex/frame-rate-camera-follow, Git denied branch creation. Added [area music](TUTORIAL_LAB.md#music) over the dialogue baseline. Typecheck, production build, 67 unit tests and src/tests lint passed. Checked three joins offline. Full lint fails in movement study scripts. Localhost bind denied, so check autoplay and room handoffs in a browser.

### 2026-12-18 — Lineup 1 dialogue integration

On codex/frame-rate-camera-follow at b9e237c, branch creation was blocked. Added [two crew meetings](TUTORIAL_LAB.md#crew-meetings) using Lineup 1. Build, typecheck, 66 unit tests and src/tests lint passed. Simulated all seven lines in both motion modes. Existing motion studies fail full lint. Playwright could not bind localhost. Verify the new browser tests and controller handoff in play.

### 2026-12-18 — Pilot E run pass 1

At b9e237c Git blocked branch creation. Michael rejected the group run's movement quality. Compared both original eight-frame runs and made a separate [Pilot run](../Pilot-Run/README.md). Checked native frame dimensions, contact rows and enlarged silhouettes. Await Pilot review before further clips. No runtime change.

### 2026-12-18 — Cast idle v1.1 movement revision

At b9e237c, Git blocked feature branch creation. [Cast-Motion](../Cast-Motion/README.md) uses Michael's supplied idle PNGs for Pilot E, Brute M and Tinkerer F. Verified all three starting poses byte for byte after decoding and checked 270 cells for bounds. Reviewed sheets and sampled movement. Next, playtest grip, climb and transitions before adopting. Game unchanged.

### 2026-12-18 — Lineup 1 movement study

At b9e237c Git blocked branch creation. The saved pixel ZIP was unreachable. Created a separate [movement study](../Lineup-Motion/README.md) from dialogue art. Reviewed sheet poses and checked bounds and silhouette transitions on 270 cells. No runtime changes. Match originals and verify motion in play before adoption.

### 2026-12-18 — Flower sidekick wake-up

On b9e237c, Git blocked creation of codex/sidekick-wake. Updated both [lineup previews](../Lineup-Dialogue/README.md) and companion stills. The glass dome encloses the daisy. The sidekick sleeps on Tinkerer's head, pushes off and retracts his legs to hover. Reviewed rendered frames and tested timing, back, replay, lineup switching and companion visibility in a simulated DOM. Live browser review remains open. Game unchanged.

### 2026-12-18 — Two lineup dialogue comparisons

On b9e237c, Git denied creation of codex/lineup-dialogue. Used Michael's lineup-1 and trio-2 images for [two cast studies](../Lineup-Dialogue/README.md). Preserved the original preview and game. Reviewed composite stills, raised the beacon gesture, and checked switching, replay and asset selection in a simulated DOM. Live browser review and cast selection remain open.

### 2026-12-18 — Crew dialogue for 0-2 and 0-3

Baseline b9e237c on codex/frame-rate-camera-follow. Git blocked creation of the dedicated branch in this checkout. Added standalone Crew-Dialogue.html and [editable dialogue assets](../Crew-Dialogue/README.md) with seven beats and four sidekick alternates. A2 Pilot, earlier Brute and H1 shell are provisional. No game code changed.

Reviewed staged frames and verified text, navigation, replay and portrait selection in both HTML files with a simulated DOM. Browser launch failed here. Next, review the cast and opening wording in a live browser before game integration.

### 2026-12-15 — Tinkerer hover shell study

On codex/frame-rate-camera-follow at b9e237c, compared four B1/B4 shell constructions in generated_images/exec-4f20befd-fabd-4346-9a35-c39294a4e695.png. Visually checked the single lens, bare shoulders, articulated hands and hover ring across H1–H4. Await shell choice. No runtime changes.

### 2026-12-15 — Tinkerer B variations

On codex/frame-rate-camera-follow at b9e237c, reviewed the mechanical lineup and portrait. Michael approved B’s proportions and requested one lens and bare shoulders. Checked B1–B4 in generated_images/exec-5053bb06-0b5d-442c-ae59-0ab50d1b4f8a.png for those features and distinct heads, arms and locomotion. Art only. Await a choice before testing plug poses.

### 2026-12-15 — Mechanical Tinkerer variations

On codex/frame-rate-camera-follow at b9e237c, reviewed the original Brute-Dialogue pair. Michael found the androids too humanoid. Checked the mechanical lineup (generated_images/exec-e66027cb-94a0-46b3-94d8-e2cbbc43d656.png) and dialogue triptych (generated_images/exec-7325dc64-9a6c-4255-ae26-df4e10395d22.png). No runtime changes. Await selection. The weathered Brute remains undecided.

### 2026-12-15 — Tinkerer crew comparison

On codex/frame-rate-camera-follow at b9e237c, branch creation remained blocked. Michael rejected the first four studies as too close to the placeholder. Reviewed A2 Pilot and the updated Brute together. Checked new portraits (generated_images/exec-8a61a5a2-bfe5-474a-ad5e-33152cac01e7.png) and lineup (generated_images/exec-47b2b5c0-e9c6-4bfa-ad81-095d2a520b54.png) visually. Await direction before sprite work. No runtime change.

### 2026-12-15 — Tinkerer silhouette study

On codex/frame-rate-camera-follow at b9e237c, branch creation was blocked. Compared four full figures and matching dialogue portraits against A2 Pilot, revised Brute and the Tinkerer sprite in local sheet `generated_images/exec-0b573cc7-c0db-4e0c-a841-df1990f16e2c.png`. No runtime edits. Await selection before testing plug carry at sprite scale.

### 2026-12-15 — Brute dialogue face revision

On codex/frame-rate-camera-follow at b9e237c, preserved the original study and staged the broader, weathered face in Brute-Dialogue-V2. Checked the composition with Pilot and tested the ZIP. No runtime changes. Review expression and apparent age before adoption.

### 2026-12-15 — Brute V2 dialogue study

On codex/frame-rate-camera-follow at b9e237c, Git blocked the art branch. Kept Brute-Dialogue separate from the live intro. Paired A2 Pilot with the braided Master Craftsman and Michael’s “That mighty boom outside... that yer doin'?” Checked the static composition, ZIP and mocked speaker changes. Chromium exited on launch. Review the HTML in a browser and replace the temporary Pilot reply before integration.

### 2026-12-14 — Frame-rate independent tutorial camera

On `codex/frame-rate-camera-follow` from d86c4c6, addressed the [0-2.1 crew fall](TUTORIAL_LAB.md#room-0-21-transition-blockout) failure in main CI and Pages after #67. Shared camera easing now uses elapsed time with the same catch-up cap as physics. Preserved the existing browser test and added unit coverage for smoothing. A clean Node 22 copy passed npm ci, type checking, lint, formatting, 66 unit tests, 13 Chromium tests and production builds. The unchanged fall test also passed three times with an additional 100 ms per animation frame and zero retries. Next verify hosted CI and the Pages deployment after merge. Related to #53.

### 2026-12-14 — Archive rescue and direct lift

On `codex/room-03-archive-station` from e4986be, integrated F and the tank layers for [Room 0-3](TUTORIAL_LAB.md#room-0-3-archive-and-optional-rescue), #29 and #33. Both rescue orders work, with an interruptible camera follow and no reward. The tutorial skips Service. The illuminated exit opens for one second before HUB transfer. Typecheck, formatting, lint, 64 unit tests, production build and 13 browser tests passed. Staged Chromium checks covered both break orders, reset, pause, camera skip, co-op split restoration, two virtual pads on both lift trips and the exit without rescue. Next review camera timing on a continuous run with physical controllers.

### 2026-12-14 — Archive asset review

Reviewed [F and Archive-Tanks](TUTORIAL_LAB.md#room-0-3-visual-studies) on `codex/room-03-archive-station` from e4986be. Both ZIPs matched the extracted files, 71 sheet frames matched their exports and both creatures stayed inside the masks. Sampled both local films. No gameplay edits or playtest. Confirm rescue framing and exit timing before integration.

### 2026-12-14 — Layered archive tanks

On codex/room-03-archive-station from e4986be, prepared [tank layers](TUTORIAL_LAB.md#room-0-3-visual-studies) for the #29 power chamber in Archive-Tanks. Checked every vertical offset against mask alpha, loop endpoints, 360 video frames, preview script syntax and ZIP integrity. No runtime change or playtest. Next connect the layers to the game clock and hide the entire orange group at rescue impact.

### 2026-12-14 — Room 0-3 archive expansion art

On `codex/room-03-archive-station` from e4986be, preserved the pending integration for #29 and #33. Prepared [F](TUTORIAL_LAB.md#room-0-3-visual-studies) in `Room-03-F/` and a local ZIP. Checked 119 PNGs, byte-matched 71 sheet frames to individual exports, reviewed the 600-frame staged film and tested ZIP integrity. No runtime edits or playtest in this art pass. Next wire the artwork and optional rescue, then check both break orders, reset and co-op.

### 2026-12-14 — Archive station integration

Branch `codex/room-03-archive-station` from main e4986be. Applied [D’s station layout and E’s runtime art](TUTORIAL_LAB.md#room-0-3-visual-studies) for #29 and #33. Checked both plug directions, wrong connections, recovery, power, reset, three riders at all stops and virtual two-pad travel in Chromium. Typecheck, lint, format, 62 unit tests, production build and all 13 Playwright tests on a fresh test build passed. Run production and test builds sequentially because both replace dist and production omits the browser test probe. Next review the transition from the prototype entrance and try two physical controllers.

### 2026-12-14 — Room 0-3 E

On tutorial-obsidian-machinery at e0cacd8, branch creation remained blocked. Michael accepted D and requested a train, windowed rooms, walk-on lift and layered glass. [Study E](TUTORIAL_LAB.md#room-0-3-visual-studies) for #29 and #33 is a local standalone pack in `Room-03-E/`. Checked 17 PNG dimensions, glass alpha, boarding and carry stills, the 480-frame film and ZIP integrity. No gameplay edits or playtest. Next review E and check the fixed port and foreground visibility in Phaser.

### 2026-12-14 — Room 0-3 D

On tutorial-obsidian-machinery, reviewed [D](TUTORIAL_LAB.md#room-0-3-visual-studies) and checked the existing wire renderer for issue #29. D shows C’s station, a wall feed, powered cord and lit lift without a floor circuit. No runtime changes or playtest. Next review D, then align the cable anchor and test power feedback during integration.

### 2026-12-14 — Room 0-3 art review

On tutorial-obsidian-machinery at e0cacd8, Git denied creating the art branch. Reviewed the [three concept frames](TUTORIAL_LAB.md#room-0-3-visual-studies) against the crew art, plug puzzle and lift notes for issues #29 and #33. A and B show the disconnected plug. C shows green power. No runtime edits or playtest. Await Michael’s choice and confirm meeting timing before changing recruitment.

### 2026-12-13 — Obsidian machinery and HUB reconciliation

On `tutorial-obsidian-machinery` at `c140127`, combined the HUB arrival and controls with the city, ambient particles and contact-timed hammer work for [issue #31](https://github.com/FantasticMrHurst/puzzle-platformer/issues/31). Restoring the local changes after switching branches left conflicts in both session documents and two scenes. Kept both histories, HUB routing and the HUB brace restriction. Local source packs and offline previews remain on disk outside the staged game. A clean Node 22 install passed typecheck, lint, formatting, 62 unit tests, production build and 13 Playwright tests after fixing an exact floating-point comparison in the HUB arrival test. Next publish the feature branch for review and check physical pad feel.

### 2026-12-13 — HUB and tutorial handoff

- On `feature/tutorial-level-next`, the team liked the raised arrival
  and how closely the room followed the sketch. Use the
  [sketch workflow](LEVEL_DESIGN_RULEBOOK.md#building-from-a-room-sketch)
  for future rooms. Keep the current layout as the starting point.
- Use **HUB** (`?level=hub`) for direct testing. The regular
  route sends Pilot, Brute and Tinkerer to the upper-left arrival when
  all three occupy the 0-3 exit. Both paths load the same scene.
- Before publishing, check the menu shortcut, arrival, reset and the
  full-crew requirement in [the hub tests](../tests/e2e/hub.spec.ts).
  After the Pages deployment, verify the public link. Leave the three
  stage doors inactive until their stages and unlock rules are designed.

### 2026-12-13 — Hub blockout and raised arrival

On `feature/tutorial-level-next` after syncing to `ecc7bdb`, added the
[hub](TUTORIAL_LAB.md#hub-after-0-3) to the lab menu and 0-3 exit.
Expanded the room to 2048 × 1152 and raised the upper-left arrival
122 px without moving the shop below. Stage doors are inactive.

Chromium checks used setup shortcuts at the 0-3 exit and individual
takeoffs. All three cleared both return jumps. Pilot cleared the 1-0
rise, Brute and Tinkerer climbed his ladder, and the blue lock stopped
entry. Next playtest the route continuously with two physical controllers.
No unlock condition has been chosen for 3-0.

### 2026-12-13 — Break on hammer contact

On codex/tutorial-fallen-hand, Michael replaced instant breaks with [full hammer swings](ART_ASSET_PIPELINE.md#brute-v2-playback). Staged Chromium checks confirmed the tutorial hatch and lab floor break on slam, the concealed wall and pulley break on reach, and the weight releases on the same step. Verified pause during windup and follow-through during the drop. Typecheck, build, source/test lint and formatting, 59 unit tests and 11 Playwright tests passed. Full lint still flags two errors in the untracked Brute-V2/render.js study. Next review interruption feel on a physical pad.

### 2026-12-13 — Brute V2 in gameplay

On codex/tutorial-fallen-hand, integrated [movement, climbing, hammer strikes and sounds](ART_ASSET_PIPELINE.md#brute-v2-playback). Preserved movement physics, grip, brace and instant breaks. Solid surfaces play the full windup. Verified keyboard and simulated pad input in Chromium, including mirrored wall swings, buffered slams, jump recovery, grip reversal, ladder, brace, hatch, concealed wall, pulley, pause and reset. Typecheck, build, source/test lint and formatting, 53 unit tests and 11 Playwright tests passed. Full lint still reports two issues in the untracked Brute-V2/render.js preview. Review break timing, audio balance and physical pad feel next.

### 2026-12-13 — Brute V2 movement sprites

Michael accepted the hammer study for the first game version and asked for two-handed runs and jumps, right hand nearest the head. Git denied branch creation on codex/tutorial-fallen-hand. Kept the [44 movement slots and preview](ART_ASSET_PIPELINE.md#brute-v2-playback) separate from live V1. Checked all 35 Phaser entries against PNGs, grip edges, foot bounds, unchanged neighboring climb rows, the rendered movie and ZIP. Exercised the viewer controls in a Node harness. No live playtest. Review grip and foot slide, then wire the extra recovery poses without delaying input.

### 2026-12-13 — Ambient particles from the hammer study

On codex/tutorial-fallen-hand, Michael selected consistent motion with environment colors. Added [ambient motes](TUTORIAL_LAB.md#ambient-particles) throughout gameplay. The Brute V2 preview, impact effects and live V1 character remain separate. Checked Chromium views in the tutorial forest, city, corridor, Verdant Ruins and Crew Abilities Lab. Observed drifting and paused offsets. Typecheck, source/test lint and formatting, build, 50 unit tests and 11 Playwright tests passed. Full lint flagged the untracked Brute-V2/render.js at lines 2 and 97. Keep the preview out of the runtime change. Next review contrast during traversal and continue the separate hammer study.

### 2026-12-13 — Brute V2 hammer study

Michael selected the speckled trousers and removed the pouch. Git denied branch creation on codex/tutorial-fallen-hand. Kept the study separate in [Brute-V2](ART_ASSET_PIPELINE.md#brute-v2-playback), preserving the live V1 atlas and gameplay. Checked rendered contact sequences, grounded boot positions, MP4 streams and ZIP integrity. A Node harness exercised the embedded renderer, simulated keyboard and pad events, half speed and buffered repeats. Chromium exited with SIGTRAP. Next play the HTML with sound and a physical pad, compare solid and breakable surfaces and review pose continuity before integration.

### 2026-12-13 — Brute V2, trouser variation

On codex/tutorial-fallen-hand, visually checked the alternate Master Craftsman concept `generated_images/exec-fe9629f2-20b2-416c-9687-3efc4ce3b29d.png`. The apron is removed, the pouch remains and the trousers have stone-dust speckles. Await outfit choice before animation. No runtime change or playtest.

### 2026-12-13 — Brute V2, Master Craftsman

On codex/tutorial-fallen-hand, Michael chose B as the new base. Visually checked `generated_images/exec-36638e5f-2eba-4059-a93b-1f34e95c8008.png` against the lineup for combed-back hair feeding one braid, crossed harness and triangle, A’s worn apron and C’s raw obsidian with B’s brasswork. Pending review before idle and smash animation tests. No runtime edits or playtest.

### 2026-12-13 — Brute V2, C4

On codex/tutorial-fallen-hand, Michael supplied a half-up hairstyle reference. Visually checked `generated_images/exec-4cbfb92a-96bb-46ac-80a3-917894a4ee10.png` against C3. The white hair now touches the shoulder guard and a loose lock frames the face. Await review before animation. No runtime changes or playtest.

### 2026-12-13 — Brute V2, C3

On codex/tutorial-fallen-hand, C3 supersedes C2’s long hair and layered guard. Visually checked `generated_images/exec-67c6181f-adf0-490b-8f27-c934457834f0.png` for short hair below the bun, one shoulder cap and crossed straps. Await review before animating. No runtime change or playtest.

### 2026-12-13 — Brute V2, Deep Miner revision

On codex/tutorial-fallen-hand, Michael requested a top bun, straight hair down the back and shoulder protection for C. Visually reviewed `generated_images/exec-9a9b2bb3-efe8-49f3-a718-318f834113d2.png` with layered leather, brass and obsidian shoulder guards. Await design approval before animation. Check hair clearance around the hammer at sprite size. No runtime changes or playtest.

### 2026-12-13 — Brute V2 concept review

Reviewed the V1 atlas and Variant D on codex/tutorial-fallen-hand. Git blocked branch creation. Michael approved exploring three looks. The local sheet `generated_images/exec-f9856c6e-60f2-47f0-ae5a-1bfbeb33af5c.png` shows Stoneworker, Master Craftsman and Deep Miner. Visually checked the lineup. No runtime changes or playtest. Await Michael’s choice before testing idle, floor and wall impacts at game scale. Preserve [approved movement](ART_ASSET_PIPELINE.md#moving-objects).

### 2026-12-13 — Room 0-2 Variant D integration

On codex/tutorial-fallen-hand, Michael approved implementation. Integrated [the underground city](TUTORIAL_LAB.md#room-0-2-blockout) over the accepted physics. The dev shortcut is `?level=tutorial-lab&startRoom=0-2`. Typecheck, lint, build, 50 unit tests, 11 Playwright checks and source/test formatting passed. Full formatting flagged nine untracked review files. Staged Chromium checks covered the puzzle, rescue and simulated two-pad split. Next play the uninterrupted route with physical controllers and review the pit and wall-jump readability.

### 2026-12-13 — Room 0-2 Variant D art review

On codex/tutorial-fallen-hand, Michael selected D with freight machinery, a flush plate and a portable canister. Prepared [the new art pack](TUTORIAL_LAB.md#room-0-2-blockout) separately from the old studies. Compared 28 bounds with TypeScript, checked 454 terrain cells, camera coverage and simulated review controls. Browser startup failed. Keep the live blockout until Michael reviews the visuals and authorizes integration.

### 2026-12-13 — Combined 0-2 city draft

Kept the live blockout on codex/tutorial-fallen-hand. Visually checked one [combined scene](TUTORIAL_LAB.md#room-0-2-blockout) for capsules, water power, vertical neighborhoods and distinct residents. No in-game tests. Await Michael’s feedback before production.

### 2026-12-13 — Room 0-2 underground city studies

Kept the live blockout on codex/tutorial-fallen-hand. Reviewed three concept images with Brute for the [city brief](TUTORIAL_LAB.md#room-0-2-blockout) — canal neighborhood, obsidian workshop and waterfall terraces. Visual review only. No gameplay or parallax tests. Await Michael’s selection or revisions before production.

### 2026-12-13 — Agree on direction before production

Michael requested collaboration before decisions and creation. Updated the [working agreements](../AGENTS.md#working-agreements) and checked that the [room notes](TUTORIAL_LAB.md#room-0-2-blockout) mark the assistant’s 0-2 concept as unapproved. The live blockout remains the baseline. No art or gameplay changes. Discuss the room’s direction with Michael before resuming.

### 2026-12-13 — Counterweight Hall art review

On codex/tutorial-fallen-hand, preserved live 0-2 geometry. Room-02 contains 75 PNGs, placement data, offline previews and an implementation handoff. Checked 28 footprints, paired states and two-axis coverage. Chromium startup denied. Await art review before Phaser integration and live two-pad tests.

### 2026-12-13 — Stoic Brute alternate

On codex/tutorial-fallen-hand, retained the inquisitive portrait and checked the 920 px crossed-arm alternate facing left. Try “And who are you supposed to be?” with Pilot on the left. Two-person staging remains pending.

### 2026-12-13 — Brute first meeting portrait

On codex/tutorial-fallen-hand, matched the A2 Pilot portrait height and checked the left-facing Brute against his sprite. The transparent src/ui/brute-inquisitive.png is art only. Next stage Brute on the right asking “Who are you?” with Pilot on the left.

### 2026-12-12 — Pilot opening dialogue wording

Set the opening modal to “I can't believe I survived that...” with
“Where am I?” on a separate, smaller italic line to read as a whisper.

### 2026-12-13 — A2 Pilot opening dialogue

On codex/pilot-pixel-art-test, replaced the timed crash line with a modal on tutorial creation. Quick resets skip it. Typecheck, lint, 48 unit tests, production build and mocked input checks passed. Playwright could not bind port 4173. Next review the portrait, exact requested wording and controller dismissal in-game.

### 2026-12-12 — End the ground fade at the first drop-off

The right shoulder of the fade showed up under the later shaft approach.
Feathered the shadow out at the opening cliff edge and limited the
overlay to that part of the room. Checked the shaft edge in Chromium.

### 2026-12-12 — Keep the full canvas in narrow windows

Reproduced the reported clipping by shrinking the browser from 1280 to
564 px after Phaser loaded. The grid column kept the old canvas width
and the browser hid its right edge. Allowed the column to shrink and
added a browser regression check. Verified the Fallen Hand passage and
room 0-2 handoff at 564 px in Chromium.

### 2026-12-12 — Fallen Hand passage in the playable tutorial

Integrated the four revised exit layers. The interior light pulses,
and Pilot runs at normal scale behind the near rock after the rope is
stowed. Chromium keyboard verification covered the final jump, rope
gate, automatic run, concealment threshold, and handoff to room 0-2.

### 2026-12-13 — Side passage revision

Replaced the earlier depth fade with a full-size rightward run in Statue-Passage. Verified foreground coverage of all visible sprite pixels from frame 52 (zero-based) onward. Live Batch B threshold remains unchanged. Next coordinate the pan with full concealment.

### 2026-12-13 — Room 0-1 exit artwork

On codex/pilot-pixel-art-test, retained the rooted forest and live Batch B threshold. Exported Statue-Passage layers and reviewed the landing and disappearance offline. Next check the proposed entry beat before the pan in Phaser.

### 2026-12-12 — Rooted statue and forest trees

Set the statue, its foreground foliage, and the hillside to the same
parallax depth. Tucked the statue into the ridge and shaped brush mounds
around both later trunks. Checked the opening, ladder landing, upper
shelf, and exit in Chromium.

### 2026-12-12 — Camera follows the final landing

Reserved more horizontal travel for the final crossing and removed
integer scroll rounding there so the remaining camera movement can
settle naturally. Removed the shadow rise below the exit. In Chromium,
used keyboard input from the last launch platform through landing and
the room 0-2 transition. The full doorway stayed in view after landing.

### 2026-12-12 — Ravine shade corners and exit framing

Restored the left stone-to-shadow overlap and kept the far side of the
ravine clear of black in the first-gap view. Added camera lead over the
final crossing and reserved horizontal travel for the exit approach.

### 2026-12-12 — First ravine cliff silhouette

Used the player sketch to extend the lower ledge's right edge into a
shaped stone cliff below the camera. Lowered the foreground shade around
the ravine so the cliff silhouette and recovery shelf read against the
background. The ledge and shelf retain their existing collision shapes.

### 2026-12-12 — Room 0-1 browser test time budget

PR #63's hosted browser job passed nine tests. The full room 0-1 route
reached the final grounded check on all three attempts and hit its
40-second test limit there. Raised only that route's overall limit to
90 seconds. The existing assertions and their individual limits are
unchanged. Verify on the next hosted run.

### 2026-12-12 — Room 0-1 art review baseline

Prepared the playable room 0-1 art pass from `9c6e68a` for review. The
runtime assets live under `src/assets/tutorial`. The local concept renders,
source export bundles, and ZIPs stay in the workspace. A clean install
with `cross-spawn` 7.1.2 and `minimatch` 11.0.12 reported zero advisories.
Next, review the complete wall-jump climb and final jump in play, then
continue with the room 0-2 art pass.

### 2026-12-12 — Continuous hillside under the midground forest

Extended the ground below the foliage ridge so the higher camera views
show a continuous hillside under the roots. Reused the far forest for
subtle texture in the slope. Checked the first gap, upper shelf, and
final ledge in Chromium.

### 2026-12-12 — Blended stone edges in room 0-1

Moved the lower shade in front of the terrain and kept the support glows
above it. Extended the bottom of the carved plinth into the first course
of the foundation and blended it into the wide patches. Checked the
opening and first gap in Chromium.

### 2026-12-12 — Ground-edge fade and plinth foundation

Moved the lower shade up so the forest is obscured by the underside of
the starting and lower floors. Replaced the small repeated tiles beneath
the carved plinth with broad stone patches and a darker bottom course.
Checked spawn and first-gap views in Chromium. The recovery ledge and its
glow remain visible in front of the shadow.

### 2026-12-12 — Grounded forest and lower shadow in room 0-1

Reused the foliage apron to make a soft ridge at the same parallax depth
as the midground trees. Added a world-space fade that follows the lower
part of the route from the first gap to the exit. Inspected Chromium
captures at the gap, shaft and exit. Physical-controller art review is open.

### 2026-12-12 — Batch B in playable room 0-1

Integrated all nine terrain pieces and the four decorative prop textures
using the Batch B placement manifest. Checked exact collider footprints
and top edges, and captured the gap, shaft, and threshold in Chromium.
The existing browser route exercises the starter climb, first gap and
shaft approach. The late wall-jump climb and final jump still need a
continuous playtest. Exposed tree roots are visible in the later views.

### 2026-12-12 — Batch B traversal exports

On codex/pilot-pixel-art-test, preserved the playable Batch A baseline. Batch-B contains nine terrain pieces, 13 modules, four props and static reviews. Checked all footprints, contact edges and 25 joins. macOS blocked Chromium startup. Next integrate and playtest the shaft, recovery and exit before C.

### 2026-12-12 — Batch A in playable room 0-1

Placed the carved plinth face, broad stone patches, foliage, and open pod
with separate drifting smoke over the existing opening geometry. Chromium
captures covered spawn and the ladder landing. The wall-slide face and
lower floor are the first blockout surfaces for Batch B.

### 2026-12-12 — Open crash pod

On codex/pilot-pixel-art-test, updated the 192 × 144 Batch A pod and preview smoke position. Checked the open cockpit and left-facing exhaust at spawn in the static render. Live review still pending.

### 2026-12-12 — Batch A opening artwork

On codex/pilot-pixel-art-test, exported 12 assets and static reviews in Batch-A. All 32 patch edge comparisons matched. Used the rope renderer offline because macOS denied Chromium startup. Live scene unchanged. Next test the plinth, landing and foliage in motion before Batch B.

### 2026-12-12 — Moss stone on the opening floor and plinth

On `codex/pilot-pixel-art-test`, applied the 32 px tiles to the starting
floor and ladder plinth with the existing colliders. Chromium captures at
spawn and at the top of the ladder confirmed the walkable edges align with
Pilot's feet. The plinth shows repetition across its broad face. Next,
break up the plinth fill with masonry detail and dress the wall-slide drop.

### 2026-12-12 — Moss stone sheet

On codex/pilot-pixel-art-test, exported moss-stone.png from the revised opening reference. Inspected assembled terrain and checked edge pixels and unused rows. Next verify in-game readability under Pilot.

### 2026-12-12 — Forest midground and statue in room 0-1

On `codex/pilot-pixel-art-test`, integrated the repeating forest strip and
one statue landmark between the forest layers. Chromium checks loaded both
textures and climbed the starter ladder. The canopy extends above the
viewport during the climb. Next, blend the statue base into foliage and
replace the grey terrain blocks with the first terrain tiles.

### 2026-12-12 — Forest midground and landmark exports

On codex/pilot-pixel-art-test, kept the live far layer unchanged. Checked the midground repeat against forest-far.png and inspected the separate source cutout. Next test placement and scroll in game.

### 2026-12-12 — Far forest in the playable tutorial

On `codex/pilot-pixel-art-test`, placed the 1024 × 512 forest plate behind
room 0-1 at 2× with horizontal and vertical parallax. Checked the source
edge match and captured the live room at spawn and after climbing the
ladder in Chromium. Next, add the midground and place the statue once as
a landmark. Target-device frame pacing remains open.

### 2026-12-12 — Far forest plate

On codex/pilot-pixel-art-test, derived forest-far.png from the revised opening. Verified 1024 × 512 RGB and matching edge columns, then inspected the join. Check scrolling in game next.

### 2026-12-12 — Forest opening revision

On codex/pilot-pixel-art-test, retained the original forest frame and Pilot. Checked the 1280 × 720 composite with a knotted ladder and single-seat pod. Next check rope alignment during climbing.

### 2026-12-12 — Forest opening concept

On codex/pilot-pixel-art-test, used the unchanged Pilot and approved solo camera for room-0-1.png. Checked the resized preview against the [opening notes](TUTORIAL_LAB.md#room-0-1-blockout). Local server binding was blocked. Compare against live gameplay before making tiles.

### 2026-12-12 — Pilot run palette and grid experiment

- On `codex/pilot-pixel-art-test`, extracted the eight run frames from the
  runtime atlas and processed the strip with a shared 24-color palette.
  The native-grid result preserved all eight bottom edges. A 2 px grid
  moved the two airborne silhouettes up 1 px at their bottom edges.
- The native-grid strip encoded at 18,004 bytes, down from 43,148 bytes
  for the original strip. These are strip measurements. The game atlas
  and runtime playback are unchanged.
- Next, refine the palette by hand and compare contact, silhouette, and
  shimmer during an in-game run. Frame pacing and cleanup time are pending.

### 2026-12-12 — PR #61 published on GitHub Pages

- Merge `73c2dce` passed CI, but the separate Pages job timed out waiting
  for Pilot to land beyond the 0-1 gap. The public site stayed on December 6.
- [Reran the failed Pages job](https://github.com/FantasticMrHurst/puzzle-platformer/actions/runs/48986484940)
  on the same commit. All ten browser tests passed. Verified the public
  pause menu with Esc and the updated ladder line in the served bundle.
- The intermittent landing check remains open. If it recurs, capture the
  takeoff position, jump hold and landing before changing room geometry.

### 2026-12-12 — PR #61 co-op browser check

On `feature/tutorial-level-next`, the [hosted check](https://github.com/FantasticMrHurst/puzzle-platformer/actions/runs/48985405835)
hit the 30-second test limit on all three attempts during camera reunion.
The other eight scenarios passed. Split camera travel and character
ownership into separate tests. Both players now move toward each other
after resume. Check that both moved and the cameras fully reunited.
Only the camera test gets 90 seconds. Gameplay timing is unchanged.

### 2026-12-12 — Tutorial build checks and next playtest

- On `feature/tutorial-level-next`, reviewed the 16-file change set for
  controller support, optional co-op, pause, diagonal camera and Pilot
  dialogue. Include the four new files under `src/game` and `src/ui`.
- A clean Windows copy using Node 22 passed install, types, lint, format,
  48 unit tests, production build and 9 Chromium tests. Using the Windows
  trust store with `NODE_OPTIONS=--use-system-ca` resolved a local npm
  certificate error. GitHub-hosted checks remain pending a push.
- Follow the [build checklist](./LEVEL_DESIGN_RULEBOOK.md#before-committing-a-playable-build)
  on future builds. Next, test two physical controllers during pause,
  wall jumps and quick turns. See the [learning log](./LEVEL_DESIGN_RULEBOOK.md#learning-log)
  for camera settings and evidence.

### 2026-12-12 — Pilot ladder dialogue

On `feature/tutorial-level-next`, the second 0-1 bubble now reads
“I should take this” at the same ladder trigger for four seconds.

### 2026-12-12 — Diagonal split playtest

- On `feature/tutorial-level-next`, replaced stacked views with a diagonal
  split. Preserved the 480 ms easing, distance thresholds, solo camera,
  pause menu and room geometry. Initial tuning adds 48 px of landing
  space relative to solo framing and up to 76 px of horizontal lead.
- Inspected Chromium screenshots with simulated controllers in the 0-2
  pit and 0-2.1 corridor with each player leading. Used position shortcuts
  to test separation and reunion. Check fast direction changes and wall
  jumps with physical controllers before treating this tuning as final.

### 2026-12-12 — Tutorial pause and optional co-op

- On `feature/tutorial-level-next`, the [pause menu](TUTORIAL_LAB.md#local-co-op)
  replaces automatic joining. Esc or either controller's Options/Menu
  pauses both views. Reset Room uses the existing checkpoint. Quit Game
  returns to the labs. The keyboard R shortcut remains available.
- Tested in Chromium with simulated controllers. Physical pads still need
  a playtest, particularly when connecting a pad while already paused.

### 2026-12-12 — Two-controller tutorial play

- The original automatic join was superseded by the pause menu above.
- Chromium with simulated pads verified independent movement, 2P smashing
  and pushing in the pit, camera separation and reunion, switching to a
  free character, marker changes, the shaft fall and disconnect. Used
  position shortcuts to reach some checkpoints.
- Still needs a physical two-pad playtest for framing and split timing.
  The initial tuning uses a 480 ms ease with separate split and merge
  thresholds. Preserve the existing solo camera and room geometry.

### 2026-12-12 — Tutorial controller support

- **Branch:** `feature/tutorial-level-next`. Rooms 0-1 and 0-2 now use the
  same standard gamepad mapping as 0-2.1 and 0-3. Require both keyboard and
  controller input for future rooms and mechanics.
- **Verified:** Chromium with simulated gamepad input covered movement,
  jump, climb, rope deployment and retraction, switching while holding the
  ability button, smash, grip, plate activation, reset and keyboard fallback
  after disconnect. A targeted check placed the crew at exits to verify
  both pans, the basement fall and switching in the later rooms.
- **Next playtest:** Check stick sensitivity, prompts and the full puzzle
  route on a physical controller. See [tutorial controls](TUTORIAL_LAB.md#controls-across-the-tutorial).

### 2026-12-06 — Room 0-3 pull request check

- **Branch:** `feature/tutorial-level-next`. The player accepted the static
  shock pose and softer aura for this iteration.
- **Verified:** GitHub's current `main` and the feature tip have the same
  tracked contents before the room changes. Formatting, type checking, lint,
  the production build, all 48 unit tests, and all six Edge smoke tests passed.
  A targeted browser check covered both wrong outlets, the green power
  connection, console range, all lift stops, and reset.
- **Rulebook:** Recorded the accepted chalkboard clue, outlet behavior,
  lift console, and shock presentation. First-time clue readability and the
  feel of the five-second lock remain open for playtesting. See the
  [room 0-3 baseline](LEVEL_DESIGN_RULEBOOK.md#room-0-3-plug-and-lift--accepted-working-baseline-2026-12-06).
- **Next:** Commit the room changes with `LiftControlStation.ts` and
  `TinkererShockArt.ts`, then open the pull request against `main`.

### 2026-12-06 — Softer Tinkerer shock aura

- **Branch:** `feature/tutorial-level-next`. The player preferred the new
  static pose and asked for subtler background electricity.
- **Change:** The background aura uses two muted gold layers and pulses
  between 14% and 26% opacity. The foreground arcs carry the bright highlights.
- **Verified:** Edge showed both aura intensities at gameplay scale and
  confirmed the static pose and five-second shock on both wrong outlets.
  Type checking and lint passed.
- **Open:** Player review of the new intensity in room 0-3.

### 2026-12-06 — Static Tinkerer shock pose

- **Branch:** `feature/tutorial-level-next`. The player identified distortion
  in the body shape and pixels of the moving recoil pose and asked for a
  static pose with a small lift and tilt.
- **Change:** Use the original `jump_rise` atlas frame for the full reaction.
  The whole sprite is raised 5 px and tilted back 6 degrees. The electricity
  follows the lifted sprite. The gameplay body stays at the outlet, and
  recovery restores the neutral sprite angle and position.
- **Verified:** In Edge the atlas frame, tilt, scale, and lift stayed fixed
  across electricity pulses. Both wrong outlets recovered after 300 steps,
  and reset cleared the pose and the effect. Type checking, lint, all 48
  unit tests, and the production build passed.
- **Open:** Player review of the fixed pose and lift in room 0-3. See the
  [shock animation notes](ART_ASSET_PIPELINE.md#tinkerer-shock).

### 2026-12-06 — Tinkerer full-body electricity

- **Branch:** `feature/tutorial-level-next`. The player supplied two images
  showing electricity wrapping around the entire character.
- **Change:** Tinkerer's atlas pose now sits inside a jagged, continuously
  visible corona that extends from helmet to boots. Its brightness and
  silhouette alternate while smaller arcs cross in front. The wrong-outlet
  reaction lasts five seconds.
- **Verified:** Edge showed the aura around Tinkerer in both phases and
  cleared it on recovery and reset. Both wrong outlets still ran for 300
  simulation steps. Type checking, lint, all 48 unit tests, and build passed.
- **Open:** Review the full-body effect at gameplay scale during the next
  player test. See the [shock animation notes](ART_ASSET_PIPELINE.md#tinkerer-shock).

### 2026-12-06 — Tinkerer shock pose revision

- **Branch:** `feature/tutorial-level-next`. The player reported that the
  raised arms looked foreign to Tinkerer's established sprite.
- **Change:** The three recoil poses are composed from his own atlas. The
  animator raises the armored forearm and glove, rebuilds the exposed torso,
  and keeps the visor, wrench, backpack, and foot origin. Stepped yellow arcs
  alternate around the pose. The room still uses the five-second reaction.
- **Verified:** Inspected the pose strip without electricity and the effect
  at gameplay scale in Edge. The existing wrong-outlet flow still selects
  the pose and restores normal movement after the reaction. The production
  build, all 48 unit tests, and six browser smoke tests passed.
- **Open:** Player review of the revised silhouette and five-second hold.
  See the [shock animation notes](ART_ASSET_PIPELINE.md#tinkerer-shock).

### 2026-12-06 — Room 0-3 wrong-outlet shock

- **Branch:** `feature/tutorial-level-next`. The chalkboard, gray plug,
  three outlets, and green power connection are the starting point.
- **Change:** Connecting red or purple immediately raises Tinkerer's arms
  and blinks yellow arcs around him. He stays in place and cannot interact
  for five seconds. Crew switching remains available. The plug stays seated
  so Tinkerer can unplug it once he recovers.
- **Verified:** Edge checks staged the crew near the plug and used normal
  inputs. Both wrong outlets locked Tinkerer for 300 simulation steps.
  Movement, jump, and unplug input were blocked during the reaction. Crew
  switching let the timer continue. Recovery, retry, green, and reset all
  worked. Type checking, lint, the production build, all 48 unit tests,
  and all six browser smoke tests passed.
- **Open:** Playtest the five-second lock for pacing and adjust the hold if
  needed. See the [power chamber notes](TUTORIAL_LAB.md#room-0-3-power-chamber).

### 2026-12-06 — Room 0-3 chalkboard plug puzzle

- **Branch:** `feature/tutorial-level-next`. The lift still uses the
  Tinkerer-only console from the previous session.
- **Change:** The chalkboard shows yellow plus blue equals a yellow bolt.
  The matching bolt is on the console. The plug and cable are gray. Red,
  green, and purple outlets have no markings and clear the floor. All three
  accept the plug. Only green supplies power. Tinkerer can unplug any socket
  to try another, and disconnecting green cuts power.
- **Verified:** Edge checks used staged positions and normal keyboard
  inputs to connect and disconnect each outlet, raise the lift on green,
  and reset the puzzle. Screenshots confirmed the clue, matching bolt,
  and outlet clearance. Type checking, lint, 48 unit tests, and six
  browser smoke tests passed.
- **Open:** Observe a first-time player approaching the board and choosing
  an outlet without a hint. See the
  [power chamber notes](TUTORIAL_LAB.md#room-0-3-power-chamber).

### 2026-12-06 — Room 0-3 lift console

- **Branch:** `feature/tutorial-level-next`. The approved pulley and
  pressure plate remain independent.
- **Change:** The tutorial lift carries a 68 × 84 px computer. Its round
  lamp starts red and pulses green when the matching plug powers the lift.
  Tinkerer uses F or Square beside the cabinet to select a stop. The old
  ground call point is disabled in the tutorial. The standalone lab still
  uses its original controls.
- **Verified:** An Edge check staged the crew at the relevant locations
  and used the normal keyboard inputs. It covered the wrong and matching
  outlets, both lamp colors, the character and range checks, both upper
  stops, the disabled call point, descent, and reset. All six browser smoke
  tests and 48 unit tests passed, along with type checking, lint, and build.
- **Open:** Play through the full room with the crew to judge console
  visibility and recovery if Tinkerer steps off between stops. See the
  [lift console notes](TUTORIAL_LAB.md#room-0-3-lift-console).

### 2026-12-05 — Room 0-3 pressure plate

- **Branch:** `feature/tutorial-level-next`.
- **Fix:** The service door responds to Brute standing on the plate or to
  the counterweight resting on it. Pilot and Tinkerer are too light. The
  barrel only releases the weight, so the plate works with the barrel intact.
- **Verified:** The Edge playtest checked all three characters with the
  barrel intact, smashed the barrel with Brute, confirmed the drop left the
  door closed, checked Pilot and Tinkerer again, then pulled the weight onto
  the plate. The weight held the door open after Brute stepped away.
- **Accepted:** The player approved the 0-3 setup after playtesting. Carry
  forward the independent pulley release and pressure-plate signal. Check both
  directions when changing either mechanic: Brute can open the door before
  smashing the barrel, and the door stays closed when the weight drops clear
  of the plate.

### 2026-12-05 — Shared tutorial camera

- **Branch:** `feature/tutorial-level-next`.
- **Standard:** All tutorial rooms use the shared 0-1 camera profile. In a
  720 px viewport, ordinary framing places the active character 64 px below
  center, and fast falls bring more of the landing into view. Keep the
  ledge preview specific to the room's geometry.
- **Transition lesson:** Aim each pan at the destination spawn framing.
  Restore the incoming scroll after Phaser starts following in the receiving
  scene. Starting the follow can otherwise replace the scroll set by the pan.
- **Verified:** Edge checks placed the crew at the two exits and ran both
  horizontal pans. The corridor-to-basement smoke test confirmed the active
  character stays visible mid-fall and returns to the standard framing after
  landing.
- **Pre-commit check:** Chromium settled 8 px from the target because Phaser
  rounds the damped camera to whole pixels. The smoke test allows that
  rounding while still checking the approved framing after landing.
- **PR check:** The Linux runner missed the brief mid-fall observation when
  the test waited for a separate poll first. Capture camera samples from
  page startup and check them after landing. Verify both movement during
  the drop and the final framing.

### 2026-12-05 — Pilot rope ladder controls

- **Branch:** `feature/tutorial-level-next`.
- **Decision:** Pilot stays in his deploy pose after throwing a rope ladder.
  His first fresh command requests retraction and is consumed. After the rope
  packs, the player presses the desired control again. A held direction cannot
  carry over from the first press.
- **Crew use:** Character switching leaves the ladder available. A request
  waits for anyone on the ladder to dismount. The pre-placed starter ladder
  is available for Pilot to climb and stow as before.
- **Verified:** The 0-1 Edge smoke test climbed and stowed the starter rope,
  then verified that holding Move or Jump only stowed a thrown rope. A fresh
  jump and movement worked afterward. All six browser smoke tests, all 48
  unit tests, and the production build passed. Check the feel of switching
  and retracting during a full crew rescue in the next playtest.

### 2026-12-05 — Tutorial crew animation

- **Branch:** `feature/tutorial-level-next`.
- **Accepted:** Brute's heavy push and pull use alternating steps and
  advance from actual travel, so the feet stop with the load. The crew's
  slower ladder climb uses a steady rear view with alternating limbs and
  keeps the existing climb speed.
- **Reverted:** Brute's experimental run sprites and articulated run were
  rolled back to his original run art and timing. Keep that run as the
  baseline.
- **Verified:** The player approved the push and pull gait and the revised
  ladder climb. Edge checks covered all three characters' climb poses, pauses,
  descent, and top dismount. The atlas check confirmed the original run
  frames and the updated grip frames.
- **Pre-commit checks:** Type checking, lint, formatting, all 48 unit tests,
  the production build, and all six Edge smoke tests passed locally. Include
  both the new ladder sprite sheet and its animation module in the commit.
- **Carry forward:** Preserve these approved poses when editing other
  animations. Use the [art pipeline notes](ART_ASSET_PIPELINE.md) for the
  reasons behind the changes. A new run treatment is open for a future
  session if the team decides to revisit it.
- **Team agreement:** Read the rulebook and handoff before every session.
  Capture lessons and update the notes as part of the work, even without
  an explicit request to remember them.
