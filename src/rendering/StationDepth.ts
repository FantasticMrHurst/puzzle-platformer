import type Phaser from 'phaser';

export const DISTANT_SCROLL = 0.84;

// The masks belong to the station. Each camera scrolls the view behind them.
function aperture(scene: Phaser.Scene) {
  const shape = scene.make.graphics({ x: 0, y: 0 }, false);
  scene.events.once('shutdown', () => shape.destroy());
  return shape.fillStyle(0xffffff);
}

export function addVaultView(
  scene: Phaser.Scene,
  x: number,
  top: number,
  scale: number,
) {
  // One opening along the flowering arch, clock silhouette and stone sill.
  // No interior cuts: the ribs, glazing and village share one transform.
  const glass = aperture(scene).setPosition(x, top).setScale(scale);
  const outline = [
    [198, 63],
    [208, 55],
    [213, 54],
    [218, 68],
    [225, 79],
    [230, 95],
    [234, 83],
    [237, 62],
    [238, 52],
    [250, 44],
    [255, 54],
    [256, 43],
    [269, 35],
    [284, 29],
    [291, 41],
    [293, 58],
    [299, 80],
    [304, 58],
    [305, 32],
    [326, 22],
    [337, 46],
    [341, 43],
    [345, 22],
    [367, 13],
    [382, 6],
    [396, -1],
    [782, -1],
    [813, 15],
    [843, 38],
    [870, 68],
    [893, 105],
    [913, 150],
    [925, 192],
    [604, 216],
    [350, 232],
    [236, 229],
    [241, 210],
    [242, 190],
    [236, 176],
    [226, 163],
    [217, 161],
    [205, 158],
    [205, 150],
    [201, 146],
    [201, 141],
    [198, 135],
    [198, 121],
    [200, 112],
    [198, 104],
    [198, 90],
  ] as const;
  glass.fillPoints(
    outline.map(([u, v]) => ({ x: u, y: v })),
    true,
  );
  const mask = glass.createGeometryMask();
  const origin = x * DISTANT_SCROLL;
  scene.add
    .image(origin - 160, top - 280, 'tutorial-city-depth/city')
    .setOrigin(0)
    .setDisplaySize(2000, 1125)
    .setScrollFactor(DISTANT_SCROLL, 1)
    .setTint(0xffadff)
    .setMask(mask);

  // Extend both ends past the aperture for the full camera travel.
  const frame = scene.add
    .graphics()
    .setPosition(origin, top)
    .setScale(scale)
    .setScrollFactor(DISTANT_SCROLL, 1)
    .setMask(mask);
  frame.fillStyle(0x7227db, 0.22).fillRect(-200, 0, 1300, 268);
  const curve = (point: (t: number) => { x: number; y: number }) =>
    Array.from({ length: 33 }, (_, i) => point(i / 32));
  for (const [width, colour] of [
    [5, 0x100f24],
    [1, 0x675480],
  ] as const) {
    frame.lineStyle(width, colour);
    for (let u = -186; u < 1050; u += 74)
      frame.strokePoints(
        curve((t) => ({ x: u + 174 * t - 74 * t * t, y: 260 * t })),
      );
    for (let v = -96; v < 240; v += 43)
      frame.strokePoints(
        curve((t) => ({
          x: -220 + 1300 * t,
          y: v + 224 * (1 - t) ** 2 + 24 * (1 - t),
        })),
      );
  }
  for (const u of [258, 554, 850]) {
    for (const [width, colour, offset] of [
      [24, 0x100e21, 0],
      [18, 0x342643, 0],
      [2, 0x775672, -7],
      [2, 0x181426, 6],
    ] as const)
      frame
        .lineStyle(width, colour)
        .strokePoints(
          curve((t) => ({ x: u + offset + 174 * t - 74 * t * t, y: 260 * t })),
        );
  }
}
