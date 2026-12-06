import type { PushableBlockData } from './LevelSchema';
import type {
  ColoredPlugOutlets,
  PlugOutletOptions,
} from '../environment/TinkererPlugPuzzle';
import type { PowerSignLayout } from '../rendering/PowerMarkings';
import { CREW_ABILITIES_LAB_ID } from './LevelIds';

export { CREW_ABILITIES_LAB_ID };

export const CREW_ABILITIES_LAYOUT = {
  camera: { lookAbovePx: 180, verticalDeadzonePx: 48 },
  barrier: { x: 800, y: 240, width: 84, height: 26 },
  pulleyBarrel: { x: 840, y: 520, width: 80, height: 80 },
  pulleyWheel: { x: 1_210, y: 320, radius: 16, mountX: 1_210, mountY: 300 },
  secretAlcove: {
    wall: { x: 1754, y: 800, width: 26, height: 180 },
    room: { x: 1530, y: 800, width: 250, height: 180 },
    shellIds: ['main-deck', 'secret-alcove-back', 'secret-alcove-base'],
  },
  counterweight: {
    id: 'lift-counterweight',
    x: 800,
    y: 185,
    width: 64,
    height: 55,
    requiredArchetype: 'brute',
    channel: 'floor-broken',
    maxPushX: 1118,
    pushSpeed: 300,
  } satisfies PushableBlockData,
  tutorialCounterweight: {
    id: 'tutorial-pulley-counterweight',
    x: 1_500,
    y: 410,
    width: 64,
    height: 55,
    requiredArchetype: 'brute',
    channel: 'pulley-released',
    maxPushX: 1_600,
    pushSpeed: 300,
  } satisfies PushableBlockData,
  lift: { x: 1420, width: 240, stops: [600, 418, 240] as const, callX: 1388 },
  power: {
    plugId: 'lift-supply',
    gateChannel: 'service-access',
    outlets: {
      shape: 'triangle',
      decoys: [
        { position: { x: 2630, y: 955 }, shape: 'square' },
        { position: { x: 2830, y: 955 }, shape: 'circle' },
      ],
    } satisfies PlugOutletOptions,
    signs: [
      { x: 1910, floorY: 980, color: 0x15834d, shape: 'square' },
      { x: 2010, floorY: 980, color: 0x2368bc, shape: 'circle' },
      { x: 2110, floorY: 980, color: 0xc82e3a, shape: 'triangle' },
    ] satisfies readonly PowerSignLayout[],
    tutorial: {
      chalkboard: { x: 2010, floorY: 980 },
      outlets: {
        color: 0x22a565,
        decoys: [
          { position: { x: 2630, y: 955 }, color: 0xd14b56 },
          { position: { x: 2830, y: 955 }, color: 0x9561cf },
        ],
      } satisfies ColoredPlugOutlets,
    },
  },
};
