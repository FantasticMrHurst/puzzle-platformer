import Phaser from 'phaser';

import type { PlayerCharacter } from '../entities/PlayerCharacter';
import type { StaticGeometryData } from '../levels/LevelSchema';

const DEFAULT_BREAK_REACH_PX = 34;
const ROPE_POINT_SPACING_PX = 18;
const ROPE_GRAVITY = 1_200;
const ROPE_DAMPING = 0.985;
const ROPE_FLOOR_DRAG = 0.72;
const ROPE_CONSTRAINT_PASSES = 12;
type PulleyBounds = Pick<StaticGeometryData, 'x' | 'y' | 'width' | 'height'>;

interface RopePoint {
  x: number;
  y: number;
  previousX: number;
  previousY: number;
  grounded: boolean;
}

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
  private ropePoints: RopePoint[] = [];
  private ropeLinkLength = 0;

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
    const path =
      this.ropePoints.length > 0
        ? this.ropePoints
        : this.getSuspendedPath(weight?.getBounds());
    this.drawRope(path);
  }

  public advanceRope(
    weight: Phaser.GameObjects.Rectangle,
    terrain: Phaser.Physics.Arcade.StaticGroup,
    deltaSeconds: number,
  ): void {
    if (!this.broken) return;

    const bounds = weight.getBounds();
    if (this.ropePoints.length === 0) this.releaseRope(bounds);
    const [anchor, ...freePoints] = this.ropePoints;
    if (anchor === undefined) return;
    anchor.x = bounds.centerX;
    anchor.y = bounds.top;
    const surfaces = terrain
      .getChildren()
      .map(({ body }) => body)
      .filter(
        (body): body is Phaser.Physics.Arcade.StaticBody =>
          body instanceof Phaser.Physics.Arcade.StaticBody && body.enable,
      );

    for (const point of freePoints) {
      const drag = ROPE_DAMPING * (point.grounded ? ROPE_FLOOR_DRAG : 1);
      const velocityX = (point.x - point.previousX) * drag;
      const velocityY = (point.y - point.previousY) * ROPE_DAMPING;
      point.previousX = point.x;
      point.previousY = point.y;
      point.x += velocityX;
      point.y += velocityY + ROPE_GRAVITY * deltaSeconds * deltaSeconds;
      point.grounded = false;
    }

    for (let pass = 0; pass < ROPE_CONSTRAINT_PASSES; pass++) {
      for (let i = 1; i < this.ropePoints.length; i++) {
        const a = this.ropePoints[i - 1]!;
        const b = this.ropePoints[i]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 0.001) continue;
        const correction = (distance - this.ropeLinkLength) / distance;
        if (i > 1) {
          a.x += dx * correction * 0.5;
          a.y += dy * correction * 0.5;
        }
        const share = i === 1 ? 1 : 0.5;
        b.x -= dx * correction * share;
        b.y -= dy * correction * share;
      }
      for (const point of freePoints) {
        for (const surface of surfaces) {
          const floorY = surface.top - 2;
          if (
            point.x >= surface.left &&
            point.x <= surface.right &&
            point.y > floorY &&
            point.previousY <= floorY &&
            point.y < surface.bottom
          ) {
            point.y = floorY;
            point.grounded = true;
          }
        }
      }
    }
  }

  public canBreak(character: PlayerCharacter): boolean {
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
    return gapX <= this.breakReach && gapY <= this.breakReach;
  }

  public tryBreak(character: PlayerCharacter): boolean {
    if (!this.canBreak(character)) return false;
    this.setBroken(true);
    return true;
  }

  public isBroken(): boolean {
    return this.broken;
  }

  public reset(): void {
    this.ropePoints = [];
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

  private getSuspendedPath(
    weight?: Phaser.Geom.Rectangle,
  ): Phaser.Math.Vector2[] {
    const { x, y, radius } = this.wheel;
    return [
      new Phaser.Math.Vector2(
        weight?.centerX ?? x + radius,
        weight?.top ?? y + 90,
      ),
      new Phaser.Math.Vector2(x + radius, y),
      new Phaser.Math.Vector2(x, y - radius),
      new Phaser.Math.Vector2(x - radius, y),
      new Phaser.Math.Vector2(
        this.barrel.x + this.barrel.width / 2,
        this.barrel.y,
      ),
    ];
  }

  private releaseRope(weight: Phaser.Geom.Rectangle): void {
    const path = this.getSuspendedPath(weight);
    const lengths = path.slice(1).map((point, i) => point.distance(path[i]!));
    const length = lengths.reduce((sum, piece) => sum + piece, 0);
    const links = Math.max(1, Math.ceil(length / ROPE_POINT_SPACING_PX));
    this.ropeLinkLength = length / links;
    let segment = 0;
    let segmentStart = 0;
    for (let i = 0; i <= links; i++) {
      const distance = i * this.ropeLinkLength;
      while (
        segment < lengths.length - 1 &&
        distance > segmentStart + lengths[segment]!
      ) {
        segmentStart += lengths[segment]!;
        segment++;
      }
      const fraction = (distance - segmentStart) / (lengths[segment] || 1);
      const start = path[segment]!;
      const end = path[segment + 1]!;
      const x = Phaser.Math.Linear(start.x, end.x, fraction);
      const y = Phaser.Math.Linear(start.y, end.y, fraction);
      this.ropePoints.push({
        x,
        y,
        previousX: x,
        previousY: y,
        grounded: false,
      });
    }
  }

  private drawRope(points: { readonly x: number; readonly y: number }[]): void {
    this.pulleyArt.lineStyle(5, 0x1e293b, 1).strokePoints(points);
    this.pulleyArt.lineStyle(2, 0xfbbf24, 1).strokePoints(points);
  }
}
