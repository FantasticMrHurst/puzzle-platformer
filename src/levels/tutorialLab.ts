import crewAbilitiesLab from './data/crew-abilities-lab.json';
import type { StaticGeometryData } from './LevelSchema';
import { TUTORIAL_LAB_ID } from './LevelIds';

export { TUTORIAL_LAB_ID };
export const TUTORIAL_LAB_NAME = 'Tutorial · Rooms 0-1 to 0-3';

export const TUTORIAL_ROOM_WIDTH = 3_840;
export const TUTORIAL_ROOM_HEIGHT = 2_400;
export const TUTORIAL_ROOM_FLOOR_Y = 1_280;
export const TUTORIAL_ROOM_SPAWN_X = 288;
export const TUTORIAL_ROOM_02_BRUTE_SPAWN_X = 360;
export const TUTORIAL_ROOM_CREW_SPAWN_X = 448;
export const TUTORIAL_CAMERA_LOOK_ABOVE_PX = 160;
export const TUTORIAL_CAMERA_PAN_MS = 1_200;

export const TUTORIAL_ROOM_02_1_WIDTH = 2_048;
export const TUTORIAL_ROOM_03_LAB_OFFSET_X = 1_328;
export const TUTORIAL_ROOM_03_LAB_OFFSET_Y = 1_200;
export const TUTORIAL_ROOM_03_HANDOFF_Y = 1_600;
export const TUTORIAL_ROOM_03_LANDING_Y = TUTORIAL_ROOM_03_LAB_OFFSET_Y + 600;
export const TUTORIAL_ROOM_03_DOOR_HEIGHT = 96;
export const TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION = 600;
export const TUTORIAL_ROOM_03_DOOR_X = 1_600;
export const TUTORIAL_ROOM_03_MAIN_DECK_WIDTH =
  1_780 + TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION;
export const TUTORIAL_ROOM_03_EXIT_DECK_X =
  1_660 + TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION;
export const TUTORIAL_ROOM_03_PRESSURE_PLATE_X = 1_140;
export const TUTORIAL_ROOM_03_START_PILLAR_SHIFT_X = 96;

export const TUTORIAL_ROOM_03_CONTINUATION_WALL: StaticGeometryData = {
  id: 'tutorial-03-west-wall-upper',
  x: 0,
  y: 0,
  width: 24,
  height: 265,
  surface: 'wall',
};

export const TUTORIAL_ROOM_03_PULLEY_PLATFORM: StaticGeometryData = {
  id: 'tutorial-03-pulley-support',
  x: 1_488,
  y: 240,
  width: 68,
  height: 16,
  surface: 'platform',
};

export const TUTORIAL_ROOMS = [
  { id: '0-1', x: 0, width: TUTORIAL_ROOM_WIDTH, accent: 0x38bdf8 },
  {
    id: '0-2',
    x: TUTORIAL_ROOM_WIDTH,
    width: TUTORIAL_ROOM_WIDTH,
    accent: 0x2dd4bf,
  },
  {
    id: '0-2.1',
    x: TUTORIAL_ROOM_WIDTH * 2,
    width: TUTORIAL_ROOM_02_1_WIDTH,
    accent: 0xfbbf24,
  },
] as const;

export const TUTORIAL_ROOM_03_X =
  TUTORIAL_ROOMS[2]!.x + TUTORIAL_ROOM_03_LAB_OFFSET_X;
export const TUTORIAL_WORLD_WIDTH =
  TUTORIAL_ROOM_03_X + crewAbilitiesLab.world.width;

export const TUTORIAL_ROOM_01_EXIT = {
  x: TUTORIAL_ROOM_WIDTH - 224,
  y: 488,
  width: 176,
  height: 152,
} as const;

export const TUTORIAL_ROOM_02_EXIT = {
  x: TUTORIAL_ROOM_WIDTH - 224,
  y: 488,
  width: 176,
  height: 200,
} as const;
