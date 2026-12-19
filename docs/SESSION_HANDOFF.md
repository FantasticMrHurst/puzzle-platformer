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

### 2026-12-19 — Family playtest

Based `codex/family-playtest` on 4ba246a for [#37](https://github.com/FantasticMrHurst/puzzle-platformer/issues/37). Michael prioritized the three tutorial rooms and approved publishing after checks. The [playtest notes](TUTORIAL_LAB.md#family-playtest) cover the clean game view, contextual prompts, roster lamps, level cards and HUB scenery. Brute’s existing “that yer doin'?” was verified on screen.

Node 22 typecheck, lint, formatting, 67 unit tests, 24 Chromium tests and production build passed. Reviewed staged keyboard play, partial and full exits, dialogue, overlays and handoffs in Chromium. Co-op tests used simulated controllers. The hosted runner exceeded the old 10-second combined card and fall check. Check the Archive title and its removal separately before asserting landing and camera motion. Check CI and Pages, then collect family feedback on traversal and cue clarity with physical controllers.

### 2026-12-19 — Game audio normalization

Based `codex/audio-normalization` on main 5657003 ([#86](https://github.com/FantasticMrHurst/puzzle-platformer/issues/86)). Michael approved balancing by category. Measured all 21 active recordings and calibrated a shared [audio mix](AUDIO_MIX.md). The three area themes match within 0.2 LU. Raised the quieter crew landings and plug cues, left headroom for strong impacts, and kept wildlife and workshop taps subtle. The original sources, timing, loop joins, and saved volume settings are preserved.

A clean offline Node 22 install passed typecheck, lint, formatting, 67 unit tests, the production build and all 24 Chromium tests. Additional live Chromium probes confirmed title, forest, cavern, archive and HUB playback gains at default and full Music volume, mute in the scenes, panel pop at full Effects volume, and jungle ambience and all three landings at full, half and muted Effects volume. Conservative peak estimates for overlapping scenes remained below clipping at maximum settings. Next listen through the full tutorial and HUB with speakers or headphones to confirm the artistic balance.

### 2026-12-18 — Cavern shortcut and audio browser checks

Based fix/cavern-shortcut-smoke on the #84 merge (fd7e5ac). CI #144 expected dialogue on a guide-off shortcut. Deployment #55 also timed out in two audio tests. Check direct entry without dialogue, isolate landing checks by room and allow 60 seconds for the volume reload test. Typecheck, lint, 67 unit tests and build passed. Playwright discovered 24 tests but local port 4173 was blocked. Verify browser execution in CI before merging and check Pages afterward.

### 2026-12-18 — Music during dialogue

On feature/tutorial-dialogue-and-music from main 84f0e9f, kept area playback active during paused dialogue. Build, lint, formatting, typecheck and 67 unit tests passed. Localhost binding blocked Playwright. Verify sound through the city and recruitment meetings in a browser.

### 2026-12-18 — Tutorial dialogue and music

Based feature/tutorial-dialogue-and-music on 84f0e9f. Added [crew meetings and area music](TUTORIAL_LAB.md#crew-meetings-and-area-music) alongside the current title, effects and volume settings. Typecheck, lint, formatting, 67 unit tests and build passed. Localhost bind failed before Playwright could start. Run browser CI and listen through the wreck, city and hub transitions.

### 2026-12-17 — Xbox labels in the opening guide

Michael chose separate Keyboard and Xbox Controller columns. Removed PlayStation button names and icons from the guide. The Continue button displays Enter or A. Verified the labels and keyboard acknowledgment in Edge and refreshed the local preview.

### 2026-12-17 — Shared crew landings and character changes

Moved Pilot, Brute, and Tinkerer landing playback to the shared character touchdown path. It plays their existing cues after jumps throughout the tutorial, hub, and crew labs. Reset clears the pending jump, and small floor contacts without a jump stay quiet. The revised levels and Effects control carry across scenes.

Added the [shared character rule](LEVEL_DESIGN_RULEBOOK.md#character-changes-apply-across-the-game) to the kickoff checklist. Major character changes are global unless Michael explicitly scopes an exception. A browser regression exercises all three cues across rooms and shortcuts, including direct starts in 0-1, 0-2, 0-2.1, 0-3, and the hub. The regression, type checking, lint, formatting, production build, and 67 unit tests passed.

### 2026-12-17 — Landing cues above the archive music

Checked six normal Room 0-3 jumps with Effects at 100 percent. Each touchdown triggered the intended sound, but Pilot and Tinkerer peaked below the room music and Brute had little margin. Raised only the three landing gains by approximately 7–10 dB. In Edge, short and full jumps for all three crew members triggered exactly one cue at the revised level. Type checking, the production build, and 67 unit tests passed.

### 2026-12-17 — Opening control guide

On `codex/tutorial-control-guide` from `73b9e9f`, added a pause-style Controls panel immediately after the wreck shot and before Pilot's dialogue. It shows keyboard and controller bindings in separate columns. A fresh Enter press or the controller's south button acknowledges the guide. The existing Pilot dialogue continues before gameplay.

Verified the keyboard and standard-gamepad flows in Chromium, including a held controller button across the wreck cut, and checked the guide at desktop and narrow widths in Edge. Formatting, lint, type checking, the production build, and all 67 unit tests passed.

### 2026-12-17 — Approved tutorial audio update

Michael approved Brute's replacement landing cue for GitHub. The feature branch includes the sparse 0-1 wildlife, the continuous 0-2 hallway track, and the archive's plug, rescue, landing, glass, and lift cues. The source notes credit the edited game assets. Formatting, lint, type checking, the production build, all 67 unit tests, and all 19 browser tests passed.

### 2026-12-17 — Clearer Brute landing sound

Replaced the cloth-damped book impact with a shoe contact recorded on concrete with clothing rustle. The edit keeps a low thud and retains more of the audible attack at the existing gain. Verified in Edge that a short tap and a held jump each play the new cue once when Brute lands. Type checking and the production build passed. See [audio sources](../src/assets/audio/tutorial/SOURCES.md).

### 2026-12-17 — Brute landing level

Raised only Brute's Room 0-3 landing gain from 0.027 to 0.04 after playtesting. His low, muffled thud needed more gain to sit alongside Pilot's boot scuff and Tinkerer's clink. Verified playback at the adjusted gain in Edge, and type checking and formatting passed.

### 2026-12-17 — Character-specific landing sounds

Replaced the two shared archive landing effects with three quiet Foley cues. Pilot's cushioned spacesuit boot lands with a soft scuff, Brute's cloth shoes make a muffled thud, and Tinkerer's heavy metal body makes a short damped clink. The quieter mix and separate sources let the materials distinguish the crew. See [audio sources](../src/assets/audio/tutorial/SOURCES.md).

Added the [character autonomy review](LEVEL_DESIGN_RULEBOOK.md#character-autonomy-in-sound-and-movement) for every sound and movement pass. Verified each character emitted its own cue once at touchdown and used the lower gain in Edge. Formatting, lint, type checking, the production build and all 67 unit tests passed.

### 2026-12-17 — Archive landings, lift and creature trill

Added quiet light and heavy landing sounds, separate plug pickup and removal sounds, a glass crack on tank release, and a small clunk when the elevator reaches a floor. The closed-door hint now uses a soft cat trill at arrival and every eight seconds while the creature waits. The bed purr still plays once for 3.5 seconds. See [audio sources](../src/assets/audio/tutorial/SOURCES.md).

Verified all new cues against the live scene in Edge, including both landing weights, a single elevator cue at its stop, and two trills 8.02 seconds apart. The trill stopped when the secret door opened. Formatting, lint, type checking, the production build and 67 unit tests passed.

### 2026-12-17 — Archive puzzle and rescue cues

Room 0-3 now plays a mechanical click for a powered socket and a short zap for a wrong one. The rescued creature calls once at the closed secret door and purrs for 3.5 seconds after landing in bed. These four cues use the Effects slider. See [licensed audio sources](../src/assets/audio/tutorial/SOURCES.md).

Verified both plug outcomes, the door cue, the purr and pausing in Edge. Unit coverage checks the rescue timing, reset and already-open door. Formatting, lint, type checking, the production build and 67 unit tests passed.

### 2026-12-17 — Music through the upper hallway and landing

The 0-2 Curious Theme now plays through the pan into 0-2.1, the upper hallway and the drop without restarting. The 0-3 Cathedral in the Forest loop takes over when all three characters are grounded in the basement. The hallway shortcut also starts Curious Theme.

Verified the normal scene handoff and the hallway shortcut in Edge, including the landing cue and pause and resume. Formatting, type checking, lint, the production build and all 66 unit tests passed.

### 2026-12-17 — Sparse wildlife in Room 0-1

On `codex/subtle-room-01-ambience`, replaced the busy wildlife recording with a 64-second loop of soft leaf rustle and one distant bird passage. The opening keeps Soft Reset and the existing Effects control. See [tutorial audio sources](../src/assets/audio/tutorial/SOURCES.md).

Verified in Edge that the new loop plays under Soft Reset and pauses with the room. Formatting, type checking, lint, the production build and all 66 unit tests passed.

### 2026-12-16 — Tutorial audio pull request checks

GitHub PR #82 stopped at the repository-wide Prettier check. Formatted the three flagged audio files and verified formatting, type checking, lint, the production build, and all 66 unit tests locally.

### 2026-12-16 — Quiet music across the tutorial

On `codex/room-02-audio`, reduced Music playback gain by 65% across the title and rooms 0-1, 0-2, and 0-3. The shared multiplier applies to existing saved Music settings and preserves the relative balance between tracks. Effects retain their earlier levels.

Verified the title and each room’s playback levels in Edge, including independent music mute in 0-1. Type checking, lint, the production build, and 66 unit tests passed.

### 2026-12-16 — Softer 0-1 wildlife

On `codex/room-02-audio`, lowered the 0-1 bird and insect ambience gain from 0.10 to 0.075 in response to playtest feedback. Verified the new gain in Edge and confirmed that Soft Reset continues from the wreck into gameplay at the approved level. Type checking passed.

### 2026-12-16 — Wreck-to-forest audio

On `codex/room-02-audio`, lowered the 0-1 jungle ambience gain from 0.46 to 0.10 and raised the Soft Reset music gain from 0.065 to 0.15. Preloaded the room’s track with the opening so the wreck image can start it at the title-music cut. The room keeps playing the same track through the Pilot intro and gameplay.

Verified in Edge that the title track stops at the wreck, Soft Reset starts on that shot and continues without restarting, and the jungle ambience enters at the lower level. Type checking, lint, the production build, and all 66 unit tests passed.

### 2026-12-16 — Quieter tutorial room music

On `codex/room-02-audio`, added HoliznaCC0’s Soft Reset as a quiet Music-channel layer under the approved 0-1 jungle recording. Reduced the 0-2 and 0-3 music gains by about 37% and 50%, respectively. The title, ambience, and puzzle cue gains retain their prior values. See [tutorial audio sources](../src/assets/audio/tutorial/SOURCES.md).

Verified in Edge that both 0-1 loops pause together and muting Music leaves the jungle recording audible. Checked playback and gain in 0-2 and 0-3. Type checking, lint, the production build, and 66 unit tests passed. The new balance is ready for playtest feedback.

### 2026-12-16 — Tutorial audio revisions

Reviewed the rulebook and the Moonbottom audio baseline on `codex/room-02-audio`. The title now uses Michael’s selection, Zane Little Music’s It Takes A Hero. Room 0-1 uses a bird-and-insect field recording. Room 0-3 uses the slower Cathedral in the Forest pad-and-bell loop. The title and archive use Music volume. The jungle and launch pop use Effects volume. See [tutorial audio sources](../src/assets/audio/tutorial/SOURCES.md).

Verified the title, launch pop, forest, and archive played in Edge. Room 0-3’s track choice and the relative levels are ready for playtest feedback.

### 2026-12-16 — Moonbottom, jungle and archive audio

On `codex/room-02-audio`, added HydroGene’s CC0 I Am Not Clumsy! for the title, an original panel pop at the start of the launch, 0-1 jungle ambience and Zane Little Music’s CC0 Void Estate in 0-3. The title and archive use Music volume. The panel pop and jungle use Effects volume. See [tutorial audio sources](../src/assets/audio/tutorial/SOURCES.md).

Checked title playback, a single pop on launch, title silence at the wreck, jungle pause and resume, and archive muting with the existing controls in Edge. Type checking, lint, the production build and 66 unit tests passed. The title candidates for a more heroic or classic sound are It Takes A Hero and 8Bit Title Screen.

### 2026-12-16 — Cavern audio playtest

On `codex/room-02-audio` from `8bcb37f`, added the CC0 Curious Theme loop plus original workshop, plate and gate sounds. See [audio sources](../src/assets/audio/room02/SOURCES.md). In the [local 0-2 playtest](http://127.0.0.1:5174/?level=tutorial-lab&startRoom=0-2&guide=off), click or press a key to enable playback, then open Pause for separate music and effects settings. The music defaults to 25 percent with a quiet room mix. Effects default to 100 percent of their authored levels. Settings persist on the same browser.

Verified the workshop tap, weight opening the gate, pause, room exit, keyboard volume adjustment and saved independent settings in Edge. Review the starting mix in headphones or on speakers.

### 2026-12-16 — Silent title preload

Room 0-1 prepares behind the title animation. The player choices appear
when the room is ready, and the title shows a message only if opening the
tutorial fails or the player chooses Quit in a standard browser tab.
The delayed-forest browser test checks the title remains visible and
the player choices stay hidden until the preload finishes.

### 2026-12-16 — Direct wreck-to-tutorial cut

The title now prepares Room 0-1 before showing the player choices. The
two-second wreck shot cuts to Pilot’s dialogue without a loading screen.
Room 0-2 art loads during gameplay and is ready before the camera pan.
The browser regression holds the forest and waterfall requests separately
to exercise both loading boundaries. See the [opening flow](TUTORIAL_LAB.md#moonbottom-title-screen).

### 2026-12-16 — Moonbottom title motion and wreck timing

Followed up on PR #78 with a single rocking motion for the assembled
ship, a fiery panel burst with sparks, and a thicker smoke trail. Room
0-1 begins loading at selection so the wreck has a two-second hold.
A loading message covers any remaining load time before Pilot’s dialogue.
Review the flame and smoke at the title’s normal scale.

### 2026-12-16 — Moonbottom title screen in the tutorial

On `codex/moonbottom-tutorial-title`, integrated the [approved layers and
timing](title-screen/README.md) from `codex/title-screen-assets`. The
normal tutorial route opens the title and holds the wreck shot while Room
0-1 loads. The 2 Player choice stays pending until Brute and the second
pad are available. Direct room shortcuts still open immediately.
Checked the keyboard start, a simulated controller selection, the
wreck handoff, and portrait layout in Chromium. Verify co-op activation
with two physical pads during a complete run to Room 0-2.

### 2026-12-16 — Title-screen art and animation handoff

Added the [title-screen handoff](title-screen/README.md) with the approved concept, storyboard, revised animation and layered ship art. The side panel breaks away, and the burst and smoke originate at its opening. The wreck shot carries the same damage. Verified the 1280 × 720, 316-frame preview and checked layer sizes and attachment points. Next wire the title screen and player choices into the tutorial.

### 2026-12-15 — Basement prop cleanup

Removed the far-left tool tote and the loose three-book stack beside the stepped shelves. Verified both removals in Room 0-2 and confirmed the six remaining basement sprites and the three shelf steps still load.

### 2026-12-15 — Room 0-2 art integration check

Verified the workshop backplate, all five worker and machinery layers, and eight basement props in the live room. The workshop showed all 120 frames during a sampled loop, with stable sprite anchors and synchronized playback. On this local Edge run, 95 percent of browser frame intervals were 7.2 ms or shorter. The workshop clock stopped on pause and resumed. Brute walked from the workshop and broke through the hatch. Staged positions then verified both crate landings and jumps and the weight opening the gate. All 17 browser tests passed.

### 2026-12-15 — Room 0-2 basement art

Redesigned the [basement storage](TUTORIAL_LAB.md#room-0-2-blockout) using the workshop's wood, brass and empty glass. The tool tote replaces the stone bins. The forge bench, apron, worn books and vial rack form uneven groups around quiet stretches of floor. Replaced both crate faces and kept the existing landing bounds. Used the [basement shortcut](http://127.0.0.1:5174/?level=tutorial-lab&startRoom=0-2&startAt=basement&guide=off) to verify Brute lands on and clears both crates and that the weight still opens the gate. Build and 66 unit tests passed.

### 2026-12-15 — Approved workshop poses in play

On `codex/workshop-worker-poses`, installed three sprite sheets based on the approved key poses. The valve worker makes a small turn, the fitter taps while kneeling, and the carrier bends and lifts in place. Each sprite uses anchored ground contact and a single pose drawing per frame. The living figures render on the cleaned workshop plate. The original workshop image remains the source reference.

Checked representative frames at the workshop, recorded a complete six-second loop in the running game, and verified that all three sheets advance and freeze on pause. TypeScript, lint, the production build and 66 unit tests passed. Review the hand contacts and weight of the lift in normal play.

### 2026-12-15 — Workshop animation review

Player feedback rejected the prior pose pass for duplicated limbs, flat shading, awkward knees and a flattened turn. Room 0-2 uses the original painted workers while furnace and tube effects play. The next workshop poses use the original designs as reference and separate character art. Plan a planted valve turn, a kneeling hammer tap and a stationary bend and lift. Review each loop before adding it to the hut.

### 2026-12-15 — Full-body workshop animation study (superseded)

On `codex/workshop-worker-poses` from `de873b6`, followed the sprite-frame approach used for the [0-3 rescue](TUTORIAL_LAB.md#room-0-3-visual-studies) in `c3f4754`. The three workers now use independent full-body sprite sheets over a clean hut plate. The valve worker braces and turns, the fitter lowers into a crouch and taps, and the carrier walks, lifts the canister, turns and returns. The original hut image supplies costume and prop details for the frame generator.

Verified all three sheets advance in the live room and freeze on pause. TypeScript, lint, the production build and 66 unit tests passed. Review hand contact and foot placement during the loop at the workshop entrance.

### 2026-12-15 — Room 0-2 workshop loop

From PR #75, integrated the approved [workshop study](TUTORIAL_LAB.md#room-0-2-blockout)
as five cropped sprite sheets. The three workers repeat the valve turn,
fitting taps, and canister inspection on a shared six-second clock.
Tube bubbles, furnace sparks, and a warm glow give the motion fixed
sources. The hut stays behind the playable crew and has no collision.
Review the hut on first arrival and during the pan to the hatch.

### 2026-12-15 — Room 0-2 basement storage preview

From `87ea5a1`, added storage scenery and two fixed crates around the
[existing basement route](TUTORIAL_LAB.md#room-0-2-blockout). Preview
with `?level=tutorial-lab&startRoom=0-2&startAt=basement&guide=off`.
At 1×, checked Brute walking through the scenery, stopping at the
crates, jumping both, and crossing the bookcase. The existing weight
still reached the pressure switch and opened the door. Get feedback
on the density and crate spacing during a normal playthrough.

### 2026-12-15 — Room 0-3 deck collision

From PR #73, the deck beside the elevator had a visibly recessed corner
with a rectangular collision body. The [main deck edge](TUTORIAL_LAB.md#room-0-3-station-art-c3)
now uses the same stepped profile for the rendered edge and collision.
The steel trim returns into a bolted plate on the beam. The browser
regression checks that Tinkerer can steer into the former wall space
while falling and land on the lower floor. Review the corner during
normal play at the 1× camera scale.

### 2026-12-15 — Room 0-3 plug and deck edges

On `codex/room-03-plug-and-platforms` from `d3d6df5`, moved the
[archive plug](TUTORIAL_LAB.md#room-0-3-power-chamber) left of the desk,
enlarged it by 25% and widened its connect window. Reduced the hanging
clock and reshaped the underside of the two lift-side deck edges. Type
checking, lint, and 66 unit tests passed. The browser test now approaches
the socket near the outer part of the new connect window. Review the
descent and socket fit in a full room playthrough.

### 2026-12-15 — Split-screen timing

On codex/slow-split-screen from #71, allowed 150 seconds in CI for split, pause and regroup and matched the quality job to the 15-minute Pages limit. Both tests adjusted in #71 passed in the cancelled job. Pages passed all 16 browser tests on the same commit. Check the next slow runner against the [timing notes](LEVEL_DESIGN_RULEBOOK.md#2026-12-15--split-screen-timing).

### 2026-12-15 — Pages smoke tests

On codex/tutorial-ci-timeouts from #70, raised CI time limits for controller rejoin and the running hatch approach to 60 and 90 seconds respectively. Both passed on main in CI but timed out during deployment. Local limits and gameplay are unchanged. Check the next Pages run against [the timing notes](LEVEL_DESIGN_RULEBOOK.md#2026-12-15--browser-test-timing).

### 2026-12-15 — Cavern Village

On feature/room-03-c3, applied the [0-2 village and bookcase](TUTORIAL_LAB.md#room-0-2-blockout) with sparse homes around the falls. Kept camera zoom, collision and the later rooms unchanged. The [playtest shortcut](http://127.0.0.1:5174/?level=tutorial-lab&startRoom=0-2&guide=off) opens at the workshop with the guide hidden.

Verified the menu shortcut and staged Brute landings at y=1088, 1056 and 1024. Build and 66 unit tests passed. Of 16 browser tests, 15 passed on the first run. The canvas startup timeout cleared on a separate smoke run. Review the new ridge lights during normal play.

### 2026-12-14 — Open lift rails

On feature/room-03-c3, Michael requested removal of the diagonal above the elevator. Removed the truss and tie plate from the [station](TUTORIAL_LAB.md#room-0-3-visual-studies), superseding the support detail below. Both rails and lift behavior remain unchanged. Type checks and rendering lint passed. In a staged powered ride, the truss texture was absent and Tinkerer reached Exit from Ground. Ready for visual review.

### 2026-12-14 — Station props and lift supports

On feature/room-03-c3, enlarged the foreground desk and reduced the glazed study at the original sill. Attached the rear truss to both rails and the gallery. Seated the crate on the deck, matched the weight to Brute’s grip, realigned the rope ends and added a visible plate light. See [station notes](TUTORIAL_LAB.md#room-0-3-visual-studies). Platform and collision bounds are unchanged.

Type checks, build, 66 unit and 15 browser tests passed. After the final rope endpoint adjustment, replayed the smash, grip and pull to the active plate with staged positions. Checked a staged powered lift ride to Exit. Review [plate visibility](http://127.0.0.1:5174/?level=tutorial-lab&testHandoff=0-3&guide=off) and [desk scale](http://127.0.0.1:5174/?level=tutorial-lab&testHandoff=0-3&testPlug=1&guide=off) with the owners in local test mode.

### 2026-12-14 — C.3 ceiling and reading desk

On feature/room-03-c3, revised the [station](TUTORIAL_LAB.md#room-0-3-visual-studies) after feedback. One scrolling glass roof replaces the three separate cutouts. The clock and floral arch stay fixed, and the train stays with the tracks. The desk and stool are independent foreground scenery. Camera, terrain and controls are unchanged.

Checked the clock in a jump and during lateral movement, the gallery train and Tinkerer beside the desk. Type checking, rendering lint, 66 unit tests and all 15 browser tests passed on the final run. An earlier run failed at the 0-1 rope reel check. Review the [ceiling](http://127.0.0.1:5174/?level=tutorial-lab&testHandoff=0-3&guide=off) and [desk](http://127.0.0.1:5174/?level=tutorial-lab&testHandoff=0-3&testPlug=1&guide=off) in local test mode. Switch to Tinkerer with 3 for the desk. Confirm scale and motion with the owners.

### 2026-12-14 — Crew hatch and art review

On feature/room-03-c3, resolved the [upper hatch](TUTORIAL_LAB.md#room-0-21-transition-blockout) catch noted below. The crew gathers on the closed hatch and drops together without moving platforms or changing the camera. Read the full rulebook at kickoff and reopen [Game art review](LEVEL_DESIGN_RULEBOOK.md#game-art-review) immediately before each art pass. The GitHub issue and PR templates now prompt contributors to record their checks.

Reproduced Tinkerer sticking at the lip and replayed the approach successfully. Type checks, lint, builds, 66 unit tests and 15 browser tests passed against the local project. Browser tests used the local test server. Check the brief loss of steering with physical controllers in co-op.

### 2026-12-14 — Upper cavern and C.3 parallax

On feature/room-03-c3, restored the 1× shared camera, superseding the zoom below. Kept the C.3 platform art and mechanism fixes. The village and train now use the flooded tunnel's horizontal scroll rate behind stationary architecture. The [upper viaduct](TUTORIAL_LAB.md#room-0-21-transition-blockout) carries the 0-2 city into the existing open fall with a cable car, swaying light and retracting deck. No new collision bodies.

Type checks, lint, production build, 66 unit tests and 14 browser tests passed. Walked all three characters through the drop and checked the landing. Existing exit overlap can open the hatch while the last character still stands on the lip. Stepping farther onto the hatch worked. Review that timing separately before changing the trigger or movement rules.

### 2026-12-14 — Room 0-3 camera and station layers

Supersedes the panorama pass below. Widened the room view to 0.56×, separated the flooded tunnel from the fixed arch and station, tied the pulley to the gate post, aligned the pressure plate with its trigger and increased prompt size. Kept gameplay coordinates intact. See [station framing](TUTORIAL_LAB.md#room-0-3-station-art-c3).

### 2026-12-14 — Room 0-3 depth pass

Reduced the C.3 hall width from 3660 to 2520, preserved its proportions and added parallax. The workshop sits on the foreground floor. Checked the landing, exit deck and archive at 1280 × 720. Camera settings, platform positions and interactions are unchanged.

### 2026-12-14 — Room 0-3 C.3 station

On feature/room-03-c3 from 9f251ef with the pending Tinkerer controls, integrated [C.3](TUTORIAL_LAB.md#room-0-3-station-art-c3) for #29 and #33. Preserved level coordinates and gameplay logic. Recorded [background review checks](LEVEL_DESIGN_RULEBOOK.md#background-art-and-playable-surfaces). Type checking, lint, formatting of changed code, 66 unit tests, 14 Chromium tests and the production build passed. Visually checked entry and overview. Verified the secret wall with a staged hammer strike, passage and reset. Next play the complete route and assess the secret clue without prior knowledge.

### 2026-12-14 — Tinkerer plug controls

On feature/tinkerer-primary-action from 9f251ef, unified plug actions with F, PlayStation Square and Xbox X for both players. A successful lift or console action consumes the press. Updated the prompts and added a Room 0-3 browser test for keyboard pickup, simulated controller connection and keyboard unplugging. Type checking, lint, 66 unit tests, 14 browser tests and the production build passed. Next check the feel on a physical controller. Related to [#29](https://github.com/FantasticMrHurst/puzzle-platformer/issues/29).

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
