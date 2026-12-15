import { archiveDeckBands } from '../levels/archiveDeckEdge';
import { CREW_ABILITIES_LAYOUT } from '../levels/crewAbilitiesLab';
import { addVaultView, DISTANT_SCROLL } from './StationDepth';
import { preloadCavern } from './UpperCavern';
import atlas from '../assets/tutorial/archive/ember.json';
import type Phaser from 'phaser';
import type { Position } from './interpolatePosition';
import type { StaticGeometryData } from '../levels/LevelSchema';

const assets = import.meta.glob<string>(
  [
    '../assets/tutorial/archive/*.png',
    '!../assets/tutorial/archive/{hall,train-library,foundation,cover,wall,floor-strip,workshop,truss,west,east,end-edge}.png',
  ],
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
);

const sheets: Record<string, [number, number]> = {
  'archive-wood': [256, 224],
  'archive-ceramic': [256, 224],
  'archive-burst': [192, 256],
  'archive-gate': [50, 96],
};

const skins: Record<string, string> = {
  'tutorial-03-west-wall-upper': 'west-edge',
  'tutorial-03-pulley-support': 'mount',
  'blast-door-header': 'header',
};

export function preloadArchive(scene: Phaser.Scene): void {
  preloadCavern(scene);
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

// Native C.3 pixel rectangles. Only static art is sampled from the concept.
// The deck breaks at the secret room so its face can move with the wall state.
const details = {
  west: [46, 290, 131, 184],
  vine: [0, 290, 46, 184],
  end: [1743, 325, 15, 136],
  east: [322, 276, 133, 196],
  deckVine: [0, 474, 46, 96],
  deckLeaves: [46, 474, 82, 96],
  deck: [128, 474, 916, 96],
  overhang: [1044, 475, 365, 95],
  engine: [0, 570, 898, 107],
  secret: [898, 570, 146, 107],
  floorLeft: [0, 678, 1044, 46],
  floorRight: [1044, 678, 1128, 46],
  gallery: [1336, 252, 831, 12],
} as const;

const surfaces: Record<string, keyof typeof details> = {
  'end-wall': 'end',
  'shaft-east': 'east',
  'secret-alcove-back': 'engine',
  'secret-alcove-base': 'floorLeft',
  'power-chamber-floor': 'floorRight',
  'exit-deck': 'gallery',
};

function addClockVault(
  scene: Phaser.Scene,
  x: number,
  top: number,
  scale: number,
): void {
  const key = 'archive-vault-with-smaller-clock';
  if (!scene.textures.exists(key)) {
    const vault = scene.textures.createCanvas(key, 944, 268)!;
    const source = scene.textures
      .get('archive-c3-hall')
      .getSourceImage() as HTMLImageElement;
    const context = vault.context;
    context.drawImage(source, 0, 0, 944, 268, 0, 0, 944, 268);
    // Resample the clock around its lower chain link. The bands beside
    // the face taper the adjustment into the original arch and glass.
    const patch = document.createElement('canvas');
    patch.width = 944;
    patch.height = 268;
    const patchContext = patch.getContext('2d')!;
    const anchorY = 141;
    const clockScale = 0.86;
    const clockBottom = 262;
    const reducedBottom = anchorY + (clockBottom - anchorY) * clockScale;
    for (let y = anchorY; y < 268; y += 1) {
      const sourceY =
        y <= reducedBottom
          ? anchorY + (y - anchorY) / clockScale
          : clockBottom +
            ((y - reducedBottom) * (268 - clockBottom)) / (268 - reducedBottom);
      const inset =
        8 * Math.min(1, (y - anchorY) / 16, (268 - y) / (268 - reducedBottom));
      for (const [left, right, outLeft, outRight] of [
        [106, 142, 106, 142 + inset],
        [142, 253, 142 + inset, 253 - inset],
        [253, 305, 253 - inset, 305],
      ] as const) {
        patchContext.drawImage(
          source,
          left,
          sourceY,
          right - left,
          1,
          outLeft,
          y,
          outRight - outLeft,
          1,
        );
      }
    }
    const blend = patchContext.createLinearGradient(106, 0, 305, 0);
    blend.addColorStop(0, 'transparent');
    blend.addColorStop(0.19, 'black');
    blend.addColorStop(0.74, 'black');
    blend.addColorStop(1, 'transparent');
    patchContext.globalCompositeOperation = 'destination-in';
    patchContext.fillStyle = blend;
    patchContext.fillRect(0, 0, patch.width, patch.height);
    context.drawImage(patch, 0, 0);
    vault.refresh();
  }
  scene.add.image(x, top, key).setOrigin(0).setScale(scale).setTint(0xb4b4cd);
}

export function addArchive(scene: Phaser.Scene, { x, y }: Position): void {
  const place = (name: string, left: number, bottom: number) =>
    scene.add.image(x + left, y + bottom, 'archive-' + name).setOrigin(0, 1);
  scene.add.rectangle(x - 640, y - 153, 4300, 1353, 0x090812).setOrigin(0);
  const rock = scene.textures.get('tutorial-city-depth/west');
  if (!rock.has('station-edge')) rock.add('station-edge', 0, 0, 0, 896, 280);
  const hall = scene.textures.get('archive-c3-hall');
  // Register the arch pier to the gate jamb, and the train to the gallery.
  const scale = 1625 / 955;
  const top = y - 153;
  const panel = (name: string, u: number, v: number, w: number, h: number) => {
    if (!hall.has(name)) hall.add(name, 0, u, v, w, h);
    return scene.add
      .image(x + u * scale, top + v * scale, hall, name)
      .setOrigin(0)
      .setScale(scale)
      .setTint(0xb4b4cd);
  };
  // Overscan runs behind the fixed jambs.
  panel('flooded', 108, 267, 828, 282)
    .setX(x * DISTANT_SCROLL + 30)
    .setDisplaySize(1640, 476)
    .setScrollFactor(DISTANT_SCROLL, 1)
    .setTint(0x889db0);
  addClockVault(scene, x, top, scale);
  addVaultView(scene, x, top, scale);
  panel('shadow', 120, 267, 820, 53).setAlpha(1, 1, 0, 0);
  // Fit the last bend of the vine between the arch and the pillar cap.
  panel('vine-crown', 0, 155, 119, 135).setDisplaySize(
    119 * scale,
    418 - 155 * scale,
  );
  const stationScaleX = (3660 - 940 * scale) / 1232;
  const stationScaleY = (980 + 153) / 678;
  // Stop the train bay past the nose. The glazed reading room recedes as
  // one piece, with a masonry plinth below it and an iron pier at the joint.
  const wing = 1728;
  const width = 2172 - wing;
  const roomScale = 0.82;
  const joint = x + 3660 - width * stationScaleX;
  const pierWidth = width * (1 - roomScale) * stationScaleX;
  panel('station', 940, 0, wing - 940, 724).setScale(
    stationScaleX,
    stationScaleY,
  );
  // Keep the sill at its original height so the chair remains in view
  // from the sockets. Close the space above with a riveted lintel.
  const ceiling = top + 540 * stationScaleY * (1 - roomScale);
  panel('archive-plinth', wing, 540, width, 184)
    .setPosition(joint, top + 540 * stationScaleY - 1)
    .setDisplaySize(width * stationScaleX, 184 * stationScaleY + 1);
  panel('archive-header', 1000, 70, 444, 73)
    .setPosition(joint, top)
    .setDisplaySize(width * stationScaleX, ceiling - top + 1);
  panel('reading-room', wing, 0, width, 540)
    .setPosition(joint + pierWidth, ceiling)
    .setScale(stationScaleX * roomScale, stationScaleY * roomScale);
  panel('archive-jamb', 1642, 3, 80, 242)
    .setPosition(joint, ceiling)
    .setDisplaySize(pierWidth + 1, top + 540 * stationScaleY - ceiling)
    .setTint(0x646575);
  panel('archive-pier', 942, 0, 27, 724)
    .setPosition(joint - 1, top)
    .setScale(stationScaleX, stationScaleY)
    .setTint(0x687588);
  // Riveted shoes seat the header and the foot of the glazing on the pier.
  const joints = scene.add.graphics();
  for (const [v, length] of [
    [ceiling - 26, 78],
    [top + 530 * stationScaleY, pierWidth + 35],
  ] as const) {
    joints
      .fillStyle(0x13121c)
      .fillRect(joint - 2, v - 12, length + 4, 24)
      .fillStyle(0x896345)
      .fillRect(joint, v - 10, length, 20)
      .fillStyle(0x353341)
      .fillRect(joint, v - 8, length, 16);
    for (const dx of [8, 35, length - 9])
      joints.fillStyle(0xbb915f).fillCircle(joint + dx, v, 3);
  }
  const shade = 0x090812;
  scene.add
    .graphics()
    .fillGradientStyle(shade, shade, shade, shade, 1, 1, 0, 0)
    .fillRect(x, top, 3660, 95);
  // The landing camera sees past the left collision boundary.
  scene.add
    .image(x - 420, y + 1080, rock, 'station-edge')
    .setOrigin(0)
    .setAngle(-90)
    .setDisplaySize(1233, 420)
    .setFlipY(true)
    .setTint(0xb9adce);
  scene.add
    .graphics()
    .fillGradientStyle(shade, shade, shade, shade, 1, 1, 0, 0)
    .fillRect(x - 420, y - 153, 420, 95);
  const art = scene.textures.get('archive-c3-details');
  for (const [name, [sx, sy, w, h]] of Object.entries(details)) {
    if (!art.has(name)) art.add(name, 0, sx, sy, w, h);
  }
  // Cantilever bolted into the gate post with a diagonal knee brace.
  const steel = scene.add.graphics();
  for (const [width, color] of [
    [18, 0x110f1a],
    [13, 0x9d7244],
    [9, 0x453546],
  ] as const) {
    steel
      .lineStyle(width, color)
      .lineBetween(x + 1548, y + 248, x + 1612, y + 248)
      .lineBetween(x + 1548, y + 251, x + 1609, y + 311);
  }
  for (const [u, v] of [
    [1550, 248],
    [1588, 248],
    [1596, 298],
  ] as const)
    steel.fillStyle(0xf5c478).fillCircle(x + u, y + v, 3);
  // Face plates wrap the post over the front of its cladding.
  const plates = scene.add.graphics().setDepth(0.5);
  for (const v of [248, 309]) {
    plates
      .fillStyle(0x211624)
      .fillRect(x + 1594, y + v - 11, 57, 22)
      .fillStyle(0xae804c)
      .fillRect(x + 1596, y + v - 9, 53, 18)
      .fillStyle(0x523b39)
      .fillRect(x + 1596, y + v - 6, 53, 12);
    for (const u of [1603, 1622, 1642])
      plates.fillStyle(0xffdb8b).fillCircle(x + u, y + v, 3);
  }
  // The wheel hangs from a fork on the underside of the bearing plate.
  steel
    .fillStyle(0x251925)
    .fillRect(x + 1505, y + 254, 22, 27)
    .fillStyle(0xc69254)
    .fillRect(x + 1508, y + 255, 16, 24);
  place('bracket', 1510, 280);
  place('wheel', 1500, 296).setDepth(3.6);
  place('recess', 1600, 600);
}

export function addArchiveSurface(
  scene: Phaser.Scene,
  g: StaticGeometryData,
): boolean {
  const face = (name: keyof typeof details, left: number, width: number) =>
    scene.add
      .image(g.x + left, g.y, 'archive-c3-details', name)
      .setOrigin(0)
      .setDisplaySize(width, g.height);
  // Keep the vine at the vault's width across the shaft and deck, even
  // when the tutorial changes the width of the landing pillar.
  const vineWidth = 78;
  if (g.id === 'shaft-west') {
    face('vine', 0, vineWidth);
    face('west', vineWidth, g.width - vineWidth);
    return true;
  }
  if (g.id === 'main-deck') {
    const edge = CREW_ABILITIES_LAYOUT.secretAlcove.room;
    const split = edge.x + edge.width;
    face('deckVine', 0, vineWidth);
    face('deckLeaves', vineWidth, 82);
    face('deck', vineWidth + 82, split - vineWidth - 82);
    const end = face('overhang', split, g.width - split);
    const bevel = scene.make.graphics({}, false).fillStyle(0xffffff);
    scene.events.once('shutdown', () => bevel.destroy());
    const bands = archiveDeckBands(g);
    for (const { x, y, width, height } of bands) {
      bevel.fillRect(x + split, y, width - split, height);
    }
    const mask = bevel.createGeometryMask();
    end.setMask(mask);

    // Wrap the cap around the three exposed courses and back into the beam.
    const cap = scene.add.graphics().setMask(mask);
    const trim: Position[] = [];
    const inset = 6;
    for (const { x, y, width, height } of bands.slice(0, -1)) {
      const right = x + width - inset;
      trim.push(
        { x: right, y: Math.max(g.y + 8, y - inset) },
        { x: right, y: y + height - inset },
      );
    }
    const foot = trim[trim.length - 1]!;
    const beamJoint = { x: bands[3]!.x + bands[3]!.width - 18, y: foot.y };
    trim.push(beamJoint);
    cap.lineStyle(11, 0x302631).strokePoints(trim);
    cap.lineStyle(3, 0x957051).strokePoints(trim);
    cap
      .fillStyle(0x302631)
      .fillRect(beamJoint.x - 9, beamJoint.y - 7, 18, 14)
      .fillStyle(0xc9a174)
      .fillCircle(beamJoint.x - 4, beamJoint.y, 2)
      .fillCircle(beamJoint.x + 4, beamJoint.y, 2);
    return true;
  }
  if (g.id === 'exit-deck') {
    // A low rear guard rail leaves the live lift and exit clear.
    const rail = scene.add.graphics();
    const right = g.x + g.width - 24;
    for (const height of [23, 46]) {
      rail.fillStyle(0x251e20).fillRect(g.x, g.y - height, right - g.x, 6);
      rail.fillStyle(0xb99462).fillRect(g.x, g.y - height, right - g.x, 2);
    }
    for (let i = 0; i <= 14; i++) {
      const post = Math.round(g.x + (i * (right - g.x)) / 14);
      rail.fillStyle(0x453536).fillRect(post, g.y - 47, 6, 47);
      rail
        .fillStyle(0xc29c6f)
        .fillRect(post, g.y - 47, 2, 47)
        .fillRect(post - 2, g.y - 49, 10, 3);
    }
  }
  const frame = surfaces[g.id];
  if (frame) {
    const surface = face(frame, 0, g.width);
    if (g.id === 'exit-deck') {
      const left = scene.make.graphics({}, false);
      scene.events.once('shutdown', () => left.destroy());
      left.fillPoints(
        [
          { x: g.x, y: g.y },
          { x: g.x + g.width, y: g.y },
          { x: g.x + g.width, y: g.y + g.height },
          { x: g.x + 25, y: g.y + g.height },
          { x: g.x, y: g.y + 14 },
        ],
        true,
      );
      surface.setMask(left.createGeometryMask());
    }
    return true;
  }
  const skin = skins[g.id];
  if (!skin) return false;
  const key = 'archive-' + skin;
  const { width, height } = scene.textures.getFrame(key);
  scene.add.rectangle(g.x, g.y, g.width, g.height, 0x171322).setOrigin(0);
  for (let dx = 0; dx < g.width; dx += width) {
    for (let dy = 0; dy < g.height; dy += height) {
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
    .fillStyle(0xb9a285)
    .fillRoundedRect(x - 172, y - 154, 413, 191, 13)
    .fillStyle(0x796960)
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
      .fillCircle(cx, y + 1, 25)
      .lineStyle(1, 0x987889)
      .strokeCircle(cx, y + 1, 25);
    for (const [dx, dy] of [
      [-11, -6],
      [11, -6],
      [0, 10],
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
