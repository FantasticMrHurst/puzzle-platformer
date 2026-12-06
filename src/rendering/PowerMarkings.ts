import type Phaser from 'phaser';

export type PowerShape = 'square' | 'circle' | 'triangle';

export interface PowerSignLayout {
  readonly x: number;
  readonly floorY: number;
  readonly color: number;
  readonly shape: PowerShape;
}

const PANEL_EDGE = 0x172232;
const SYMBOL_LIGHT = 0xf8fafc;
const POWER_YELLOW = 0xfacc15;

export function drawLightningBolt(
  graphics: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  height: number,
): void {
  const points = [
    [0.04, -0.5],
    [0.34, -0.5],
    [0.13, -0.08],
    [0.36, -0.08],
    [-0.19, 0.5],
    [-0.05, 0.05],
    [-0.34, 0.05],
  ] as const;
  graphics.fillStyle(POWER_YELLOW).fillPoints(
    points.map(([dx, dy]) => ({ x: x + dx * height, y: y + dy * height })),
    true,
  );
}

export function drawPowerChalkboard(
  scene: Phaser.Scene,
  x: number,
  floorY: number,
): void {
  const y = floorY - 112;
  const board = scene.add.graphics().setDepth(2);
  board
    .fillStyle(0x584333)
    .fillRoundedRect(x - 130, y - 45, 260, 90, 6)
    .fillStyle(0x142e2b)
    .fillRoundedRect(x - 124, y - 39, 248, 78, 4)
    .fillStyle(0x7a614a)
    .fillRect(x - 134, y + 42, 268, 5);

  drawPowerShape(board, 'square', x - 94, y, 14, POWER_YELLOW);
  drawPowerShape(board, 'square', x, y, 14, 0x60a5fa);
  for (const [offset, symbol] of [
    [-47, '+'],
    [47, '='],
  ] as const) {
    scene.add
      .text(x + offset, y, symbol, {
        fontFamily: 'ui-monospace, monospace',
        fontSize: '31px',
        color: '#f1f5f9',
      })
      .setOrigin(0.5)
      .setDepth(2);
  }
  drawLightningBolt(board, x + 94, y, 37);
}

export function drawPowerShape(
  graphics: Phaser.GameObjects.Graphics,
  shape: PowerShape,
  x: number,
  y: number,
  radius: number,
  color: number,
): void {
  graphics.fillStyle(color);
  if (shape === 'square') {
    graphics.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  } else if (shape === 'circle') {
    graphics.fillCircle(x, y, radius);
  } else {
    graphics.fillTriangle(
      x,
      y - radius,
      x + radius,
      y + radius - 2,
      x - radius,
      y + radius - 2,
    );
  }
}

export function drawPowerSign(
  scene: Phaser.Scene,
  { x, floorY, color, shape }: PowerSignLayout,
): void {
  const sign = scene.add.graphics().setDepth(2);
  const y = floorY - 64;
  sign.fillStyle(PANEL_EDGE).fillRect(x - 5, y + 12, 10, floorY - y - 12);
  sign.fillStyle(0x768896).fillRect(x - 2, y + 18, 3, floorY - y - 22);
  sign.fillStyle(0x495566).fillRect(x - 12, floorY - 5, 24, 5);

  // Chamfered plates share a housing so the symbol and paint identify each line.
  for (const [size, paint] of [
    [26, PANEL_EDGE],
    [23, SYMBOL_LIGHT],
    [20, color],
  ] as const) {
    const corner = 8;
    sign.fillStyle(paint).fillPoints(
      [
        { x: x - size + corner, y: y - size },
        { x: x + size - corner, y: y - size },
        { x: x + size, y: y - size + corner },
        { x: x + size, y: y + size - corner },
        { x: x + size - corner, y: y + size },
        { x: x - size + corner, y: y + size },
        { x: x - size, y: y + size - corner },
        { x: x - size, y: y - size + corner },
      ],
      true,
    );
  }
  drawPowerShape(sign, shape, x, y, 12, SYMBOL_LIGHT);
}
