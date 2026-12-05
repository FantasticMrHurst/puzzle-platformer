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
