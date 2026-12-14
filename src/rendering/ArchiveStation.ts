import atlas from '../assets/tutorial/archive/ember.json';
import type Phaser from 'phaser';
import type { Position } from './interpolatePosition';
import type { StaticGeometryData } from '../levels/LevelSchema';

const assets = import.meta.glob<string>('../assets/tutorial/archive/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

const sheets: Record<string, [number, number]> = {
  'archive-wood': [256, 224],
  'archive-ceramic': [256, 224],
  'archive-burst': [192, 256],
  'archive-gate': [50, 96],
};

const skins: Record<string, string> = {
  'shaft-west': 'west',
  'shaft-east': 'east',
  'tutorial-03-west-wall-upper': 'west-edge',
  'tutorial-03-pulley-support': 'mount',
  'blast-door-header': 'header',
  'main-deck': 'foundation',
  'end-wall': 'end-edge',
  'secret-alcove-back': 'cover',
  'secret-alcove-base': 'floor-strip',
  'power-chamber-floor': 'floor-strip',
  'exit-deck': 'floor-strip',
};

export function preloadArchive(scene: Phaser.Scene): void {
  for (const [path, url] of Object.entries(assets)) {
    const key = 'archive-' + path.split('/').pop()!.slice(0, -4);
    if (scene.textures.exists(key)) continue;

    const size = sheets[key];
    if (size)
      scene.load.spritesheet(key, url, {
        frameWidth: size[0],
        frameHeight: size[1],
      });
    else if (key === 'archive-ember') scene.load.atlas(key, url, atlas);
    else scene.load.image(key, url);
  }
}

export function addArchive(scene: Phaser.Scene, { x, y }: Position): void {
  const place = (name: string, left: number, bottom: number) =>
    scene.add.image(x + left, y + bottom, 'archive-' + name).setOrigin(0, 1);
  scene.add.rectangle(x, y - 480, 3660, 1680, 0x090812).setOrigin(0);
  place('train-library', 1650, 980).setScale(2010 / 1672);
  place('workshop', 2490, 980);
  place('hall', 0, 690);
  place('bracket', 1510, 280);
  place('wheel', 1500, 296).setDepth(3.6);
  place('recess', 1600, 600);
}

export function addArchiveSurface(
  scene: Phaser.Scene,
  g: StaticGeometryData,
): boolean {
  const skin = skins[g.id];
  if (!skin) return false;
  const key = 'archive-' + skin;
  const { width, height } = scene.textures.getFrame(key);
  scene.add.rectangle(g.x, g.y, g.width, g.height, 0x171322).setOrigin(0);
  for (let dx = 0; dx < g.width; dx += width) {
    for (let dy = 0; dy < g.height; dy += height) {
      if (skin === 'floor-strip' && dy > 0) break;
      scene.add
        .image(g.x + dx, g.y + dy, key)
        .setOrigin(0)
        .setCrop(
          0,
          0,
          Math.min(width, g.width - dx),
          Math.min(height, g.height - dy),
        );
    }
  }
  return true;
}

export const SOCKET_SPACING = 100;

export function addPowerStation(
  scene: Phaser.Scene,
  { x, y }: Position,
): { feed: Position; light: Phaser.GameObjects.Arc } {
  // Keep D's sign and bank on a shared centerline, with a recessed feed on the right.
  const feed = { x: x + 211, y: y - 25 };
  const wall = scene.add.graphics().setDepth(2);
  wall
    .fillStyle(0x181320)
    .fillRoundedRect(x - 175, y - 157, 419, 194, 15)
    .fillStyle(0x77616c)
    .fillRoundedRect(x - 172, y - 154, 413, 191, 13)
    .fillStyle(0xaf9290)
    .fillRoundedRect(x - 169, y - 151, 407, 188, 11)
    .lineStyle(2, 0x584755)
    .lineBetween(x + 173, y - 149, x + 173, y + 37)
    .lineBetween(x - 168, y - 40, x + 173, y - 40);
  scene.add
    .image(x, y - 97, 'archive-clue')
    .setScale(1.45)
    .setDepth(3);
  scene.add.image(x, y, 'archive-socket-bank').setDepth(3);
  scene.add.image(feed.x, feed.y, 'archive-wall-feed').setDepth(3);
  // An inset round face covers each elliptical opening on the supplied plate.
  const rims = scene.add.graphics().setDepth(3);
  for (const [index, color] of [0xeb4040, 0x58db52, 0xb865eb].entries()) {
    const cx = x + (index - 1) * SOCKET_SPACING;
    rims
      .fillStyle(0x624651)
      .fillCircle(cx, y, 38)
      .fillStyle(0xefccbc)
      .fillCircle(cx, y - 1, 36)
      .fillStyle(0x140e1e)
      .fillCircle(cx, y, 32)
      .lineStyle(3, color)
      .strokeCircle(cx, y, 29)
      .fillStyle(0x352639)
      .fillCircle(cx, y + 2, 24)
      .lineStyle(1, 0x987889)
      .strokeCircle(cx, y + 2, 24);
    for (const [dx, dy] of [
      [-11, -4],
      [11, -4],
      [0, 11],
    ] as const) {
      rims
        .fillStyle(0x916f80)
        .fillCircle(cx + dx, y + dy + 1, 5)
        .fillStyle(0x090610)
        .fillCircle(cx + dx, y + dy, 5);
    }
  }
  const light = scene.add
    .circle(x, y, 29)
    .setStrokeStyle(5, 0x85ff91)
    .setDepth(3)
    .setVisible(false);
  return { feed, light };
}
