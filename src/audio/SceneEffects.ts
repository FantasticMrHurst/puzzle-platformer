import Phaser from 'phaser';
import { applySoundVolume, getAudioPlaybackVolume } from './AudioSettings';

interface EffectAsset {
  readonly url: string;
  readonly gain: number;
}

export function preloadSceneEffects(
  scene: Phaser.Scene,
  prefix: string,
  cues: Readonly<Record<string, EffectAsset>>,
): void {
  for (const [name, { url }] of Object.entries(cues)) {
    const key = prefix + name;
    if (!scene.cache.audio.exists(key)) scene.load.audio(key, url);
  }
}

export class SceneEffects<Cue extends string> {
  private readonly sounds = new Map<Cue, Phaser.Sound.BaseSound>();

  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly prefix: string,
    private readonly cues: Readonly<Record<Cue, EffectAsset>>,
  ) {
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

  public play(cue: Cue): void {
    const key = this.prefix + cue;
    const volume = getAudioPlaybackVolume('effects', this.cues[cue].gain);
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
      const volume = getAudioPlaybackVolume('effects', this.cues[cue].gain);
      if (volume > 0) {
        applySoundVolume(sound, volume);
        sound.resume();
      } else {
        sound.stop();
      }
    }
  }
}
