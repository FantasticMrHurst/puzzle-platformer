import Phaser from 'phaser';

import type { PlayerCharacter } from '../entities/PlayerCharacter';
import type { StaticGeometryData } from '../levels/LevelSchema';

const DEFAULT_BREAK_REACH_PX = 34;
type PulleyBounds = Pick<StaticGeometryData, 'x' | 'y' | 'width' | 'height'>;

interface PulleyWheelLayout {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly mountX: number;
  readonly mountY: number;
}

/** Brute smashes the barrel anchor, releasing the suspended weight. */
export class SmashablePulley {
  public breakReach = DEFAULT_BREAK_REACH_PX;
  public readonly physicsObject: Phaser.GameObjects.Rectangle;
  private readonly body: Phaser.Physics.Arcade.StaticBody;
  private readonly pulleyArt: Phaser.GameObjects.Graphics;
  private readonly barrelArt: Phaser.GameObjects.Graphics;
  private readonly label: Phaser.GameObjects.Text;
  private broken = false;

  public constructor(
    scene: Phaser.Scene,
    private readonly barrel: PulleyBounds,
    private readonly wheel: PulleyWheelLayout,
  ) {
    const { x, y, width, height } = barrel;
    this.physicsObject = scene.add
      .rectangle(x + width / 2, y + height / 2, width, height, 0x92400e)
      .setStrokeStyle(3, 0xfbbf24)
      .setDepth(4);
    scene.physics.add.existing(this.physicsObject, true);
    if (
      !(this.physicsObject.body instanceof Phaser.Physics.Arcade.StaticBody)
    ) {
      throw new TypeError(
        'Smashable pulley barrel requires a static Arcade body',
      );
    }
    this.body = this.physicsObject.body;
    this.pulleyArt = scene.add.graphics().setDepth(3.5);
    this.barrelArt = scene.add.graphics().setDepth(4.5);
    this.drawBarrelMarkings();
    this.label = scene.add
      .text(x + width / 2, y - 8, 'CRUSH BARREL · BRUTE F', {
        color: '#fde68a',
        backgroundColor: '#080b16dd',
        fontSize: '12px',
        padding: { x: 4, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(6);
  }

  public render(weight?: Phaser.GameObjects.Rectangle): void {
    this.pulleyArt.clear();
    this.drawMountAndWheel();
    this.drawRope(weight?.getBounds());
  }

  public tryBreak(character: PlayerCharacter): boolean {
    if (
      this.isBroken() ||
      !character.hasAbility('break-barrier') ||
      !character.getContacts().grounded
    ) {
      return false;
    }

    const actor = character.physicsObject.getBounds();
    const target = this.physicsObject.getBounds();
    const gapX = Math.max(
      0,
      target.left - actor.right,
      actor.left - target.right,
    );
    const gapY = Math.max(
      0,
      target.top - actor.bottom,
      actor.top - target.bottom,
    );
    if (gapX > this.breakReach || gapY > this.breakReach) return false;

    this.setBroken(true);
    return true;
  }

  public isBroken(): boolean {
    return this.broken;
  }

  public reset(): void {
    this.setBroken(false);
  }

  private setBroken(broken: boolean): void {
    this.broken = broken;
    this.body.enable = !broken;
    this.physicsObject.setVisible(!broken);
    this.barrelArt.setVisible(!broken);
    this.label.setVisible(!broken);
  }

  private drawBarrelMarkings(): void {
    const { x, y, width, height } = this.barrel;
    this.barrelArt.lineStyle(3, 0xfbbf24, 1);
    this.barrelArt.lineBetween(
      x + 2,
      y + height * 0.28,
      x + width - 2,
      y + height * 0.28,
    );
    this.barrelArt.lineBetween(
      x + 2,
      y + height * 0.72,
      x + width - 2,
      y + height * 0.72,
    );
    this.barrelArt.lineStyle(2, 0x451a03, 1);
    this.barrelArt.lineBetween(
      x + width * 0.3,
      y + 5,
      x + width * 0.3,
      y + height - 5,
    );
    this.barrelArt.lineBetween(
      x + width * 0.7,
      y + 5,
      x + width * 0.7,
      y + height - 5,
    );
    this.barrelArt.lineBetween(
      x + width * 0.5,
      y + height * 0.38,
      x + width * 0.43,
      y + height * 0.52,
    );
    this.barrelArt.lineBetween(
      x + width * 0.43,
      y + height * 0.52,
      x + width * 0.56,
      y + height * 0.63,
    );
    this.barrelArt.lineBetween(
      x + width * 0.56,
      y + height * 0.63,
      x + width * 0.49,
      y + height * 0.78,
    );
  }

  private drawMountAndWheel(): void {
    const { x, y, radius, mountX, mountY } = this.wheel;
    this.pulleyArt.lineStyle(8, 0x334155, 1);
    this.pulleyArt.lineBetween(mountX, mountY, x, y - radius);
    this.pulleyArt.lineStyle(3, 0x94a3b8, 1);
    this.pulleyArt.strokeCircle(x, y, radius);
    this.pulleyArt.fillStyle(0x475569, 1);
    this.pulleyArt.fillCircle(x, y, radius * 0.72);
    this.pulleyArt.fillStyle(0xcbd5e1, 1);
    this.pulleyArt.fillCircle(x, y, radius * 0.2);
  }

  private drawRope(weightBounds?: Phaser.Geom.Rectangle): void {
    const { x: wheelX, y: wheelY, radius } = this.wheel;
    const barrelAnchorX = this.barrel.x + this.barrel.width / 2;
    const barrelAnchorY = this.barrel.y;
    const wheelLeftX = wheelX - radius * 0.72;
    const wheelRightX = wheelX + radius;
    const ropeEndY = weightBounds?.top ?? wheelY + 90;
    const weightCenterX = weightBounds?.centerX ?? wheelRightX;

    if (this.broken) {
      this.drawRopeSegment(
        wheelLeftX,
        wheelY,
        barrelAnchorX,
        barrelAnchorY + this.barrel.height - 2,
      );
    } else {
      this.drawRopeSegment(barrelAnchorX, barrelAnchorY, wheelLeftX, wheelY);
    }
    this.drawRopeSegment(wheelRightX, wheelY, weightCenterX, ropeEndY);
  }

  private drawRopeSegment(
    startX: number,
    startY: number,
    endX: number,
    endY: number,
  ): void {
    this.pulleyArt.lineStyle(5, 0x1e293b, 1);
    this.pulleyArt.lineBetween(startX, startY, endX, endY);
    this.pulleyArt.lineStyle(2, 0xfbbf24, 1);
    this.pulleyArt.lineBetween(startX, startY, endX, endY);
  }
}
