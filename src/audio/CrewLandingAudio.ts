import type Phaser from 'phaser';
import { audioMix } from './AudioMix';
import pilot from '../assets/audio/tutorial/archive-land-pilot.wav';
import brute from '../assets/audio/tutorial/archive-land-brute-shoe.wav';
import tinkerer from '../assets/audio/tutorial/archive-land-tinkerer.wav';
import type { CharacterArchetype } from '../levels/LevelSchema';
import { preloadSceneEffects, SceneEffects } from './SceneEffects';

const cues = {
  pilot: { url: pilot, gain: audioMix.landing.pilot },
  brute: { url: brute, gain: audioMix.landing.brute },
  tinkerer: { url: tinkerer, gain: audioMix.landing.tinkerer },
};
const prefix = 'crew-landing-';

export class CrewLandingAudio extends SceneEffects<keyof typeof cues> {
  public static preload(scene: Phaser.Scene): void {
    preloadSceneEffects(scene, prefix, cues);
  }

  public constructor(scene: Phaser.Scene) {
    super(scene, prefix, cues);
  }

  public readonly playLanding = (archetype: CharacterArchetype): void => {
    if (
      archetype === 'pilot' ||
      archetype === 'brute' ||
      archetype === 'tinkerer'
    )
      this.play(archetype);
  };
}
