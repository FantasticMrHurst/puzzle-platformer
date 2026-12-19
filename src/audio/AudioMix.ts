// Playback gains calibrated against the decoded source recordings. Music was
// matched by integrated loudness and short effects by their loudest 400 ms.
// Keep these gains independent of the player's Music and Effects settings.
export const audioMix = {
  music: { title: 0.13, forest: 0.165, underground: 0.205 },
  ambience: { jungle: 0.09, workshop: 0.045 },
  landing: { pilot: 0.21, brute: 0.18, tinkerer: 0.14 },
  hammer: 0.125,
  panelPop: 0.3,
  cavern: { plate: 0.165, gate: 0.17 },
  archive: {
    zap: 0.24,
    click: 0.21,
    trill: 0.075,
    purr: 0.06,
    pickup: 0.26,
    unplug: 0.24,
    glass: 0.21,
    lift: 0.17,
  },
} as const;
