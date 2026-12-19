import type Phaser from 'phaser';
import { audioMix } from './AudioMix';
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
  zap: { url: zap, gain: audioMix.archive.zap },
  click: { url: click, gain: audioMix.archive.click },
  trill: { url: trill, gain: audioMix.archive.trill },
  purr: { url: purr, gain: audioMix.archive.purr },
  pickup: { url: pickup, gain: audioMix.archive.pickup },
  unplug: { url: unplug, gain: audioMix.archive.unplug },
  glass: { url: glass, gain: audioMix.archive.glass },
  lift: { url: lift, gain: audioMix.archive.lift },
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
