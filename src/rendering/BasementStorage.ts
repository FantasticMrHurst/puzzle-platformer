import type Phaser from 'phaser';
import {
  TUTORIAL_ROOM_02_PIT_FLOOR_Y,
  TUTORIAL_ROOM_02_STORAGE_CRATES,
} from '../levels/tutorialRoom02';

export function addBasementStorage(scene: Phaser.Scene, roomX: number): void {
  const scenery = scene.add.graphics().setDepth(1);
  const boxes = scene.add.graphics().setDepth(2);
  const floor = TUTORIAL_ROOM_02_PIT_FLOOR_Y;
  const slate = 0x2f2540;
  const shadedSlate = 0x191726;
  const edge = 0x695573;
  const brass = 0xb18255;
  const lightBrass = 0xc09a65;
  const darkBrass = 0x4f3841;
  const timber = 0x49313a;

  const at = (x: number, y: number) => ({ x: roomX + x, y });
  const rect = (
    g: Phaser.GameObjects.Graphics,
    color: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ) => g.fillStyle(color).fillRect(roomX + x, y, w, h);
  const decoration = (
    color: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ) => rect(scenery, color, x, y, w, h);
  const facet = (
    color: number,
    points: readonly (readonly [number, number])[],
  ) =>
    scenery.fillStyle(color).fillPoints(
      points.map(([x, y]) => at(x, y)),
      true,
    );
  const pin = (g: Phaser.GameObjects.Graphics, x: number, y: number) =>
    g.fillStyle(lightBrass).fillCircle(roomX + x, y, 1.5);

  // Offcuts sit in low sorting bins beneath the hatch and beyond the bookcase.
  for (const [x, pieces] of [
    [
      1068,
      [
        [10, 25, 17],
        [31, 33, 23],
        [54, 23, 16],
      ],
    ],
    [
      2776,
      [
        [12, 31, 21],
        [40, 42, 23],
        [64, 29, 19],
      ],
    ],
  ] as const) {
    scenery
      .fillStyle(0x10101b, 0.65)
      .fillEllipse(roomX + x + 42, floor - 2, 101, 9);
    decoration(shadedSlate, x, floor - 23, 86, 23);
    for (const [offset, height, width] of pieces) {
      const left = x + offset;
      facet(slate, [
        [left, floor - 16],
        [left + 3, floor - height + 6],
        [left + width / 2, floor - height],
        [left + width, floor - height + 9],
        [left + width, floor - 16],
      ]);
      facet(edge, [
        [left + 3, floor - height + 6],
        [left + width / 2, floor - height],
        [left + width - 4, floor - height + 8],
        [left + 7, floor - height + 10],
      ]);
    }
    decoration(timber, x + 3, floor - 16, 80, 14);
    decoration(brass, x + 3, floor - 17, 80, 2);
    decoration(darkBrass, x + 11, floor - 15, 5, 15);
    decoration(darkBrass, x + 70, floor - 15, 5, 15);
    for (const offset of [13, 72]) {
      pin(scenery, x + offset, floor - 13);
      pin(scenery, x + offset, floor - 5);
    }
  }

  // A low bench and hanging tongs make a recognizable stoneworking station.
  const bench = 1827;
  decoration(timber, bench + 11, floor - 47, 10, 47);
  decoration(edge, bench + 11, floor - 44, 2, 41);
  decoration(timber, bench + 110, floor - 47, 9, 47);
  decoration(edge, bench + 110, floor - 44, 2, 41);
  decoration(timber, bench + 14, floor - 19, 101, 5);
  decoration(slate, bench, floor - 54, 130, 11);
  decoration(edge, bench, floor - 54, 130, 2);
  decoration(darkBrass, bench + 4, floor - 46, 122, 3);
  facet(shadedSlate, [
    [bench + 13, floor - 76],
    [bench + 72, floor - 76],
    [bench + 62, floor - 69],
    [bench + 51, floor - 68],
    [bench + 51, floor - 60],
    [bench + 59, floor - 56],
    [bench + 59, floor - 54],
    [bench + 25, floor - 54],
    [bench + 25, floor - 58],
    [bench + 32, floor - 61],
    [bench + 32, floor - 67],
    [bench + 22, floor - 69],
  ]);
  decoration(edge, bench + 14, floor - 76, 55, 2);
  decoration(edge, bench + 25, floor - 57, 32, 1);
  decoration(timber, bench + 85, floor - 59, 31, 4);
  decoration(edge, bench + 82, floor - 64, 9, 10);
  decoration(timber, bench + 88, floor - 106, 6, 52);
  decoration(timber, bench + 119, floor - 106, 6, 52);
  decoration(edge, bench + 88, floor - 106, 37, 3);
  decoration(shadedSlate, bench + 94, floor - 102, 25, 12);
  decoration(brass, bench + 94, floor - 102, 25, 2);
  scenery.lineStyle(2, brass);
  scenery.lineBetween(
    roomX + bench + 101,
    floor - 96,
    roomX + bench + 111,
    floor - 77,
  );
  scenery.lineBetween(
    roomX + bench + 113,
    floor - 96,
    roomX + bench + 105,
    floor - 77,
  );

  // The far bay stores sealed cartridges upright in a timber cradle.
  const rack = 3232;
  decoration(shadedSlate, rack, floor - 87, 117, 87);
  decoration(timber, rack + 5, floor - 81, 107, 66);
  for (const [x, height, glass] of [
    [rack + 14, 54, 0x395d66],
    [rack + 46, 45, 0x31505f],
    [rack + 79, 62, 0x426674],
  ] as const) {
    const y = floor - height - 11;
    decoration(darkBrass, x, y, 23, height);
    decoration(glass, x + 5, y + 9, 13, height - 18);
    decoration(0x66878b, x + 7, y + 12, 2, height - 24);
    decoration(brass, x + 3, y + 3, 17, 6);
    decoration(brass, x + 3, floor - 20, 17, 5);
  }
  decoration(edge, rack, floor - 87, 117, 3);
  decoration(darkBrass, rack - 4, floor - 15, 125, 9);
  pin(scenery, rack + 6, floor - 10);
  pin(scenery, rack + 110, floor - 10);

  // The brighter top edges identify the two solid boxes. Their art uses the live bounds.
  for (const [
    index,
    { x, y, width, height },
  ] of TUTORIAL_ROOM_02_STORAGE_CRATES.entries()) {
    rect(boxes, shadedSlate, x, y, width, height);
    rect(boxes, slate, x + 4, y + 5, width - 8, height - 9);
    rect(boxes, timber, x + 12, y + 11, width - 24, height - 19);
    rect(boxes, edge, x + 5, y + 6, width - 10, 2);
    rect(boxes, 0x4d3b55, x + 12, y + 12, width - 24, 1);
    // Flecks and short grain lines stay inside the panels.
    for (let i = 0; i < 31; i++) {
      const px = x + 14 + ((i * 23 + index * 11) % (width - 30));
      const py = y + 13 + ((i * 19) % (height - 23));
      rect(boxes, i % 3 === 0 ? 0x775456 : 0x523946, px, py, 2 + (i % 6), 1);
    }
    for (let plankY = y + 16; plankY < floor - 7; plankY += 8) {
      rect(boxes, 0x35283b, x + 11, plankY, width - 22, 2);
    }
    const endY = index === 0 ? y + 14 : floor - 9;
    const startY = index === 0 ? floor - 9 : y + 14;
    boxes
      .lineStyle(8, shadedSlate)
      .lineBetween(roomX + x + 13, startY, roomX + x + width - 13, endY);
    boxes
      .lineStyle(4, edge)
      .lineBetween(
        roomX + x + 13,
        startY - 2,
        roomX + x + width - 13,
        endY - 2,
      );
    rect(boxes, brass, x, y, width, 5);
    rect(boxes, lightBrass, x + 1, y, width - 2, 2);
    rect(boxes, darkBrass, x + 1, floor - 5, width - 2, 4);
    const tag = index === 0 ? x + 19 : x + width - 32;
    rect(boxes, shadedSlate, tag - 1, y + 10, 15, 10);
    rect(boxes, brass, tag, y + 11, 13, 8);
    rect(boxes, darkBrass, tag + 3, y + 14, 7, 2);
    for (const dx of [4, width - 8]) {
      rect(boxes, brass, x + dx, y + 4, 4, height - 7);
      pin(boxes, x + dx + 2, y + 9);
      pin(boxes, x + dx + 2, floor - 8);
    }
  }
}
