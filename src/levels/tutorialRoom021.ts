import type { StaticGeometryData } from './LevelSchema';
import {
  TUTORIAL_ROOM_02_1_WIDTH,
  TUTORIAL_ROOM_03_HANDOFF_Y,
  TUTORIAL_ROOM_03_START_PILLAR_SHIFT_X,
} from './tutorialLab';

export const TUTORIAL_ROOM_021_START_Y = 640;
const CORRIDOR_FLOOR_THICKNESS = 32;
export const TUTORIAL_ROOM_021_DROP_START_X = 1_504;
export const TUTORIAL_ROOM_021_DROP_WIDTH = 448;
export const TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS = 32;
export const TUTORIAL_ROOM_021_SHAFT_LEFT_INNER_X =
  TUTORIAL_ROOM_021_DROP_START_X + TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS;
export const TUTORIAL_ROOM_021_SHAFT_RIGHT_WALL_X =
  TUTORIAL_ROOM_021_DROP_START_X +
  TUTORIAL_ROOM_021_DROP_WIDTH -
  TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS -
  TUTORIAL_ROOM_03_START_PILLAR_SHIFT_X;
export const TUTORIAL_ROOM_021_FALL_TRIGGER_Y = TUTORIAL_ROOM_03_HANDOFF_Y;
export const TUTORIAL_ROOM_021_EXIT = {
  x:
    TUTORIAL_ROOM_021_SHAFT_LEFT_INNER_X +
    (TUTORIAL_ROOM_021_SHAFT_RIGHT_WALL_X -
      TUTORIAL_ROOM_021_SHAFT_LEFT_INNER_X -
      256) /
      2,
  y: 480,
  width: 256,
  height: 200,
} as const;

export const TUTORIAL_ROOM_021_TERRAIN: readonly StaticGeometryData[] = [
  {
    id: 'room-021-start-wall',
    x: 0,
    y: 64,
    width: 32,
    height: TUTORIAL_ROOM_021_START_Y - 64,
    surface: 'wall',
  },
  {
    id: 'room-021-straight-floor',
    x: 0,
    y: TUTORIAL_ROOM_021_START_Y,
    width: TUTORIAL_ROOM_021_SHAFT_LEFT_INNER_X,
    height: CORRIDOR_FLOOR_THICKNESS,
    surface: 'ground',
  },
  {
    id: 'room-021-drop-floor',
    x: TUTORIAL_ROOM_021_SHAFT_LEFT_INNER_X,
    y: TUTORIAL_ROOM_021_START_Y,
    width:
      TUTORIAL_ROOM_021_SHAFT_RIGHT_WALL_X -
      TUTORIAL_ROOM_021_SHAFT_LEFT_INNER_X,
    height: CORRIDOR_FLOOR_THICKNESS,
    surface: 'platform',
  },
  {
    id: 'room-021-far-floor',
    x: TUTORIAL_ROOM_021_SHAFT_RIGHT_WALL_X,
    y: TUTORIAL_ROOM_021_START_Y,
    width: TUTORIAL_ROOM_02_1_WIDTH - TUTORIAL_ROOM_021_SHAFT_RIGHT_WALL_X,
    height: CORRIDOR_FLOOR_THICKNESS,
    surface: 'ground',
  },
  {
    id: 'room-021-end-wall',
    x: TUTORIAL_ROOM_02_1_WIDTH - 32,
    y: 64,
    width: 32,
    height: TUTORIAL_ROOM_021_START_Y - 64,
    surface: 'wall',
  },
];
