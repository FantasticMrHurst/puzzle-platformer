import type Phaser from 'phaser';
import type { LevelData } from '../levels/LevelSchema';

const assets = import.meta.glob<string>(
  [
    '../assets/tutorial/city/depth/city.png',
    '../assets/tutorial/city/terrain/{bridge,pit-floor,shell-left-wall,shell-right-wall,roof}.png',
    '../assets/tutorial/city/works/workshop.png',
    '../assets/tutorial/city/details/{arch,lamp,chain,light-warm}.png',
    '../assets/tutorial/city/storage/{forge-bench,glass-rack,low-trunk,tall-crate}.png',
  ],
  { eager: true, query: '?url', import: 'default' },
);

const texture = (name: string) => 'tutorial-city-' + name;

export function preloadHubScenery(scene: Phaser.Scene): void {
  for (const [path, url] of Object.entries(assets)) {
    const key = texture(path.slice('../assets/tutorial/city/'.length, -4));
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

export function addHubScenery(scene: Phaser.Scene, level: LevelData): void {
  const { width, height } = level.world;
  scene.add
    .image(0, 0, texture('depth/city'))
    .setOrigin(0)
    .setDisplaySize(width, height)
    .setDepth(-1)
    .setTint(0xa6a3ca, 0xc2b9df, 0x635388, 0x8070a8);
  const prop = (file: string, x: number, floor: number, scale = 1) =>
    scene.add.image(x, floor, texture(file)).setOrigin(0.5, 1).setScale(scale);
  const floorAt = (id: string) =>
    level.staticGeometry.find((piece) => piece.id === id)!.y;
  prop('works/workshop', 247, floorAt('west-shop'), 0.67);
  prop('storage/glass-rack', 1330, floorAt('east-shop'));
  prop('storage/forge-bench', 1470, floorAt('east-shop'));
  prop('storage/tall-crate', 1920, floorAt('east-shop'));
  prop('storage/low-trunk', 1831, floorAt('east-shop'));
  for (const [x, floor] of [
    [192, floorAt('arrival')],
    [1816, floorAt('pilot-ledge')],
    [1836, floorAt('floor')],
  ] as const)
    prop('details/arch', x, floor, 0.98);

  for (const piece of level.staticGeometry) {
    const { id, x, y, width, height } = piece;
    if (id === 'lock') continue;
    const surface =
      id === 'ceiling'
        ? 'roof'
        : id === 'floor'
          ? 'pit-floor'
          : id === 'west'
            ? 'shell-left-wall'
            : id === 'east'
              ? 'shell-right-wall'
              : 'bridge';
    scene.add
      .tileSprite(x, y, width, height, texture('terrain/' + surface))
      .setOrigin(0)
      .setTileScale(1, Math.min(1, height / 32));
    if (piece.surface !== 'platform' || id === 'vault') continue;
    for (const anchor of [x + 16, x + width - 16]) {
      scene.add
        .tileSprite(anchor, 24, 8, y - 24, texture('details/chain'))
        .setOrigin(0.5, 0)
        .setDepth(-0.5);
    }
    prop('details/lamp', x + width - 16, y + height + 40);
    prop('details/light-warm', x + width - 16, y + height + 106).setAlpha(0.65);
  }
}
