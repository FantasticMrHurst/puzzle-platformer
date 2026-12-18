import type Phaser from 'phaser';
import zap from '../assets/audio/tutorial/archive-zap.wav';
import click from '../assets/audio/tutorial/archive-click.wav';
import trill from '../assets/audio/tutorial/archive-trill.wav';
import purr from '../assets/audio/tutorial/archive-purr.wav';
import pickup from '../assets/audio/tutorial/archive-pickup.wav';
import unplug from '../assets/audio/tutorial/archive-unplug.wav';
import glass from '../assets/audio/tutorial/archive-glass.wav';
import lift from '../assets/audio/tutorial/archive-lift.wav';
import { preloadSceneEffects, SceneEffects } from './SceneEffects';

const cues = {
  zap: { url: zap, gain: 0.16 },
  click: { url: click, gain: 0.145 },
  trill: { url: trill, gain: 0.105 },
  purr: { url: purr, gain: 0.11 },
  pickup: { url: pickup, gain: 0.075 },
  unplug: { url: unplug, gain: 0.085 },
  glass: { url: glass, gain: 0.145 },
  lift: { url: lift, gain: 0.092 },
};

const prefix = 'archive-effect-';

export class ArchiveEffects extends SceneEffects<keyof typeof cues> {
  public static preload(scene: Phaser.Scene): void {
    preloadSceneEffects(scene, prefix, cues);
  }

  public constructor(scene: Phaser.Scene) {
    super(scene, prefix, cues);
  }
}
