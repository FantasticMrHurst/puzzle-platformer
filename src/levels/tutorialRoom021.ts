import type { StaticGeometryData } from './LevelSchema';
import {
  TUTORIAL_ROOM_02_1_WIDTH,
  TUTORIAL_ROOM_03_LANDING_Y,
  TUTORIAL_ROOM_03_HANDOFF_Y,
} from './tutorialLab';

export const TUTORIAL_ROOM_021_START_Y = 640;
export const TUTORIAL_ROOM_021_DROP_START_X = 1_504;
export const TUTORIAL_ROOM_021_DROP_WIDTH = 448;
export const TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS = 32;
export const TUTORIAL_ROOM_021_FALL_TRIGGER_Y = TUTORIAL_ROOM_03_HANDOFF_Y;
export const TUTORIAL_ROOM_021_EXIT = {
  x: 1_600,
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
    width: TUTORIAL_ROOM_021_DROP_START_X,
    height: 800,
    surface: 'ground',
  },
  {
    id: 'room-021-drop-floor',
    x: TUTORIAL_ROOM_021_DROP_START_X,
    y: TUTORIAL_ROOM_021_START_Y,
    width: TUTORIAL_ROOM_021_DROP_WIDTH,
    height: 32,
    surface: 'platform',
  },
  {
    id: 'room-021-far-floor',
    x: TUTORIAL_ROOM_021_DROP_START_X + TUTORIAL_ROOM_021_DROP_WIDTH,
    y: TUTORIAL_ROOM_021_START_Y,
    width: 96,
    height: 800,
    surface: 'ground',
  },
  {
    id: 'room-021-shaft-left-wall',
    x: TUTORIAL_ROOM_021_DROP_START_X,
    y: TUTORIAL_ROOM_021_START_Y + 32,
    width: TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS,
    height: TUTORIAL_ROOM_03_LANDING_Y - TUTORIAL_ROOM_021_START_Y - 32,
    surface: 'wall',
  },
  {
    id: 'room-021-shaft-right-wall',
    x:
      TUTORIAL_ROOM_021_DROP_START_X +
      TUTORIAL_ROOM_021_DROP_WIDTH -
      TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS,
    y: TUTORIAL_ROOM_021_START_Y + 32,
    width: TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS,
    height: TUTORIAL_ROOM_03_LANDING_Y - TUTORIAL_ROOM_021_START_Y - 32,
    surface: 'wall',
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
