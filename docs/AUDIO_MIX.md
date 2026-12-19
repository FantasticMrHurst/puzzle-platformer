# Game audio mix

The [audio mix](../src/audio/AudioMix.ts) sets the playback gain for all 21
recordings currently used by the game. The title, forest (0-1 and HUB), and
underground (0-2 through 0-3) themes share a loudness target. The Music and
Effects controls retain their existing defaults, saved values, and channel
routing. Workshop taps retain their distance attenuation and both hammer clips
retain their authored impact timing. Source recordings and loop joins stay
intact.

## Loudness measurements

FFmpeg's EBU R128 filter measured each decoded recording. Integrated LUFS is
used for music and the continuous jungle loop. For short cues, use the loudest
400 ms momentary LUFS, padding the source with 400 ms of silence for cues that
end before one complete measurement window. True peaks are measured on the
decoded recordings. Playback estimates add `20 × log10(gain)` to those
measurements, including the channel gain and slider setting. These figures
are digital signal levels and are independent of the user's speaker volume.

The target prioritizes recurring character contact and puzzle feedback, with
stronger glass, hammer, gate and panel impacts. Brute's soft shoe contact is
slightly stronger than Pilot's boot and Tinkerer's clink. Background wildlife
remains well below the music, and workshop activity is attenuated as the crew
moves away. These are measurement-based starting levels for listening review.

The default Music slider remains at 25% with a 0.35 channel multiplier, and
Effects at 100%. Music matches within 0.2 LU at default settings. At full Music
volume, the same three tracks are approximately -38.5 LUFS each. Effects below
are measured at full proximity.

| Sound | Source LUFS | Old gain | New gain | Old default LUFS | New default LUFS | New max peak dBTP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Title | -11.7 | 0.1 | 0.13 | -52.9 | -50.6 | -27.8 |
| Forest | -13.6 | 0.15 | 0.165 | -51.2 | -50.4 | -25.7 |
| Underground | -15.6 | 0.17 | 0.205 | -52.2 | -50.5 | -24.0 |
| Jungle | -43.5 | 0.075 | 0.09 | -66.0 | -64.4 | -49.2 |
| Workshop | -24.7 | 0.24 | 0.045 | -37.1 | -51.6 | -30.7 |
| Plate | -25.0 | 0.42 | 0.165 | -32.5 | -40.7 | -22.2 |
| Gate | -22.1 | 0.4 | 0.17 | -30.1 | -37.5 | -21.7 |
| Panel pop | -25.9 | 0.35 | 0.3 | -35.0 | -36.4 | -18.9 |
| Pilot landing | -30.2 | 0.08 | 0.21 | -52.1 | -43.8 | -21.1 |
| Brute landing | -27.3 | 0.09 | 0.18 | -48.2 | -42.2 | -20.6 |
| Tinkerer landing | -25.7 | 0.07 | 0.14 | -48.8 | -42.8 | -25.8 |
| Floor hammer | -17.7 | 0.45 | 0.125 | -24.6 | -35.8 | -20.1 |
| Wall hammer | -17.1 | 0.45 | 0.125 | -24.0 | -35.2 | -20.4 |
| Zap | -26.0 | 0.16 | 0.24 | -41.9 | -38.4 | -19.5 |
| Click | -30.8 | 0.145 | 0.21 | -47.6 | -44.4 | -18.8 |
| Trill | -19.9 | 0.105 | 0.075 | -39.5 | -42.4 | -30.0 |
| Purr | -20.9 | 0.11 | 0.06 | -40.1 | -45.3 | -33.3 |
| Pickup | -32.8 | 0.075 | 0.26 | -55.3 | -44.5 | -20.9 |
| Unplug | -32.0 | 0.085 | 0.24 | -53.4 | -44.4 | -19.8 |
| Glass | -22.8 | 0.145 | 0.21 | -39.6 | -36.4 | -18.0 |
| Lift | -25.2 | 0.092 | 0.17 | -45.9 | -40.6 | -22.0 |

Four retained, unused music recordings are not loaded by current game code.
If one returns to a room, measure it and set its gain against the current music
reference.

## Overlap headroom

With both controls at 100%, sum the individual absolute true peaks at their
playback gains to estimate a conservative peak bound for each example. This
assumes that all peaks align at the same instant. The music, cues, and proximity
are held at their maximum settings.

| Example | Estimated upper bound (dBFS) |
| --- | ---: |
| Title and panel pop | -16.2 |
| Forest, jungle and a landing | -16.5 |
| Cavern music, two landings, hammer, tap, plate and gate | -5.5 |
| Archive music, two landings, hammer, glass, lift, strongest plug cue and both creature cues | -2.9 |
| Same archive example with all three landing cues | -2.3 |
| HUB music, two landings and hammer | -9.5 |

Check the mix in actual play at the default slider positions and again with
both sliders at maximum. Compare short and full jumps for each crew member,
hammer contacts, plug and rescue actions, workshop distance, and transitions
between the title, forest, cavern, archive and HUB. Assess audibility by ear
before locking the gains as a final artistic decision.
