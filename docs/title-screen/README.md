# The Magnificent Miscalculations of Dr. Moonbottom

The [approved composition](title-screen-concept.webp), [storyboard](title-screen-storyboard.webp)
and [revised motion preview](moonbottom-title-animation.mp4) are review references.
The storyboard predates the damage revision. Follow the video for the side panel,
smoke and wreck shot. The video is silent and demonstrates a timed selection.

## Layers for the game

Use the [title assets](../../src/assets/title-screen/) and [anchors](../../src/assets/title-screen/anchors.json)
at the 1280 × 720 reference size. The space plate contains the planet and fixed stars.
Add twinkle separately. The title has transparency. Render the three menu labels and
focus marker in the game.

The two hulls and three wings share a 493 × 289 transparent canvas and the same
origin. Composite the far wing, upper wing, hull, then near wing. Coordinates
are measured from the top left of the individual layer canvas before transforms.
The detached panel is a 75 × 53 crop with an offset relative to the hull.
On selection, swap to the open hull, rotate the panel away, and emit the burst and
smoke at the opening. The wreck shot shows the same damage. Room 0-1 loads while the title settles. The player choices appear when the room is ready.

| Preview time | Beat |
| --- | --- |
| 0.00 s | Stars and planet. Input is locked. |
| 0.78–2.83 s | Ship enters and settles. |
| 2.88–4.33 s | Title sweeps in. Reveal the menu and enable input. |
| Until selection | The whole ship rocks gently, and the stars keep twinkling. |
| On mode selection (7.65 s in the preview) | Close the menu, eject the side panel, and start the burst and smoke. |
| 0.45 s after selection | Bank toward the planet. |
| 3.65 s after selection | Cut to the wreck for two seconds, then show Pilot’s Room 0-1 dialogue. |

- **1 Player** starts solo with pause-menu drop-in/drop-out available.
- **2 Player** starts with co-op selected. Assign Player 2 when Brute becomes playable in Room 0-2 and the second controller is available.
- **Quit** ends the session. Close the window where allowed. Otherwise show “You can close this tab.”
- Verify keyboard and controller navigation and keep direct lab shortcuts usable during integration.
