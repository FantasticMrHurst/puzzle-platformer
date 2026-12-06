import type Phaser from 'phaser';

import { drawLightningBolt } from './PowerMarkings';

const OFFLINE_LIGHT = 0xf87171;
const ONLINE_LIGHT = 0x4ade80;

export class LiftControlStation {
  private readonly cabinet: Phaser.GameObjects.Container;
  private readonly lamp: Phaser.GameObjects.Arc;
  private readonly glow: Phaser.GameObjects.Arc;
  private readonly screen: Phaser.GameObjects.Rectangle;

  public constructor(
    private readonly scene: Phaser.Scene,
    public readonly x: number,
    platformTop: number,
  ) {
    const chassis = scene.add.graphics();
    chassis
      .fillStyle(0x1e293b)
      .fillRoundedRect(-30, -84, 60, 78, 5)
      .lineStyle(2, 0x94a3b8)
      .strokeRoundedRect(-30, -84, 60, 78, 5)
      .fillStyle(0x334155)
      .fillRect(-34, -8, 68, 8)
      .fillStyle(0x475569)
      .fillRect(-24, -27, 48, 8)
      .fillStyle(0x0f172a)
      .fillRect(-19, -25, 28, 4);

    this.screen = scene.add
      .rectangle(0, -46, 46, 27, 0x0f172a)
      .setStrokeStyle(2, 0x64748b);
    this.glow = scene.add.circle(0, -72, 11, OFFLINE_LIGHT, 0.22);
    this.lamp = scene.add
      .circle(0, -72, 7, OFFLINE_LIGHT)
      .setStrokeStyle(2, 0x0f172a);
    const powerMark = scene.add.graphics();
    drawLightningBolt(powerMark, 0, -46, 20);
    this.cabinet = scene.add
      .container(x, platformTop, [
        chassis,
        this.screen,
        powerMark,
        this.glow,
        this.lamp,
      ])
      .setDepth(4);
  }

  public setPlatformTop(platformTop: number): void {
    this.cabinet.setY(platformTop);
  }

  public setPowered(powered: boolean): void {
    this.scene.tweens.killTweensOf(this.glow);
    const color = powered ? ONLINE_LIGHT : OFFLINE_LIGHT;
    this.screen.setFillStyle(powered ? 0x164e43 : 0x0f172a);
    this.lamp.setFillStyle(color);
    this.glow.setFillStyle(color, 0.22).setScale(1);
    if (powered) {
      this.scene.tweens.add({
        targets: this.glow,
        scale: 1.35,
        duration: 250,
        yoyo: true,
      });
    }
  }
}
