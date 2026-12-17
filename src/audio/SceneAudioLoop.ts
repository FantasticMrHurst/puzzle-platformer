import Phaser from 'phaser';
import {
  applySoundVolume,
  getAudioPlaybackVolume,
  type AudioChannel,
} from './AudioSettings';

export class SceneAudioLoop {
  private sound?: Phaser.Sound.BaseSound;

  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly key: string,
    private readonly channel: AudioChannel,
    private readonly gain: number,
  ) {
    const events = Phaser.Scenes.Events;
    scene.events.on(events.PAUSE, this.pause, this);
    scene.events.once(events.SHUTDOWN, () => {
      scene.events.off(events.PAUSE, this.pause, this);
      this.sound?.destroy();
      this.sound = undefined;
    });
  }

  public update(active: boolean): void {
    if (!active) {
      if (this.sound?.isPlaying || this.sound?.isPaused) this.sound.stop();
      return;
    }
    const { sound, cache } = this.scene;
    if (sound.locked || !cache.audio.exists(this.key)) return;
    this.sound ??= sound.add(this.key, { loop: true });
    const volume = getAudioPlaybackVolume(this.channel, this.gain);
    applySoundVolume(this.sound, volume);
    if (this.sound.isPaused) this.sound.resume();
    else if (!this.sound.isPlaying) this.sound.play({ loop: true, volume });
  }

  private pause(): void {
    this.sound?.pause();
  }
}
