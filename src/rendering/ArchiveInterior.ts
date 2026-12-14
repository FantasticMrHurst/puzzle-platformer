import type Phaser from 'phaser';
import tanks from '../assets/tutorial/archive/tanks.json';
import { ArchiveRescue } from '../environment/ArchiveRescue';
import type { Position } from './interpolatePosition';

interface InteriorState {
  crateBroken: boolean;
  wallOpen: boolean;
  tankBroken: boolean;
  gateOpen: boolean;
  pressed: boolean;
  weight: Position;
  exitMs: number;
  breakPrompt: boolean;
}

export function createArchiveInterior(scene: Phaser.Scene, origin: Position) {
  const image = (key: string, x: number, y: number, depth = 2) =>
    scene.add
      .image(origin.x + x, origin.y + y, 'archive-' + key)
      .setOrigin(0)
      .setDepth(depth);
  const hint = scene.add
    .text(origin.x + 2906, origin.y + 747, 'BREAK GLASS · F / □', {
      fontSize: '13px',
      color: '#fff4c0',
      backgroundColor: '#130d20ee',
      padding: { x: 6, y: 3 },
    })
    .setDepth(6)
    .setOrigin(0.5, 1);
  const crate = image('crate', 900, 520, 4);
  const splinters = image('splinters', 890, 570);
  const wood = image('wood', 940 - 128, 560 - 98, 8);
  const weight = image('weight', 1500, 410, 4).setOrigin(0.5);
  const plate = image('plate-idle', 1140, 600);
  const gate = image('gate', 1600, 504, 3);
  image('secret-room', 1530, 800);
  image('bed', 1596, 924);
  const cover = image('cover', 1530, 800, 3);
  const wall = image('wall', 1754, 800, 3.1);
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
  const rescue = new ArchiveRescue();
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
      weight.setPosition(state.weight.x, state.weight.y);
      const key = state.pressed ? 'archive-plate-active' : 'archive-plate-idle';
      if (plate.texture.key !== key) plate.setTexture(key);
      gateMs = Math.max(0, Math.min(300, gateMs + (state.gateOpen ? ms : -ms)));
      gate.setFrame(Math.round(gateMs / 50));
      rim.setVisible(wallOpen);
      cover.setVisible(!wallOpen);
      wall.setVisible(!wallOpen);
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
