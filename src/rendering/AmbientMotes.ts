import Phaser from 'phaser';

const palettes = {
  forest: ['#ffe989', '#c2ff9a'],
  city: ['#ffba58', '#60fcf7'],
  machinery: ['#83dfff', '#c499ff'],
} as const;

type Environment = keyof typeof palettes;

// The hammer study draws 42 single pixels on a 320 × 180 stage. Use a
// power-of-two tile at the same density so WebGL can repeat it without resampling.
const TILE_SIZE = 512;
const DOT_SIZE = 2;
const count = Math.round((42 * (TILE_SIZE / DOT_SIZE) ** 2) / (320 * 180));

function fraction(seed: number): number {
  const n = Math.sin(seed * 38.44 + 1) * 3371;
  return n - Math.floor(n);
}

export function addAmbientMotes(
  scene: Phaser.Scene,
  environment: Environment,
  bounds: { x: number; y: number; width: number; height: number },
  depth = 0,
): void {
  const key = 'ambient-motes-' + environment;
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, TILE_SIZE, TILE_SIZE);
    if (!texture) throw new Error('Could not create ambient mote tile');
    const context = texture.getContext();
    const coordinate = (seed: number) =>
      Math.floor((fraction(seed) * TILE_SIZE) / DOT_SIZE) * DOT_SIZE;
    for (let i = 0; i < count; i++) {
      context.fillStyle = palettes[environment][i % 3 ? 0 : 1];
      context.fillRect(coordinate(i), coordinate(i + 50), DOT_SIZE, DOT_SIZE);
    }
    texture.refresh();
  }

  const scale = Math.max(
    1,
    Math.round(scene.scale.gameSize.width / (320 * DOT_SIZE)),
  );
  const field = scene.add
    .tileSprite(
      bounds.x,
      bounds.y,
      bounds.width / scale,
      bounds.height / scale,
      key,
    )
    .setOrigin(0)
    .setScale(scale)
    .setDepth(depth);
  // Share one world-space field across cameras. Scene time freezes on pause.
  let elapsed = 0;
  const drift = (_time: number, delta: number) => {
    elapsed += delta;
    field.setTilePosition(
      -DOT_SIZE * Math.floor(elapsed * 0.002),
      DOT_SIZE * Math.floor(elapsed * 0.009),
    );
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, drift);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, drift),
  );
}
