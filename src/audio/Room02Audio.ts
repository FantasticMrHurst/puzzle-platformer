import Phaser from 'phaser';
import { audioMix } from './AudioMix';
import music from '../assets/audio/areas/underground.mp3';
import tap from '../assets/audio/room02/workshop-tap.wav';
import plate from '../assets/audio/room02/plate-click.wav';
import gate from '../assets/audio/room02/gate-open.wav';
import { applySoundVolume, getAudioPlaybackVolume } from './AudioSettings';

const cues = { tap, plate, gate };
type Cue = keyof typeof cues;
const soundKey = (name: 'music' | Cue) => 'room02-' + name;
const gains = { tap: audioMix.ambience.workshop, ...audioMix.cavern };

export class Room02Audio {
  private pressed = false;
  private open = false;
  private music?: Phaser.Sound.BaseSound;
  private readonly effects = new Map<Cue, Phaser.Sound.BaseSound>();

  public static preloadMusic(scene: Phaser.Scene): void {
    const key = soundKey('music');
    if (!scene.cache.audio.exists(key)) scene.load.audio(key, music);
  }

  public static preload(scene: Phaser.Scene): void {
    Room02Audio.preloadMusic(scene);
    for (const [name, url] of Object.entries(cues)) {
      const key = 'room02-' + name;
      if (!scene.cache.audio.exists(key)) scene.load.audio(key, url);
    }
  }

  public constructor(
    private readonly scene: Phaser.Scene,
    music?: Phaser.Sound.BaseSound,
  ) {
    this.music = music;
    const events = Phaser.Scenes.Events;
    scene.events.on(events.PAUSE, this.pause, this);
    scene.events.once(events.SHUTDOWN, () => {
      scene.events.off(events.PAUSE, this.pause, this);
      this.music?.destroy();
      for (const sound of this.effects.values()) sound.destroy();
      this.effects.clear();
    });
  }

  public updateMusic(active: boolean): void {
    if (!active) {
      if (this.music?.isPlaying || this.music?.isPaused) this.music.stop();
      return;
    }
    const { sound, cache } = this.scene;
    if (sound.locked || !cache.audio.exists(soundKey('music'))) return;
    this.music ??= sound.add(soundKey('music'), { loop: true });
    const volume = getAudioPlaybackVolume('music', audioMix.music.underground);
    applySoundVolume(this.music, volume);
    if (this.music.isPaused) this.music.resume();
    else if (!this.music.isPlaying) this.music.play({ volume, loop: true });
  }

  public takeMusic(): Phaser.Sound.BaseSound | undefined {
    const music = this.music;
    this.music = undefined;
    return music;
  }

  public stopCues(): void {
    this.pressed = false;
    this.open = false;
    this.stopEffects();
  }

  public updateCues(
    pressed: boolean,
    open: boolean,
    tapProximity: number,
  ): void {
    if (pressed && !this.pressed) this.play('plate');
    if (open && !this.open) this.play('gate');
    if (tapProximity > 0) this.play('tap', tapProximity);
    this.pressed = pressed;
    this.open = open;
  }

  private play(cue: Cue, proximity = 1): void {
    const key = soundKey(cue);
    const volume = getAudioPlaybackVolume('effects', gains[cue] * proximity);
    if (
      volume <= 0 ||
      this.scene.sound.locked ||
      !this.scene.cache.audio.exists(key)
    )
      return;
    let effect = this.effects.get(cue);
    if (!effect) {
      effect = this.scene.sound.add(key);
      this.effects.set(cue, effect);
    }
    effect.play({ volume });
  }

  private pause(): void {
    this.music?.pause();
    this.stopEffects();
  }

  private stopEffects(): void {
    for (const sound of this.effects.values()) {
      if (sound.isPlaying) sound.stop();
    }
  }
}
