import Phaser from 'phaser';
import clips from '../assets/tutorial/workshop/clips.json';
import furnace from '../assets/tutorial/workshop/furnace.png?url';
import tubes from '../assets/tutorial/workshop/tubes.png?url';

import valve from '../assets/tutorial/workshop/valve.png?url';
import fitting from '../assets/tutorial/workshop/fitting.png?url';
import carrier from '../assets/tutorial/workshop/carrier.png?url';

const art = { furnace, tubes, valve, fitting, carrier };
const names = Object.keys(art) as (keyof typeof art)[];
const key = (name: keyof typeof art) => 'tutorial-workshop-' + name;

export function preloadWorkshopAnimation(scene: Phaser.Scene): void {
  for (const name of names) {
    if (scene.textures.exists(key(name))) continue;
    const { width, height } = clips.layout[name];
    scene.load.spritesheet(key(name), art[name], {
      frameWidth: width,
      frameHeight: height,
      endFrame: clips.frameCount - 1,
    });
  }
}

export function addWorkshopAnimation(
  scene: Phaser.Scene,
  x: number,
  y: number,
) {
  const glow = scene.add
    .image(x + 173, y + 223, 'tutorial-city-details/light-warm')
    .setDisplaySize(74, 66)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setAlpha(0.21);
  const parts = names.map((name) => {
    const part = clips.layout[name];
    const sprite = scene.add
      .image(x + part.x, y + part.y, key(name), 0)
      .setOrigin(0);
    sprite.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return sprite;
  });

  let absoluteFrame = 0;
  return (seconds: number): boolean => {
    const next = Math.floor(seconds * clips.framesPerSecond);
    if (next === absoluteFrame) return false;
    // These are the contact poses in the fitting worker's six-second loop.
    const hammerContact = [43, 77].some(
      (contact) =>
        Math.floor((next - contact) / clips.frameCount) >
        Math.floor((absoluteFrame - contact) / clips.frameCount),
    );
    absoluteFrame = next;
    const frame = next % clips.frameCount;
    for (const part of parts) part.setFrame(frame);
    const time = frame / clips.framesPerSecond;
    glow.setAlpha(0.21 + 0.04 * Math.sin(time * Math.PI * 8));
    return hammerContact;
  };
}
