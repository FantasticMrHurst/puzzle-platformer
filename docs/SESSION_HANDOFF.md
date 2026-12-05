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
