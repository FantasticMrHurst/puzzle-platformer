import Phaser from 'phaser';

const RIDGE_KEY = 'tutorial-forest-ridge';
const SHADE_KEY = 'tutorial-forest-lower-shade';
const RIDGE_WIDTH = 2048;
const RIDGE_HEIGHT = 1024;
const RIDGE_SCALE = 2;
const RIDGE_Y = 500;
const SHADE_TOP_AT_GAP = 1344;
const SHADE_FEATHER_START_X = 1512;
const SHADE_END_X = 1728;
const SHADE_FALLOFF = 88;
const SHADE_RESOLUTION = 4;

export function createTutorialDropCliff(
  scene: Phaser.Scene,
  ledgeRight: number,
  ledgeBottom: number,
  stoneKeys: readonly string[],
): void {
  const key = 'tutorial-drop-cliff';
  const width = 216;
  const height = 1024;
  const overlap = 64;
  if (!scene.textures.exists(key)) {
    const cliff = scene.textures.createCanvas(key, width, height);
    if (cliff === null)
      throw new Error('Tutorial drop cliff texture unavailable');
    const context = cliff.getContext();
    context.imageSmoothingEnabled = false;
    const stone = stoneKeys.map((stoneKey) => {
      const image = scene.textures.get(stoneKey).getSourceImage();
      if (!(image instanceof HTMLImageElement))
        throw new Error('Tutorial stone must be loaded as an image');
      return image;
    });
    const silhouette = [
      [0, 0],
      [width, 0],
      [width, 58],
      [207, 72],
      [207, 102],
      [190, 118],
      [196, 149],
      [182, 174],
      [178, 207],
      [161, 228],
      [167, 270],
      [152, 309],
      [158, 352],
      [146, 440],
      [139, height],
      [76, height],
      [56, 440],
      [43, 300],
      [23, 194],
      [9, 142],
      [0, 105],
    ] as const;
    context.beginPath();
    for (const [x, y] of silhouette) context.lineTo(x, y);
    context.closePath();
    context.clip();
    for (let y = 0; y < height; y += 128) {
      const row = y / 128;
      context.drawImage(stone[row % stone.length]!, 0, y);
      context.drawImage(stone[(row + 2) % stone.length]!, 128, y);
    }
    const depth = context.createLinearGradient(0, 32, 0, 450);
    depth.addColorStop(0, 'rgba(7, 18, 17, 0)');
    depth.addColorStop(0.48, 'rgba(7, 18, 17, 0.26)');
    depth.addColorStop(1, 'rgba(7, 18, 17, 0.86)');
    context.fillStyle = depth;
    context.fillRect(0, 0, width, height);
    const join = context.createLinearGradient(0, 0, 0, overlap - 10);
    join.addColorStop(0, 'rgba(0, 0, 0, 0)');
    join.addColorStop(1, '#000');
    context.globalCompositeOperation = 'destination-in';
    context.fillStyle = join;
    context.fillRect(0, 0, width, height);
    cliff.refresh();
    cliff.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  scene.add.image(ledgeRight - width, ledgeBottom - overlap, key).setOrigin(0);
}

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
      [1280, 47, 252, 82],
      [1618, 42, 274, 88],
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
      [350, 82],
      [490, 94],
      [615, 120],
      [790, 107],
      [945, 101],
      [1104, 118],
      [1260, 96],
      [1320, 76],
      [1400, 63],
      [1450, 79],
      [1500, 95],
      [1650, 83],
      [1720, 65],
      [1790, 79],
      [1880, 102],
      [1980, 115],
      [RIDGE_WIDTH, 108],
    ] as const;
    const earth = context.createLinearGradient(0, 60, 0, 490);
    earth.addColorStop(0, 'rgba(71, 110, 88, 0.35)');
    earth.addColorStop(0.16, '#416755');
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
      Math.ceil(SHADE_END_X / SHADE_RESOLUTION),
      Math.ceil((roomHeight - SHADE_TOP_AT_GAP) / SHADE_RESOLUTION),
    );
    if (shade === null)
      throw new Error('Tutorial lower shade texture unavailable');
    const context = shade.getContext();
    for (let column = 0; column < shade.width; column += 1) {
      const worldX = column * SHADE_RESOLUTION;
      // Feather the shadow into the cliff and end it at the first ravine.
      const edge = Phaser.Math.Clamp(
        (worldX - SHADE_FEATHER_START_X) /
          (SHADE_END_X - SHADE_FEATHER_START_X),
        0,
        1,
      );
      const feather = Phaser.Math.Easing.Sine.InOut(edge);
      const top = (feather * 400) / SHADE_RESOLUTION;
      context.globalAlpha = 1 - feather;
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
    .image(0, SHADE_TOP_AT_GAP, SHADE_KEY)
    .setOrigin(0)
    .setDisplaySize(SHADE_END_X, roomHeight - SHADE_TOP_AT_GAP)
    .setDepth(0.1);
  return [ridge, shade];
}
