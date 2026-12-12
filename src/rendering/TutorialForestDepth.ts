import Phaser from 'phaser';

const RIDGE_KEY = 'tutorial-forest-ridge';
const SHADE_KEY = 'tutorial-forest-lower-shade';
const RIDGE_WIDTH = 2048;
const RIDGE_HEIGHT = 1024;
const RIDGE_SCALE = 2;
const RIDGE_Y = 500;
const SHADE_TOP_AT_GAP = 1344;
const SHADE_TOP_AT_EXIT = 780;
const SHADE_RISE_START_X = 2480;
const SHADE_RISE_END_X = 3376;
const SHADE_FALLOFF = 88;
const SHADE_RESOLUTION = 4;

export function createTutorialForestDepth(
  scene: Phaser.Scene,
  foliageKey: string,
  forestKey: string,
  roomWidth: number,
  roomHeight: number,
  scrollX: number,
  scrollY: number,
): [Phaser.GameObjects.TileSprite, Phaser.GameObjects.Image] {
  if (!scene.textures.exists(RIDGE_KEY)) {
    const ridge = scene.textures.createCanvas(
      RIDGE_KEY,
      RIDGE_WIDTH / RIDGE_SCALE,
      RIDGE_HEIGHT / RIDGE_SCALE,
    );
    if (ridge === null)
      throw new Error('Tutorial forest ridge texture unavailable');
    const context = ridge.getContext();
    const foliage = scene.textures.get(foliageKey).getSourceImage();
    const forest = scene.textures.get(forestKey).getSourceImage();
    if (
      !(foliage instanceof HTMLImageElement) ||
      !(forest instanceof HTMLImageElement)
    ) {
      throw new Error('Tutorial forest textures must be loaded as images');
    }
    context.imageSmoothingEnabled = false;
    context.scale(1 / RIDGE_SCALE, 1 / RIDGE_SCALE);

    // Wrap the first and last clusters so the ridge repeats with the forest.
    const clusters = [
      [-120, 28, 462, 140],
      [170, 37, 414, 124],
      [455, 23, 476, 145],
      [775, 35, 395, 126],
      [1048, 28, 451, 140],
      [1340, 16, 475, 146],
      [1640, 33, 443, 130],
    ] as const;
    for (const offset of [-RIDGE_WIDTH, 0, RIDGE_WIDTH]) {
      for (const [x, y, width, height] of clusters) {
        context.drawImage(foliage, x + offset, y, width, height);
      }
    }
    context.globalCompositeOperation = 'source-atop';
    context.fillStyle = 'rgba(27, 62, 54, 0.52)';
    context.fillRect(0, 0, RIDGE_WIDTH, RIDGE_HEIGHT);
    const mist = context.createLinearGradient(0, 95, 0, 163);
    mist.addColorStop(0, 'rgba(0, 0, 0, 1)');
    mist.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.globalCompositeOperation = 'destination-in';
    context.fillStyle = mist;
    context.fillRect(0, 0, RIDGE_WIDTH, RIDGE_HEIGHT);

    // Run the hillside behind the brush and beyond the lowest camera view.
    const hillside = [
      [0, 108],
      [104, 98],
      [224, 114],
      [350, 93],
      [490, 102],
      [615, 120],
      [790, 107],
      [945, 101],
      [1104, 118],
      [1260, 100],
      [1400, 81],
      [1500, 95],
      [1650, 94],
      [1750, 117],
      [1880, 102],
      [1980, 115],
      [RIDGE_WIDTH, 108],
    ] as const;
    const earth = context.createLinearGradient(0, 80, 0, 490);
    earth.addColorStop(0, '#476e58');
    earth.addColorStop(0.45, '#365c53');
    earth.addColorStop(1, '#203b38');
    context.globalCompositeOperation = 'destination-over';
    context.fillStyle = earth;
    context.beginPath();
    for (const [x, y] of hillside) context.lineTo(x, y);
    context.lineTo(RIDGE_WIDTH, RIDGE_HEIGHT);
    context.lineTo(0, RIDGE_HEIGHT);
    context.closePath();
    context.save();
    context.clip();
    context.globalAlpha = 0.23;
    context.drawImage(
      forest,
      0,
      250,
      forest.width,
      forest.height - 250,
      0,
      76,
      RIDGE_WIDTH,
      RIDGE_HEIGHT - 76,
    );
    context.restore();
    context.fill();
    // Keep the bottom edge transparent for texture sampling at the upper edge.
    context.clearRect(0, RIDGE_HEIGHT - 4, RIDGE_WIDTH, 4);
    ridge.refresh();
  }

  if (!scene.textures.exists(SHADE_KEY)) {
    const shade = scene.textures.createCanvas(
      SHADE_KEY,
      Math.ceil(roomWidth / SHADE_RESOLUTION),
      Math.ceil((roomHeight - SHADE_TOP_AT_EXIT) / SHADE_RESOLUTION),
    );
    if (shade === null)
      throw new Error('Tutorial lower shade texture unavailable');
    const context = shade.getContext();
    // Follow the rising route so shadow appears below the final jumps too.
    for (let column = 0; column < shade.width; column += 1) {
      const worldX = column * SHADE_RESOLUTION;
      const progress = Phaser.Math.Clamp(
        (worldX - SHADE_RISE_START_X) / (SHADE_RISE_END_X - SHADE_RISE_START_X),
        0,
        1,
      );
      const rise = (1 - Math.cos(progress * Math.PI)) / 2;
      const worldY = Phaser.Math.Linear(
        SHADE_TOP_AT_GAP,
        SHADE_TOP_AT_EXIT,
        rise,
      );
      const top = (worldY - SHADE_TOP_AT_EXIT) / SHADE_RESOLUTION;
      const gradient = context.createLinearGradient(
        0,
        top,
        0,
        top + SHADE_FALLOFF / SHADE_RESOLUTION,
      );
      gradient.addColorStop(0, 'rgba(7, 21, 23, 0)');
      gradient.addColorStop(0.55, 'rgba(7, 21, 23, 0.78)');
      gradient.addColorStop(1, '#040608');
      context.fillStyle = gradient;
      context.fillRect(column, 0, 1, shade.height);
    }
    shade.refresh();
  }

  const ridge = scene.add
    .tileSprite(
      0,
      RIDGE_Y,
      scene.scale.width + Math.ceil(roomWidth * scrollX),
      RIDGE_HEIGHT,
      RIDGE_KEY,
    )
    .setOrigin(0)
    .setScrollFactor(scrollX, scrollY)
    .setTileScale(RIDGE_SCALE)
    .setDepth(-0.9);
  const shade = scene.add
    .image(0, SHADE_TOP_AT_EXIT, SHADE_KEY)
    .setOrigin(0)
    .setDisplaySize(roomWidth, roomHeight - SHADE_TOP_AT_EXIT)
    .setDepth(0.1);
  return [ridge, shade];
}
