import Phaser from 'phaser';
import zap from '../assets/audio/tutorial/archive-zap.wav';
import click from '../assets/audio/tutorial/archive-click.wav';
import trill from '../assets/audio/tutorial/archive-trill.wav';
import purr from '../assets/audio/tutorial/archive-purr.wav';
import landPilot from '../assets/audio/tutorial/archive-land-pilot.wav';
import landBrute from '../assets/audio/tutorial/archive-land-brute-shoe.wav';
import landTinkerer from '../assets/audio/tutorial/archive-land-tinkerer.wav';
import type { CharacterArchetype } from '../levels/LevelSchema';
import pickup from '../assets/audio/tutorial/archive-pickup.wav';
import unplug from '../assets/audio/tutorial/archive-unplug.wav';
import glass from '../assets/audio/tutorial/archive-glass.wav';
import lift from '../assets/audio/tutorial/archive-lift.wav';
import { applySoundVolume, getAudioPlaybackVolume } from './AudioSettings';

const assets = {
  zap,
  click,
  trill,
  purr,
  landPilot,
  landBrute,
  landTinkerer,
  pickup,
  unplug,
  glass,
  lift,
};
type Cue = keyof typeof assets;
const landingCues: Partial<Record<CharacterArchetype, Cue>> = {
  pilot: 'landPilot',
  brute: 'landBrute',
  tinkerer: 'landTinkerer',
};
const gains: Record<Cue, number> = {
  zap: 0.16,
  click: 0.145,
  trill: 0.105,
  purr: 0.11,
  landPilot: 0.024,
  landBrute: 0.04,
  landTinkerer: 0.025,
  pickup: 0.075,
  unplug: 0.085,
  glass: 0.145,
  lift: 0.092,
};

export class ArchiveEffects {
  private readonly sounds = new Map<Cue, Phaser.Sound.BaseSound>();

  public static preload(scene: Phaser.Scene): void {
    for (const [name, url] of Object.entries(assets)) {
      const key = 'archive-effect-' + name;
      if (!scene.cache.audio.exists(key)) scene.load.audio(key, url);
    }
  }

  public constructor(private readonly scene: Phaser.Scene) {
    const events = Phaser.Scenes.Events;
    scene.events.on(events.PAUSE, this.pause, this);
    scene.events.on(events.RESUME, this.resume, this);
    scene.events.once(events.SHUTDOWN, () => {
      scene.events.off(events.PAUSE, this.pause, this);
      scene.events.off(events.RESUME, this.resume, this);
      for (const sound of this.sounds.values()) sound.destroy();
      this.sounds.clear();
    });
  }

  public playLanding(archetype: CharacterArchetype): void {
    const cue = landingCues[archetype];
    if (cue) this.play(cue);
  }

  public play(cue: Cue): void {
    const key = 'archive-effect-' + cue;
    const volume = getAudioPlaybackVolume('effects', gains[cue]);
    const { sound, cache } = this.scene;
    if (volume <= 0 || sound.locked || !cache.audio.exists(key)) return;
    let effect = this.sounds.get(cue);
    if (!effect) {
      effect = sound.add(key);
      this.sounds.set(cue, effect);
    }
    effect.play({ volume });
  }

  public stop(cue: Cue): void {
    const sound = this.sounds.get(cue);
    if (sound?.isPlaying || sound?.isPaused) sound.stop();
  }

  public reset(): void {
    for (const cue of this.sounds.keys()) this.stop(cue);
  }

  private pause(): void {
    for (const sound of this.sounds.values()) sound.pause();
  }

  private resume(): void {
    for (const [cue, sound] of this.sounds) {
      if (!sound.isPaused) continue;
      const volume = getAudioPlaybackVolume('effects', gains[cue]);
      if (volume > 0) {
        applySoundVolume(sound, volume);
        sound.resume();
      } else {
        sound.stop();
      }
    }
  }
}
