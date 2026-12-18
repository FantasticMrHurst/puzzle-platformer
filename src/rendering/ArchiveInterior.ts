import type Phaser from 'phaser';
import { ARCHIVE_WEIGHT_HEIGHT } from '../levels/crewAbilitiesLab';
import tanks from '../assets/tutorial/archive/tanks.json';
import {
  ArchiveRescue,
  type ArchiveRescueCue,
} from '../environment/ArchiveRescue';
import type { Position } from './interpolatePosition';

interface InteriorState {
  crateBroken: boolean;
  wallOpen: boolean;
  tankBroken: boolean;
  gateOpen: boolean;
  pressed: boolean;
  weight: Position & { height: number };
  exitMs: number;
  breakPrompt: boolean;
}

// Trace the loose furniture in C.3 pixels, leaving the station wall and
// diagonal brace behind it. The stool seat is 29 px above the live floor.
function addReadingDesk(scene: Phaser.Scene, origin: Position) {
  const art = scene.textures.get('archive-c3-details');
  if (!art.has('desk')) art.add('desk', 0, 1456, 566, 198, 110);
  const scale = 0.86;
  const left = origin.x + 2582;
  const floor = origin.y + 980;
  const outline = scene.make
    .graphics({ x: left, y: floor }, false)
    .setScale(scale);
  scene.events.once('shutdown', () => outline.destroy());
  const piece = (points: [number, number][]) =>
    outline.fillStyle(0xffffff).fillPoints(
      points.map(([x, y]) => ({ x: x - 1456, y: y - 676 })),
      true,
    );
  piece([
    [1467, 619],
    [1477, 615],
    [1480, 604],
    [1502, 602],
    [1504, 613],
    [1519, 610],
    [1525, 604],
    [1536, 615],
    [1539, 598],
    [1546, 598],
    [1548, 616],
    [1559, 596],
    [1565, 595],
    [1565, 581],
    [1577, 581],
    [1578, 574],
    [1591, 574],
    [1593, 594],
    [1595, 568],
    [1612, 568],
    [1615, 585],
    [1622, 578],
    [1632, 580],
    [1636, 587],
    [1645, 592],
    [1645, 614],
    [1651, 618],
    [1647, 631],
    [1647, 674],
    [1637, 674],
    [1637, 633],
    [1628, 644],
    [1628, 675],
    [1600, 675],
    [1600, 647],
    [1596, 636],
    [1497, 635],
    [1496, 675],
    [1484, 675],
    [1484, 634],
    [1477, 672],
    [1463, 672],
  ]);
  piece([
    [1511, 641],
    [1516, 639],
    [1539, 639],
    [1543, 642],
    [1542, 647],
    [1512, 647],
  ]);
  for (const [u, lean] of [
    [1515, -6],
    [1525, 0],
    [1536, 5],
  ] as const)
    piece([
      [u, 645],
      [u + 4, 645],
      [u + 4 + lean, 675],
      [u + lean, 675],
    ]);
  outline.fillRect(1512 - 1456, 662 - 676, 29, 3);
  scene.add
    .ellipse(left + 99 * scale, floor - 1, 206 * scale, 7, 0x080510, 0.7)
    .setDepth(1.8);
  scene.add
    .image(left, floor, art, 'desk')
    .setOrigin(0, 1)
    .setScale(scale)
    .setMask(outline.createGeometryMask())
    .setDepth(2);
}

