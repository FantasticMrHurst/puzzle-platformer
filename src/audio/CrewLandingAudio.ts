import type Phaser from 'phaser';
import pilot from '../assets/audio/tutorial/archive-land-pilot.wav';
import brute from '../assets/audio/tutorial/archive-land-brute-shoe.wav';
import tinkerer from '../assets/audio/tutorial/archive-land-tinkerer.wav';
import type { CharacterArchetype } from '../levels/LevelSchema';
import { preloadSceneEffects, SceneEffects } from './SceneEffects';

const cues = {
  pilot: { url: pilot, gain: 0.08 },
  brute: { url: brute, gain: 0.09 },
  tinkerer: { url: tinkerer, gain: 0.07 },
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
