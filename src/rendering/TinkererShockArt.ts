import type Phaser from 'phaser';

import type { Position } from './interpolatePosition';

const ARC_BEAT_SECONDS = 0.25;
const CORONA_CENTER_Y = -44;

// Foot-relative outline. The longer forks reach past the gloves, helmet, and boots.
const CORONA = [
  [-48, -82],
  [-25, -73],
  [-31, -93],
  [-14, -83],
  [-9, -92],
  [1, -79],
  [13, -94],
  [8, -83],
  [19, -86],
  [21, -77],
  [37, -87],
  [33, -69],
  [52, -77],
  [46, -68],
  [52, -69],
  [44, -60],
  [57, -62],
  [47, -48],
  [59, -42],
  [50, -40],
  [53, -36],
  [45, -32],
  [54, -23],
  [38, -20],
  [47, -7],
  [28, -12],
  [34, 1],
  [21, -4],
  [13, 4],
  [4, -2],
  [-7, 6],
  [-15, -5],
  [-33, 3],
  [-27, -11],
  [-46, -7],
  [-42, -15],
  [-48, -14],
  [-38, -22],
  [-52, -18],
  [-45, -32],
  [-59, -29],
  [-49, -44],
  [-60, -50],
  [-50, -52],
  [-54, -57],
  [-44, -58],
  [-53, -70],
  [-37, -66],
] as const;

const FLASHES = [
  [
    [
      [-31, -74],
      [-39, -65],
      [-34, -64],
      [-43, -53],
    ],
    [
      [52, -66],
      [40, -57],
      [44, -53],
      [29, -46],
      [31, -42],
      [20, -37],
    ],
    [
      [-25, -24],
      [-15, -19],
      [-23, -15],
      [-11, -12],
      [-21, -5],
    ],
  ],
  [
    [
      [-30, -37],
      [-36, -29],
      [-31, -28],
      [-40, -18],
    ],
    [
      [35, -53],
      [28, -43],
      [35, -41],
      [27, -30],
    ],
    [
      [17, -74],
      [13, -68],
      [18, -68],
      [14, -62],
    ],
  ],
] as const;

function drawArc(
  graphics: Phaser.GameObjects.Graphics,
  points: readonly (readonly [number, number])[],
  thickness: number,
): void {
  for (let index = 1; index < points.length; index++) {
    const [x, y] = points[index - 1]!;
    const [endX, endY] = points[index]!;
    const steps = Math.max(Math.abs(endX - x), Math.abs(endY - y));
    for (let step = 0; step <= steps; step++) {
      const t = step / steps;
      graphics.fillRect(
        Math.round(x + (endX - x) * t - thickness / 2),
        Math.round(y + (endY - y) * t - thickness / 2),
        thickness,
        thickness,
      );
    }
  }
}

function drawCorona(graphics: Phaser.GameObjects.Graphics): void {
  for (const [scale, color] of [
    [1, 0xb89535],
    [0.84, 0xe2c466],
  ] as const) {
    graphics.fillStyle(color).fillPoints(
      CORONA.map(([x, y]) => ({
        x: Math.round(x * scale),
        y: Math.round(CORONA_CENTER_Y + (y - CORONA_CENTER_Y) * scale),
      })),
      true,
    );
  }
}

export class TinkererShockArt {
  private readonly corona: Phaser.GameObjects.Graphics;
  private readonly sparks: readonly Phaser.GameObjects.Graphics[];
  private elapsedSeconds = 0;

  public constructor(scene: Phaser.Scene) {
    this.corona = scene.add.graphics().setVisible(false);
    drawCorona(this.corona);
    this.sparks = FLASHES.map((paths) => {
      const graphics = scene.add.graphics().setVisible(false);
      graphics.fillStyle(0xa36d0a);
      paths.forEach((path) => drawArc(graphics, path, 4));
      graphics.fillStyle(0xfff8b4);
      paths.forEach((path) => drawArc(graphics, path, 2));
      return graphics;
    });
  }

  public hide(): void {
    this.corona.setVisible(false);
    for (const sparks of this.sparks) sparks.setVisible(false);
  }

  public reset(): void {
    this.elapsedSeconds = 0;
    this.hide();
  }

  public advance(deltaSeconds: number): void {
    this.elapsedSeconds += deltaSeconds;
  }

  public render(feet: Position, depth: number, flipped: boolean): void {
    const flash = Math.floor(this.elapsedSeconds / ARC_BEAT_SECONDS) % 4;
    const facing = flipped ? -1 : 1;
    const peak = flash % 2 === 0;
    this.corona
      .setVisible(true)
      .setPosition(feet.x, feet.y)
      .setDepth(depth - 0.1)
      .setScale(flash < 2 ? facing : -facing, 1)
      .setAlpha(peak ? 0.26 : 0.14);
    this.sparks.forEach((sparks, index) => {
      sparks
        .setVisible(flash === index * 2)
        .setPosition(feet.x, feet.y)
        .setDepth(depth + 0.1)
        .setScale(facing, 1);
    });
  }
}