export function createArchiveInterior(
  scene: Phaser.Scene,
  origin: Position,
  plateBounds: Position & { width: number; height: number },
  playRescueCue: (cue: ArchiveRescueCue) => void,
) {
  const image = (key: string, x: number, y: number, depth = 2) =>
    scene.add
      .image(origin.x + x, origin.y + y, 'archive-' + key)
      .setOrigin(0)
      .setDepth(depth);
  addReadingDesk(scene, origin);
  const hint = scene.add
    .text(origin.x + 2906, origin.y + 747, 'BREAK GLASS · F / □', {
      fontSize: '13px',
      color: '#fff4c0',
      backgroundColor: '#130d20ee',
      padding: { x: 6, y: 3 },
    })
    .setDepth(6)
    .setOrigin(0.5, 1);
  // The wooden feet end five pixels before the trailing vine.
  const crate = image('crate', 900, 520, 4).setDisplaySize(80, 85);
  const splinters = image('splinters', 890, 570);
  const wood = image('wood', 940 - 128, 560 - 98, 8);
  const weight = image('weight', 1500, 410, 4)
    .setOrigin(0.5, 1)
    .setDisplaySize(80, ARCHIVE_WEIGHT_HEIGHT);
  const plate = image(
    'plate-idle',
    plateBounds.x - origin.x,
    plateBounds.y - origin.y + plateBounds.height,
  )
    .setOrigin(0, 1)
    .setDisplaySize(plateBounds.width, 14);
  // Carry the live lamp colour onto the lip without widening the trigger.
  const reflection = scene.add.graphics().setDepth(1.9);
  function lightPlate(pressed: boolean) {
    const light = pressed ? 0x57ffff : 0xff9f32;
    reflection.clear();
    for (const r of [9, 6, 3]) {
      reflection
        .fillStyle(light, 0.13)
        .fillEllipse(
          plate.x + plateBounds.width / 2,
          plate.y - 5,
          46 + r * 4,
          r * 3,
        );
    }
    // A narrow repeater on the deck face stays visible under the weight.
    reflection
      .fillStyle(0x281e2b)
      .fillRoundedRect(plate.x + 9, plate.y + 3, plateBounds.width - 18, 7, 3)
      .fillStyle(light)
      .fillRoundedRect(plate.x + 12, plate.y + 5, plateBounds.width - 24, 3, 1);
    for (const dx of [0, plateBounds.width - 8]) {
      reflection
        .fillStyle(0x231726)
        .fillRect(plate.x + dx, plate.y - 7, 8, 10)
        .fillStyle(0xe5b072)
        .fillRect(plate.x + dx + 1, plate.y - 6, 6, 8)
        .fillStyle(light)
        .fillRect(plate.x + dx + 2, plate.y - 5, 4, 5);
    }
  }
  lightPlate(false);
  const gate = image('gate', 1600, 504, 3);
  image('secret-room', 1530, 800);
  image('bed', 1596, 924);
  const cover = scene.add
    .image(origin.x + 1530, origin.y + 800, 'archive-c3-details', 'secret')
    .setOrigin(0)
    .setDisplaySize(250, 180)
    .setDepth(3);
  const rubble = image('rubble', 1730, 957, 3);
  const ceramic = image('ceramic', 1766 - 128, 925 - 98, 8);
  const exit = image('exit-idle', 2550, 110);
  const open = image('exit-ready', 2550, 110, 2.1);
  const leftDoor = image('exit-idle', 2550, 110, 2.2);
  const rightDoor = image('exit-idle', 2550, 110, 2.2);
  function animateExit(ms: number): void {
    // The ready artwork already contains the open edges. Slide just the center panels.
    exit.setVisible(ms === 0);
    open.setVisible(ms > 0);
    const t = Math.min(1, ms / 480);
    const travel = Math.round(70 * t * t * (3 - 2 * t));
    const sliding = ms > 0 && travel < 70;
    leftDoor.setVisible(sliding);
    rightDoor.setVisible(sliding);
    if (!sliding) return;
    const x = origin.x + 2550;
    leftDoor.setX(x - travel).setCrop(48 + travel, 47, 70 - travel, 80);
    rightDoor.setX(x + travel).setCrop(118, 47, 70 - travel, 80);
  }
  const specimen = (name: keyof typeof tanks) => {
    const { position, amplitude, periodMs, phaseRadians } = tanks[name];
    const x = position[0]!,
      y = position[1]!;
    const back = image(name + '-background', x, y);
    const body = image(name + '-creature', x, y);
    const front = image(name + '-foreground', x, y);
    // All integer offsets fit the supplied aperture. Only the animal moves.
    return (time: number, visible: boolean) => {
      back.setVisible(visible);
      front.setVisible(visible);
      body
        .setVisible(visible)
        .setY(
          origin.y +
            y +
            Math.round(
              amplitude *
                Math.sin((time * 2 * Math.PI) / periodMs + phaseRadians),
            ),
        );
    };
  };
  const ember = specimen('ember'),
    ray = specimen('ray');
  const crack = image('ember-crack', 2850, 754);
  const shell = image('tank-empty', 2850, 754);
  const burst = image('burst', 2810, 740, 3);
  const actor = image('ember', 2906, 980, 3.5).setOrigin(48 / 96, 72 / 80);
  const rim = image('bed-rim', 1596, 924, 3.6);
  const rescue = new ArchiveRescue(playRescueCue);
  let time = 0,
    gateMs = 0,
    woodMs = 0,
    ceramicMs = 0;
  function debris(
    sprite: Phaser.GameObjects.Image,
    broken: boolean,
    elapsed: number,
  ) {
    sprite.setVisible(broken && elapsed < 480);
    if (sprite.visible) sprite.setFrame(Math.floor(elapsed / 40));
  }
  return {
    rescue,
    reset() {
      time = gateMs = woodMs = ceramicMs = 0;
      rescue.reset();
    },
    advance(ms: number, state: InteriorState) {
      time += ms;
      const { crateBroken, wallOpen, tankBroken } = state;
      crate.setVisible(!crateBroken);
      splinters.setVisible(crateBroken);
      debris(wood, crateBroken, woodMs);
      if (crateBroken) woodMs += ms;
      weight.setPosition(
        state.weight.x,
        state.weight.y + state.weight.height / 2,
      );
      const key = state.pressed ? 'archive-plate-active' : 'archive-plate-idle';
      if (plate.texture.key !== key) {
        plate.setTexture(key);
        lightPlate(state.pressed);
      }
      gateMs = Math.max(0, Math.min(300, gateMs + (state.gateOpen ? ms : -ms)));
      gate.setFrame(Math.round(gateMs / 50));
      rim.setVisible(wallOpen);
      cover.setVisible(!wallOpen);
      rubble.setVisible(wallOpen);
      debris(ceramic, wallOpen, ceramicMs);
      if (wallOpen) ceramicMs += ms;
      ray(time, true);
      ember(time, !tankBroken);
      crack.setVisible(!tankBroken);
      rescue.released = tankBroken;
      const pose = rescue.advance(ms, wallOpen);
      burst.setVisible(pose?.burst !== undefined);
      if (pose?.burst !== undefined) burst.setFrame(pose.burst);
      shell.setVisible(tankBroken && !burst.visible);
      actor.setVisible(shell.visible);
      if (pose)
        actor
          .setPosition(origin.x + pose.x, origin.y + pose.y)
          .setFrame(pose.frame);
      hint.setVisible(state.breakPrompt);
      animateExit(state.exitMs);
      return pose?.follow ? actor : undefined;
    },
  };
}
