import Phaser from 'phaser';
import {
  TUTORIAL_ROOM_02_PIT_FLOOR_Y,
  TUTORIAL_ROOM_02_STORAGE_CRATES,
} from '../levels/tutorialRoom02';

const floor = TUTORIAL_ROOM_02_PIT_FLOOR_Y;

export function addBasementStorage(scene: Phaser.Scene, roomX: number): void {
  const shadows = scene.add.graphics().setDepth(0.8);
  const place = (
    file: string,
    x: number,
    bottom: number,
    width: number,
    depth: number,
    opacity: number,
    height?: number,
  ) => {
    const image = scene.add
      .image(roomX + x, bottom, 'tutorial-city-' + file)
      .setOrigin(0, 1)
      .setDepth(depth)
      .setAlpha(opacity);
    image.setDisplaySize(
      width,
      height ?? Math.round((width * image.height) / image.width),
    );
    image.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return image;
  };
  const prop = (name: string, x: number, width: number) => {
    shadows
      .fillStyle(0x090914, 0.52)
      .fillEllipse(roomX + x + width / 2, floor - 1, width + 5, 7);
    place(name, x, floor, width, 0.9, 0.79);
  };

  // The forge bench and bottle station leave clear space around the plate
  // and bookcase steps.
  prop('storage/forge-bench', 1856, 167);
  prop('storage/rolled-apron', 1822, 48);
  prop('works/pulley', 2012, 32);
  prop('storage/glass-rack', 3224, 113);
  prop('storage/vial-tray', 3313, 55);

  for (const [
    index,
    { x, y, width, height },
  ] of TUTORIAL_ROOM_02_STORAGE_CRATES.entries()) {
    // The lid and side silhouettes match the collision rectangle.
    place(
      index === 0 ? 'storage/low-trunk' : 'storage/tall-crate',
      x,
      y + height,
      width,
      2,
      1,
      height,
    );
  }
}
