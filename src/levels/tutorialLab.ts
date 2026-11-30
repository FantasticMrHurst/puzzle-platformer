import { TUTORIAL_LAB_ID } from './LevelIds';

export { TUTORIAL_LAB_ID };
export const TUTORIAL_LAB_NAME = 'Tutorial · Rooms 0-1 to 0-3';

export const TUTORIAL_ROOM_WIDTH = 3_840;
export const TUTORIAL_ROOM_HEIGHT = 1_440;
export const TUTORIAL_ROOM_FLOOR_Y = 1_280;
export const TUTORIAL_ROOM_SPAWN_X = 288;
export const TUTORIAL_ROOM_02_BRUTE_SPAWN_X = 360;
export const TUTORIAL_ROOM_CREW_SPAWN_X = 448;
export const TUTORIAL_CAMERA_LOOK_ABOVE_PX = 160;
export const TUTORIAL_CAMERA_PAN_MS = 1_200;

export const TUTORIAL_ROOMS = [
  { id: '0-1', x: 0, accent: 0x38bdf8 },
  { id: '0-2', x: TUTORIAL_ROOM_WIDTH, accent: 0x2dd4bf },
  { id: '0-3', x: TUTORIAL_ROOM_WIDTH * 2, accent: 0xfbbf24 },
] as const;

export const TUTORIAL_WORLD_WIDTH = TUTORIAL_ROOM_WIDTH * TUTORIAL_ROOMS.length;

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
