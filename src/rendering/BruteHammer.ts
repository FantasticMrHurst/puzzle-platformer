import Phaser from 'phaser';
import { audioMix } from '../audio/AudioMix';
import {
  applySoundVolume,
  getAudioPlaybackVolume,
} from '../audio/AudioSettings';
import data from '../assets/sprites/brute/brute-v2.json';
import image from '../assets/sprites/brute/brute-v2.png';
import floorSound from '../assets/sprites/brute/floor.wav';
import wallSound from '../assets/sprites/brute/wall.wav';

import type { HammerPose } from '../entities/HammerAction';
import { hammerClips, type Strike } from './HammerClip';

const HAMMER_TEXTURE = 'brute-hammer';

export function preloadHammer(scene: Phaser.Scene): void {
  scene.load.atlas(HAMMER_TEXTURE, image, {
    frames: Object.fromEntries(
      Object.entries(data.frames).map(([name, frame]) => [name, { frame }]),
    ),
  });
  scene.load.audio('brute-floor', floorSound);
  scene.load.audio('brute-wall', wallSound);
}

const colors = [0xf59dff, 0xffba58, 0x9b43f0, 0xfffbd6, 0x60fcf7];
const fraction = (i: number) => {
  const n = Math.sin(i * 38.44 + 1) * 3371;
  return n - Math.floor(n);
};
const sparks = Array.from({ length: 54 }, (_, i) => ({
  angle: fraction(i + 90) * Math.PI,
  speed: 0.09 + fraction(i + 30) * 0.42,
  color: colors[i % colors.length]!,
}));

export class BruteHammer {
  private pose?: HammerPose;
  private readonly effects: Phaser.GameObjects.Graphics;
  private sound?: Phaser.Sound.BaseSound;
  private impact?: { age: number; wall: boolean; direction: number };
  constructor(private readonly scene: Phaser.Scene) {
    scene.textures
      .get(HAMMER_TEXTURE)
      .setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.effects = scene.add.graphics().setDepth(7.2);
    scene.events.on(Phaser.Scenes.Events.PAUSE, this.pause, this);
    scene.events.on(Phaser.Scenes.Events.RESUME, this.resume, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.PAUSE, this.pause, this);
      scene.events.off(Phaser.Scenes.Events.RESUME, this.resume, this);
      this.sound?.destroy();
    });
  }
  private pause(): void {
    this.sound?.pause();
  }
  private resume(): void {
    if (this.sound?.isPaused) {
      applySoundVolume(
        this.sound,
        getAudioPlaybackVolume('effects', audioMix.hammer),
      );
      this.sound.resume();
    }
  }
  public reset(): void {
    this.pose = undefined;
    this.impact = undefined;
    this.effects.clear();
    this.stopSound();
  }
  private stopSound(): void {
    this.sound?.destroy();
    this.sound = undefined;
  }
  public get active(): boolean {
    return !!this.pose;
  }

  private startSound(kind: Strike): void {
    this.stopSound();
    const key = 'brute-' + kind;
    if (this.scene.cache.audio.exists(key)) {
      this.sound = this.scene.sound.add(key, {
        volume: getAudioPlaybackVolume('effects', audioMix.hammer),
      });
      this.sound.play();
    }
  }
  public advance(
    sprite: Phaser.GameObjects.Image,
    seconds: number,
    pose?: HammerPose,
  ): void {
    this.update(seconds);
    const previous = this.pose;
    this.pose = pose;
    if (!pose) {
      if (
        previous &&
        previous.elapsedMs < hammerClips[previous.kind].contact.start
      ) {
        this.effects.clear();
        this.stopSound();
      }
      return;
    }
    const { kind, direction, elapsedMs: elapsed } = pose;
    const clip = hammerClips[kind];
    if (elapsed === 0) this.startSound(kind);
    const untilHit = clip.contact.start - elapsed;
    if (untilHit > 0 && untilHit <= (kind === 'wall' ? 29 : 71)) {
      this.trail(sprite, kind, direction, untilHit);
    }
    if (pose.contact) {
      this.hit(kind, direction, sprite.x, sprite.y);
      this.update(0);
    }
    const step = clip.frames.find((f) => elapsed < f.end)!;
    if (
      sprite.texture.key !== HAMMER_TEXTURE ||
      sprite.frame.name !== step.frame
    ) {
      sprite.setTexture(HAMMER_TEXTURE, step.frame);
      const origin = data.anchor[0]! / sprite.width;
      sprite
        .setOrigin(
          direction === 1 ? origin : 1 - origin,
          data.anchor[1]! / sprite.height,
        )
        .setFlipX(direction < 0);
    }
  }

  private trail(
    sprite: Phaser.GameObjects.Image,
    kind: Strike,
    direction: number,
    untilHit: number,
  ): void {
    const g = this.effects.clear().setPosition(sprite.x, sprite.y);
    const p = 1 - untilHit / 85;
    for (const [j, color] of [0x9b43f0, 0xf59dff, 0xfffbd6].entries()) {
      g.fillStyle(color);
      for (let n = 0; n < 65; n++) {
        const u = n / 65;
        const angle = p * 2.03 - 1.63 - u * 1.33;
        const x =
          kind === 'wall'
            ? 64 - 100 * (1 - p + u)
            : -7 + (74 + j * 4) * Math.cos(angle);
        const y =
          kind === 'wall'
            ? -40 + (j - 1) * 9 + u * 10
            : -32 + (78 + j * 4) * Math.sin(angle) - 26 * u;
        const size = 1 + Math.floor(4 * (1 - u));
        if (y < 0)
          g.fillRect(Math.round(direction * x), Math.round(y), size, size);
      }
    }
  }

  private hit(kind: Strike, direction: number, x: number, y: number): void {
    const [cx, cy] = data.contacts[kind];
    this.effects.setPosition(
      x + direction * (cx! - data.anchor[0]!),
      y + cy! - data.anchor[1]!,
    );
    this.impact = { age: 0, wall: kind === 'wall', direction };
  }
  private update(seconds: number): void {
    if (!this.impact) return;
    const { age, wall, direction } = this.impact;
    const g = this.effects.clear();
    if (age >= 420) {
      this.impact = undefined;
      return;
    }
    this.impact.age += seconds * 1000;
    if (age < 300) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 27; i++) {
          const distance = Math.round(age * 0.42) - i;
          if (distance <= 0) break;
          g.fillStyle(i < 5 ? 0xfffbd6 : i < 14 ? 0xf59dff : 0x9b43f0).fillRect(
            wall ? -direction : side * distance,
            wall ? side * distance : -1,
            2,
            2,
          );
        }
      }
    }
    if (age < 90) {
      for (let i = 0; i < 19; i++) {
        const a = (i * 2 * Math.PI) / 19;
        const length = (12 + fraction(i) * 47) * (1 - age / 100);
        g.lineStyle(2, i % 2 ? 0xf59dff : 0xfffbd6).lineBetween(
          0,
          0,
          Math.round(Math.cos(a) * length),
          Math.round(Math.sin(a) * length),
        );
      }
    }
    for (const { angle, speed, color } of sparks) {
      const distance = age * speed;
      const x =
        distance * (wall ? -direction * Math.sin(angle) : Math.cos(angle));
      const y =
        distance * (wall ? Math.cos(angle) : -Math.sin(angle)) +
        0.001 * age * age;
      if (y > (wall ? 40 : 1)) continue;
      g.fillStyle(color).fillRect(Math.round(x), Math.round(y), 2, 2);
    }
  }
}
