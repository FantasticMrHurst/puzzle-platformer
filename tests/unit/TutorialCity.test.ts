import { expect, test, vi } from 'vitest';
import placement from '../../src/assets/tutorial/city/placement.json';
import {
  TUTORIAL_ROOM_02_BREAKABLE_FLOOR,
  TUTORIAL_ROOM_02_GATE,
  TUTORIAL_ROOM_02_PRESSURE_PLATE,
  TUTORIAL_ROOM_02_SPIKE_HAZARD,
  TUTORIAL_ROOM_02_TERRAIN,
  TUTORIAL_ROOM_02_WEIGHT,
} from '../../src/levels/tutorialRoom02';

const { readFileSync } = await vi.importActual<{
  readFileSync(path: string): Uint8Array;
}>('node:fs');

function dimensions(file: string) {
  const png = readFileSync('src/assets/tutorial/city/' + file + '.png');
  // PNG IHDR stores width and height as consecutive big-endian integers.
  const header = new DataView(png.buffer, png.byteOffset, 24);
  return { width: header.getUint32(16), height: header.getUint32(20) };
}

test('city terrain and devices match live footprints with a flush plate', () => {
  const terrain = placement.layers.filter((layer) => layer.collider);
  expect(terrain).toHaveLength(TUTORIAL_ROOM_02_TERRAIN.length);
  for (const { id, x, y, width, height } of TUTORIAL_ROOM_02_TERRAIN) {
    const layer = terrain.find((item) => item.collider === id);
    expect(layer, id).toMatchObject({ x, y });
    expect(dimensions(layer!.file), id).toEqual({ width, height });
  }
  const plate = TUTORIAL_ROOM_02_PRESSURE_PLATE;
  for (const [name, { x, y, width, height }] of [
    ['gate-closed', TUTORIAL_ROOM_02_GATE],
    ['hatch-intact', TUTORIAL_ROOM_02_BREAKABLE_FLOOR],
    ['spikes', TUTORIAL_ROOM_02_SPIKE_HAZARD],
    ['block', TUTORIAL_ROOM_02_WEIGHT],
    ['plate-off', { ...plate, y: plate.y + plate.height }],
  ] as const) {
    const file = 'devices/' + name;
    expect(
      placement.layers.find((layer) => layer.file === file),
      file,
    ).toMatchObject({ x, y });
    expect(dimensions(file), file).toEqual({ width, height });
  }
});

test('city layers and their live variants have matching PNGs', () => {
  for (const file of new Set(placement.layers.map((layer) => layer.file))) {
    const size = dimensions(file);
    const alternate = file
      .replace(/-off$/, '-on')
      .replace('hatch-intact', 'hatch-broken')
      .replace('gate-closed', 'gate-open');
    if (alternate !== file)
      expect(dimensions(alternate), alternate).toEqual(size);
    if (file === 'devices/crew-0') {
      expect(dimensions('devices/crew-1')).toEqual(size);
      expect(dimensions('devices/crew-2')).toEqual(size);
    }
  }
});
