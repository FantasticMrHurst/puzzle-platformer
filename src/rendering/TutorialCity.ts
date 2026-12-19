import Phaser from 'phaser';
import { Room02Audio } from '../audio/Room02Audio';
import placement from '../assets/tutorial/city/placement.json';
import { addBasementStorage } from './BasementStorage';
import { addAmbientMotes } from './AmbientMotes';
import {
  addWorkshopAnimation,
  preloadWorkshopAnimation,
} from './WorkshopAnimation';
import { TUTORIAL_ROOM_HEIGHT, TUTORIAL_ROOMS } from '../levels/tutorialLab';

const room = TUTORIAL_ROOMS[1];
const urls = import.meta.glob<string>('../assets/tutorial/city/*/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});
const key = (file: string): string => 'tutorial-city-' + file;

interface CityState {
  broken: boolean;
  pressed: boolean;
  open: boolean;
  weight: Phaser.GameObjects.Rectangle;
}

export class TutorialCity {
  private readonly parallax: Phaser.GameObjects.Image[] = [];
  private readonly animate: ((d: number) => void)[] = [];
  private readonly sync: ((state: CityState) => void)[] = [];
  private seconds = 0;
  private updateWorkshop?: ReturnType<typeof addWorkshopAnimation>;

  public static preload(scene: Phaser.Scene): void {
    preloadWorkshopAnimation(scene);
    Room02Audio.preload(scene);
    for (const [path, url] of Object.entries(urls)) {
      const texture = key(path.slice('../assets/tutorial/city/'.length, -4));
      if (!scene.textures.exists(texture)) scene.load.image(texture, url);
    }
  }

  public constructor(scene: Phaser.Scene) {
    for (const {
      file,
      x,
      y,
      scroll,
      opacity,
      clipHeight,
      motion,
      control,
    } of placement.layers) {
      // The shared three-lamp fitting replaces the original two diamond overlays.
      if (control === 'crew') continue;
      // Draw in front of the distant city and behind the workshop and solids.
      if (file === 'works/animated-workshop') {
        addAmbientMotes(scene, 'city', {
          x: room.x,
          y: 0,
          width: room.width,
          height: TUTORIAL_ROOM_HEIGHT,
        });
      }
      const [sx = 1, sy = 1] = scroll ?? [];
      const image = scene.add
        .image(room.x * sx + x, y, key(file))
        .setOrigin(0)
        .setScrollFactor(sx, sy)
        .setAlpha(opacity ?? 1);
      if (file === 'depth/waterfall-village') {
        // Match the approved view at 1× and cover the full horizontal pan.
        image.setDisplaySize(1880, 1058).setTint(0xc5acd9);
      } else {
        image.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
      if (scroll) this.parallax.push(image.setVisible(false));
      else if (clipHeight || x + image.width > room.width) {
        image.setCrop(
          0,
          0,
          Math.min(image.width, room.width - x),
          clipHeight ?? image.height,
        );
      }
      if (file === 'works/animated-workshop')
        this.updateWorkshop = addWorkshopAnimation(scene, image.x, image.y);
      if (motion === 'turn') {
        image
          .setOrigin(0.5)
          .setPosition(image.x + image.width / 2, y + image.height / 2);
        this.animate.push((d) => image.setRotation(d / 28));
      } else if (motion === 'car') {
        this.animate.push((d) => image.setY(y + d));
      } else if (motion === 'line' && clipHeight !== undefined) {
        this.animate.push((d) =>
          image.setCrop(0, 0, image.width, clipHeight + d),
        );
      }

      if (!control) continue;
      const swap = (next: string): void => {
        if (image.texture.key !== next) {
          image.setTexture(next);
          image.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
        }
      };
      const off = key(file);
      const on = key(file.replace(/-off$/, '-on'));
      this.sync.push((state) => {
        switch (control) {
          case 'hatch':
            swap(state.broken ? key('devices/hatch-broken') : off);
            break;
          case 'gate':
            swap(state.open ? key('devices/gate-open') : off);
            break;
          case 'plate':
            swap(state.pressed ? on : off);
            break;
          case 'weight':
            image.setPosition(
              Math.round(state.weight.x) - image.width / 2,
              Math.round(state.weight.y) - image.height / 2,
            );
            break;
          case 'lit':
            image.setVisible(state.pressed);
            break;
        }
      });
    }
    addBasementStorage(scene, room.x);
  }

  // Only the single-camera room pans need a crop. During co-op Phaser applies
  // each camera's scroll independently and TutorialView covers the outer edges.
  public clipBackdrop(scrollX: number): void {
    const u = scrollX - room.x;
    for (const image of this.parallax) {
      // Phaser crops in source pixels, before the backdrop is scaled.
      const offset = u * (1 - image.scrollFactorX);
      const left = Math.max(0, Math.round(-offset / image.scaleX));
      const right = Math.min(
        image.width,
        Math.round((room.width - offset) / image.scaleX),
      );
      image.setVisible(right > left);
      if (right > left) image.setCrop(left, 0, right - left, image.height);
    }
  }

  public update(deltaMs: number, state: CityState): boolean {
    this.seconds += deltaMs / 1000;
    const hammerContact = this.updateWorkshop?.(this.seconds) ?? false;
    const d = Math.round(166 - 212 * Math.cos(this.seconds / 2.35));
    for (const move of this.animate) move(d);
    for (const apply of this.sync) apply(state);
    return hammerContact;
  }
}
