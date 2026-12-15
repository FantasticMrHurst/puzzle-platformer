import type Phaser from 'phaser';
import { TUTORIAL_ROOMS } from '../levels/tutorialLab';
import { TUTORIAL_ROOM_021_TERRAIN } from '../levels/tutorialRoom021';

const assets = import.meta.glob<string>(
  [
    '../assets/tutorial/city/depth/{west,city,columns}.png',
    '../assets/tutorial/city/works/{freight,wheel}.png',
    '../assets/tutorial/city/details/{arch,lamp,light-warm,light-cool}.png',
    '../assets/tutorial/city/terrain/{post-door-platforming-deck,bridge,exit-platform,shell-left-wall,shell-right-wall}.png',
  ],
  { eager: true, query: '?url', import: 'default' },
);
const key = (name: string) => 'tutorial-city-' + name;

export function preloadCavern(scene: Phaser.Scene): void {
  for (const [path, url] of Object.entries(assets)) {
    const name = key(path.slice('../assets/tutorial/city/'.length, -4));
    if (!scene.textures.exists(name)) scene.load.image(name, url);
  }
}

export function addUpperCavern(scene: Phaser.Scene) {
  const origin = TUTORIAL_ROOMS[2].x;
  const hatch = TUTORIAL_ROOM_021_TERRAIN.find(
    (g) => g.id === 'room-021-drop-floor',
  )!;
  const center = hatch.x + hatch.width / 2;
  const piece = (file: string, x: number, y: number, scroll = 1) =>
    scene.add
      .image(origin * scroll + x, y, key(file))
      .setOrigin(0)
      .setScrollFactor(scroll, 1);
  // Keep the view inside the upper cavern on the pan out of 0-2.
  const opening = scene.make
    .graphics({ x: 0, y: 0 }, false)
    .fillStyle(0xffffff)
    .fillRect(origin, 0, 2880, 1180);
  scene.events.once('shutdown', () => opening.destroy());
  const mask = opening.createGeometryMask();
  piece('depth/city', 0, -16, 0.38)
    .setDisplaySize(1888, 1062)
    .setTint(0xe4baff, 0xc088fe, 0x9366c0, 0x586493)
    .setMask(mask);
  piece('depth/columns', 0, -48, 0.82).setAlpha(0.83).setMask(mask);
  const shade = scene.add.graphics();
  shade
    .fillGradientStyle(0x100925, 0x100925, 0x100925, 0x100925, 0.86, 0.86, 0, 0)
    .fillRect(origin, 0, 2816, 367)
    .fillGradientStyle(0x070615, 0x070615, 0x070615, 0x070615, 0, 0, 1, 1)
    .fillRect(origin, 609, 2850, 410)
    .fillStyle(0x090812)
    .fillRect(origin, 1019, 2850, 155)
    .fillGradientStyle(0x0a0715, 0x0a0715, 0x0a0715, 0x0a0715, 0, 1, 0, 1)
    .fillRect(origin + 1770, 0, 350, 1047)
    .fillStyle(0x0a0715)
    .fillRect(origin + 2120, 0, 800, 1047);

  // A single loaded gondola runs between rock anchors on the far side of the viaduct.
  const rope = scene.add.graphics();
  const a = origin + 101,
    b = origin + 2020;
  rope
    .lineStyle(5, 0x171025)
    .lineBetween(a, 245, b, 464)
    .lineStyle(1, 0xa17665)
    .lineBetween(a, 243, b, 462);
  const car = piece('works/freight', 0, 0)
    .setOrigin(0.5, 0)
    .setScale(0.6)
    .setTint(0xd3bbdf);
  const wheel = piece('works/wheel', 0, 0)
    .setOrigin(0.5)
    .setScale(0.13)
    .setTint(0xd4b08f);
  const light = piece('details/light-cool', 0, 0).setOrigin(0.5).setAlpha(0.55);
  // The bridge understructure stops at the opening. Both piers remain behind the crew.
  const supports = scene.add.graphics();
  for (const [u, v] of [
    [1130, 1490],
    [2027, 1860],
  ] as const) {
    for (const [w, c] of [
      [45, 0x110e24],
      [35, 0x443351],
      [27, 0x20182e],
    ] as const) {
      supports
        .lineStyle(w, c)
        .lineBetween(origin + u, 1010, origin + u, 660)
        .lineBetween(origin + u, 933, origin + v, 660);
    }
  }
  // A masonry saddle at each end of the span ties the braces into the rock.
  const rock = scene.textures.get(key('depth/west'));
  if (!rock.has('viaduct')) rock.add('viaduct', 0, 0, 0, 896, 265);
  scene.add
    .image(origin, 1050, rock, 'viaduct')
    .setOrigin(0)
    .setAngle(-90)
    .setDisplaySize(1050, 186)
    .setFlipY(true);
  scene.add
    .image(origin + 2350, 0, rock, 'viaduct')
    .setOrigin(0)
    .setAngle(90)
    .setDisplaySize(1060, 348)
    .setFlipY(true);
  piece('terrain/shell-left-wall', 1108, 665)
    .setDisplaySize(45, 386)
    .setTint(0xb0a4cc);
  piece('terrain/shell-right-wall', 2005, 665)
    .setDisplaySize(45, 389)
    .setTint(0xb0a4cc);
  for (const [u, v] of [
    [1130, 1490],
    [2027, 1860],
  ] as const) {
    const brace = piece('terrain/bridge', u, 933).setOrigin(0, 0.5);
    brace
      .setAngle((Math.atan2(-273, v - u) * 180) / Math.PI)
      .setDisplaySize(Math.hypot(v - u, 273), 34)
      .setTint(0x9384b0);
    const bolts = scene.add.graphics();
    for (const [dx, dy] of [
      [u, 933],
      [v, 678],
    ] as const) {
      bolts
        .fillStyle(0x26152a)
        .fillCircle(origin + dx, dy, 21)
        .lineStyle(3, 0xbd8850)
        .strokeCircle(origin + dx, dy, 17)
        .fillStyle(0x9e6847)
        .fillCircle(origin + dx, dy, 8)
        .fillStyle(0xffcd78)
        .fillCircle(origin + dx - 2, dy - 2, 4);
    }
  }
  // Finish the upper masonry at the station roof instead of exposing a hard image edge.
  scene.add
    .graphics()
    .fillGradientStyle(0x090812, 0x090812, 0x090812, 0x090812, 0, 0, 1, 1)
    .fillRect(origin + 800, 925, 1740, 122);
  // The cable leaves the rim tangentially. A wall bracket carries the axle.
  const bracket = scene.add.graphics();
  for (const [w, c] of [
    [20, 0x100b1d],
    [15, 0xad7847],
    [10, 0x3e2332],
  ] as const) {
    bracket
      .lineStyle(w, c)
      .lineBetween(origin + 28, 290, origin + 105, 290)
      .lineBetween(origin + 28, 361, origin + 105, 290);
  }
  bracket
    .lineStyle(5, 0x171025)
    .lineBetween(origin + 110, 246, origin + 190, 255)
    .lineStyle(1, 0xe2b374)
    .lineBetween(origin + 110, 244, origin + 190, 253);
  const hoist = piece('works/wheel', 105, 290)
    .setOrigin(0.5)
    .setScale(0.52)
    .setTint(0xc9a583);
  scene.add
    .graphics()
    .fillStyle(0xffdf90)
    .fillCircle(origin + 105, 290, 5);
  // The long span bears on the cliff at the left and the first pier at the right.
  const arch = scene.add.graphics();
  const curve = Array.from({ length: 61 }, (_, i) => {
    const angle = (Math.PI * i) / 60;
    return {
      x: origin + 644 - 486 * Math.cos(angle),
      y: 978 - 291 * Math.sin(angle),
    };
  });
  for (const [w, c] of [
    [54, 0x180f27],
    [44, 0x74506a],
    [39, 0x261931],
    [18, 0x362444],
    [3, 0x9c6d54],
  ] as const) {
    arch.lineStyle(w, c).strokePoints(curve);
  }
  for (const i of [8, 14, 20, 40, 46, 52]) {
    const point = curve[i]!;
    arch
      .lineStyle(17, 0x180f27)
      .lineBetween(point.x, 671, point.x, point.y - 16)
      .lineStyle(3, 0x715175)
      .lineBetween(point.x - 4, 671, point.x - 4, point.y - 17);
  }
  piece('details/lamp', 120, 444).setScale(1.55);
  piece('details/light-warm', 139, 478).setOrigin(0.5).setScale(1.6);
  piece('details/arch', center, 645).setOrigin(0.5, 1).setScale(2.08, 1.26);
  const lamp = piece('details/lamp', center, 351)
    .setOrigin(0.5, 0)
    .setScale(1.4);
  const halo = piece('details/light-warm', center, 383)
    .setOrigin(0.5)
    .setScale(1.8);
  const sign = scene.add
    .text(origin + center, 439, 'GATHER TO DESCEND', {
      fontFamily: 'monospace',
      fontStyle: 'bold',
      fontSize: '17px',
      color: '#ffde99',
      backgroundColor: '#160e23e0',
      padding: { x: 13, y: 6 },
    })
    .setOrigin(0.5);
  for (const g of TUTORIAL_ROOM_021_TERRAIN) {
    if (g === hatch) continue;
    const skin: Record<string, string> = {
      'room-021-start-wall': 'shell-left-wall',
      'room-021-straight-floor': 'post-door-platforming-deck',
      'room-021-end-wall': 'shell-right-wall',
      'room-021-far-floor': 'exit-platform',
    };
    piece('terrain/' + skin[g.id], g.x, g.y).setDisplaySize(g.width, g.height);
  }
  const floor = piece('terrain/bridge', hatch.x, hatch.y)
    .setDisplaySize(hatch.width, hatch.height)
    .setTint(0xffcd7d);
  const lip = scene.add.graphics();
  for (const u of [hatch.x, hatch.x + hatch.width]) {
    lip
      .fillStyle(0x261928)
      .fillRect(origin + u - 9, hatch.y, 18, 32)
      .fillStyle(0xe7a94e)
      .fillRect(origin + u - 6, hatch.y, 12, 29)
      .fillStyle(0x4a2c32)
      .fillCircle(origin + u, hatch.y + 13, 4);
  }
  let seconds = 0,
    open = false,
    travel = 0;
  return {
    setOpen(next: boolean) {
      open = next;
      sign.setVisible(!open);
      if (!open) {
        travel = 0;
        floor.setVisible(true).setCrop();
      }
    },
    advance(delta: number) {
      seconds += Math.min(delta, 80) / 1000;
      const t = 0.5 - 0.45 * Math.cos(1.04 + seconds * 0.18);
      const x = a + (b - a) * t,
        y = 245 + 219 * t;
      hoist.setRotation((x - a) / 45.76);
      car.setPosition(x, y + 6);
      wheel.setPosition(x, y).setRotation((x - a) / 11.44);
      light.setPosition(x, y + 123);
      lamp.setRotation(Math.sin(seconds * 1.9) * 0.055);
      halo
        .setX(lamp.x - Math.sin(lamp.rotation) * 32)
        .setAlpha(0.8 + 0.14 * Math.sin(seconds * 2.3));
      if (open && travel < 1) {
        travel = Math.min(1, travel + delta / 100);
        floor
          .setX(origin + hatch.x - travel * hatch.width)
          .setCrop(
            floor.width * travel,
            0,
            floor.width * (1 - travel),
            floor.height,
          )
          .setVisible(travel < 1);
      } else if (!open) floor.setX(origin + hatch.x);
    },
  };
}
