import type Phaser from 'phaser';
import type { PlayerCharacter } from '../entities/PlayerCharacter';

export class LiftControlStation {
  private readonly cabin: Phaser.GameObjects.Container;
  private readonly glass: Phaser.GameObjects.Image;
  private readonly lamp: Phaser.GameObjects.Image;
  private readonly truss: Phaser.GameObjects.Image;
  public constructor(
    scene: Phaser.Scene,
    public readonly x: number,
    platformTop: number,
  ) {
    const layer = (name: string, left: number, top: number) =>
      scene.add.image(left, top, 'archive-' + name).setOrigin(0);
    layer('rails', x - 120, platformTop - 540).setDepth(1);
    this.truss = layer('truss', x - 85, platformTop - 330).setDepth(7.6);
    this.lamp = layer('lamp-off', -17, -89);
    this.cabin = scene.add
      .container(x, platformTop, [
        layer('cabin-rear', -120, -146),
        layer('deck', -120, 0),
        layer('console', -34, -84),
        this.lamp,
      ])
      .setDepth(4);
    this.glass = layer('cabin-glass', x - 120, platformTop - 146)
      .setDepth(7.5)
      .setAlpha(0.36);
  }
  public setPlatformTop(
    top: number,
    moving: boolean,
    crew: readonly PlayerCharacter[],
  ): void {
    this.cabin.setY(top);
    this.glass.setY(top - 146);
    const overlap = crew.some(
      (actor) =>
        Math.abs(actor.physicsObject.x - this.x) < 120 &&
        Math.abs(actor.physicsObject.y - this.truss.y - 101) < 155,
    );
    // Called once per fixed simulation step.
    this.glass.alpha += ((moving ? 1 : 0.36) - this.glass.alpha) * 0.15;
    this.truss.alpha += ((overlap ? 0.32 : 1) - this.truss.alpha) * 0.22;
  }
  public setPowered(powered: boolean): void {
    this.lamp.setTexture(powered ? 'archive-lamp-on' : 'archive-lamp-off');
  }
}
