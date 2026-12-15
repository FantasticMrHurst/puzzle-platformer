import type {
  GateData,
  PressurePlateData,
  PushableBlockData,
  StaticGeometryData,
} from './LevelSchema';
import { TUTORIAL_ROOM_WIDTH } from './tutorialLab';

const ROOM_ROOF_Y = 64;
const ROOM_ROOF_HEIGHT = 32;
const ROOM_SIDE_WALL_WIDTH = 32;
const ROOM_CEILING_BOTTOM_Y = ROOM_ROOF_Y + ROOM_ROOF_HEIGHT;

export const TUTORIAL_ROOM_02_START_Y = 640;
export const TUTORIAL_ROOM_02_PIT_FLOOR_Y = 1_120;
export const TUTORIAL_ROOM_02_PIT_LEFT_X = 896;
export const TUTORIAL_ROOM_02_PIT_RIGHT_X = 3_520;
export const TUTORIAL_ROOM_02_PIT_WALL_TOP_Y = TUTORIAL_ROOM_02_START_Y + 32;
export const TUTORIAL_ROOM_02_HATCH_WIDTH = 96;
export const TUTORIAL_ROOM_02_HATCH_X = TUTORIAL_ROOM_02_PIT_LEFT_X + 64;
export const TUTORIAL_ROOM_02_BRIDGE_X =
  TUTORIAL_ROOM_02_HATCH_X + TUTORIAL_ROOM_02_HATCH_WIDTH;
export const TUTORIAL_ROOM_02_GATE_X = 1_792;
export const TUTORIAL_ROOM_02_GATE_WIDTH = 40;
export const TUTORIAL_ROOM_02_GATE_HEIGHT = 96;
export const TUTORIAL_ROOM_02_GATE_TOP_Y =
  TUTORIAL_ROOM_02_START_Y - TUTORIAL_ROOM_02_GATE_HEIGHT;
export const TUTORIAL_ROOM_02_ROPE_OPENING_X = 3_408;
const EXIT_PLATFORM_X = TUTORIAL_ROOM_02_PIT_RIGHT_X - ROOM_SIDE_WALL_WIDTH;
const GATE_UPPER_WALL_HEIGHT =
  TUTORIAL_ROOM_02_GATE_TOP_Y - ROOM_CEILING_BOTTOM_Y;

const FIRST_SHAFT_TOP_Y = 320;
const FIRST_SHAFT_HEIGHT = TUTORIAL_ROOM_02_START_Y - FIRST_SHAFT_TOP_Y;
const FIRST_SHAFT_LEFT_X = 2_112;
const FIRST_SHAFT_RIGHT_X = 2_336;
const FIRST_SHAFT_LANDING_X = FIRST_SHAFT_RIGHT_X + 32;
const FIRST_SHAFT_LANDING_WIDTH = 128;
const LOWER_REST_X = 2_560;
const LOWER_REST_Y = 512;
const LOWER_REST_WIDTH = 128;

const SECOND_SHAFT_TOP_Y = FIRST_SHAFT_TOP_Y;
const SECOND_SHAFT_HEIGHT = TUTORIAL_ROOM_02_START_Y - SECOND_SHAFT_TOP_Y;
const SECOND_SHAFT_LEFT_X = 2_752;
const SECOND_SHAFT_RIGHT_X = 2_976;
const SECOND_SHAFT_LANDING_X = SECOND_SHAFT_RIGHT_X + 32;
const SECOND_SHAFT_LANDING_WIDTH = 112;
export const TUTORIAL_ROOM_02_SPIKE_HAZARD = {
  x: 3_200,
  y: 608,
  width: 144,
  height: 32,
} as const;

export const TUTORIAL_ROOM_02_JUMP_CHECKPOINT_X =
  TUTORIAL_ROOM_02_GATE_X + TUTORIAL_ROOM_02_GATE_WIDTH + 80;

export const TUTORIAL_ROOM_02_STORAGE_CRATES = [
  {
    id: 'room-02-low-storage-crate',
    x: 2056,
    y: TUTORIAL_ROOM_02_PIT_FLOOR_Y - 44,
    width: 88,
    height: 44,
    surface: 'ground',
  },
  {
    id: 'room-02-tall-storage-crate',
    x: 3032,
    y: TUTORIAL_ROOM_02_PIT_FLOOR_Y - 58,
    width: 96,
    height: 58,
    surface: 'ground',
  },
] as const satisfies readonly StaticGeometryData[];

export const TUTORIAL_ROOM_02_TERRAIN: readonly StaticGeometryData[] = [
  {
    id: 'room-02-roof',
    x: 0,
    y: ROOM_ROOF_Y,
    width: TUTORIAL_ROOM_WIDTH,
    height: ROOM_ROOF_HEIGHT,
    surface: 'wall',
    purpose: 'ROOM 0-2 · ENCLOSED INTERIOR',
  },
  {
    id: 'room-02-shell-left-wall',
    x: 0,
    y: ROOM_ROOF_Y + ROOM_ROOF_HEIGHT,
    width: ROOM_SIDE_WALL_WIDTH,
    height: TUTORIAL_ROOM_02_START_Y - ROOM_ROOF_Y - ROOM_ROOF_HEIGHT,
    surface: 'wall',
  },
  {
    id: 'room-02-shell-right-wall',
    x: TUTORIAL_ROOM_WIDTH - ROOM_SIDE_WALL_WIDTH,
    y: ROOM_ROOF_Y + ROOM_ROOF_HEIGHT,
    width: ROOM_SIDE_WALL_WIDTH,
    height: TUTORIAL_ROOM_02_START_Y - ROOM_ROOF_Y - ROOM_ROOF_HEIGHT,
    surface: 'wall',
  },
  {
    id: 'room-02-door-upper-wall',
    x: TUTORIAL_ROOM_02_GATE_X,
    y: ROOM_CEILING_BOTTOM_Y,
    width: TUTORIAL_ROOM_02_GATE_WIDTH,
    height: GATE_UPPER_WALL_HEIGHT,
    surface: 'wall',
  },
  {
    id: 'room-02-start-platform',
    x: 0,
    y: TUTORIAL_ROOM_02_START_Y,
    width: TUTORIAL_ROOM_02_HATCH_X,
    height: 32,
    surface: 'ground',
  },
  {
    id: 'room-02-bridge',
    x: TUTORIAL_ROOM_02_BRIDGE_X,
    y: TUTORIAL_ROOM_02_START_Y,
    width: TUTORIAL_ROOM_02_GATE_X - TUTORIAL_ROOM_02_BRIDGE_X,
    height: 32,
    surface: 'ground',
    purpose: 'BRIDGE · PRESSURE PLATE OPENS THE DOOR',
  },
  {
    id: 'room-02-door-threshold',
    x: TUTORIAL_ROOM_02_GATE_X,
    y: TUTORIAL_ROOM_02_START_Y,
    width: TUTORIAL_ROOM_02_GATE_WIDTH,
    height: 32,
    surface: 'ground',
  },
  {
    id: 'room-02-post-door-platforming-deck',
    x: TUTORIAL_ROOM_02_GATE_X + TUTORIAL_ROOM_02_GATE_WIDTH,
    y: TUTORIAL_ROOM_02_START_Y,
    width:
      TUTORIAL_ROOM_02_ROPE_OPENING_X -
      TUTORIAL_ROOM_02_GATE_X -
      TUTORIAL_ROOM_02_GATE_WIDTH,
    height: 32,
    surface: 'ground',
    purpose: 'PILOT · CLIMB, JUMP ACROSS THE MAZE, THEN DROP TO THE ROPE',
  },
  {
    id: 'room-02-pit-floor',
    x: TUTORIAL_ROOM_02_PIT_LEFT_X,
    y: TUTORIAL_ROOM_02_PIT_FLOOR_Y,
    width: TUTORIAL_ROOM_02_PIT_RIGHT_X - TUTORIAL_ROOM_02_PIT_LEFT_X,
    height: 32,
    surface: 'ground',
  },
  {
    id: 'room-02-pit-left-wall',
    x: TUTORIAL_ROOM_02_PIT_LEFT_X,
    y: TUTORIAL_ROOM_02_PIT_WALL_TOP_Y,
    width: 32,
    height: TUTORIAL_ROOM_02_PIT_FLOOR_Y - TUTORIAL_ROOM_02_PIT_WALL_TOP_Y,
    surface: 'wall',
  },
  {
    id: 'room-02-pit-right-wall',
    x: TUTORIAL_ROOM_02_PIT_RIGHT_X - 32,
    y: TUTORIAL_ROOM_02_PIT_WALL_TOP_Y,
    width: 32,
    height: TUTORIAL_ROOM_02_PIT_FLOOR_Y - TUTORIAL_ROOM_02_PIT_WALL_TOP_Y,
    surface: 'wall',
  },
  {
    id: 'room-02-brute-pit-step-one',
    x: 2_448,
    y: TUTORIAL_ROOM_02_PIT_FLOOR_Y - 32,
    width: 96,
    height: 32,
    surface: 'platform',
    purpose: 'BRUTE · OPTIONAL LOW STEP',
  },
  {
    id: 'room-02-brute-pit-step-two',
    x: 2_528,
    y: TUTORIAL_ROOM_02_PIT_FLOOR_Y - 64,
    width: 96,
    height: 32,
    surface: 'platform',
  },
  {
    id: 'room-02-brute-pit-step-three',
    x: 2_608,
    y: TUTORIAL_ROOM_02_PIT_FLOOR_Y - 96,
    width: 96,
    height: 32,
    surface: 'platform',
    purpose: 'BRUTE · THREE SHALLOW JUMPS',
  },
  {
    id: 'room-02-first-wall-jump-left',
    x: FIRST_SHAFT_LEFT_X,
    y: FIRST_SHAFT_TOP_Y,
    width: 32,
    height: FIRST_SHAFT_HEIGHT,
    surface: 'wall',
    purpose: 'PILOT · ALTERNATE WALL JUMPS TO CLIMB',
  },
  {
    id: 'room-02-first-wall-jump-right',
    x: FIRST_SHAFT_RIGHT_X,
    y: FIRST_SHAFT_TOP_Y,
    width: 32,
    height: FIRST_SHAFT_HEIGHT,
    surface: 'wall',
  },
  {
    id: 'room-02-first-shaft-landing',
    x: FIRST_SHAFT_LANDING_X,
    y: FIRST_SHAFT_TOP_Y,
    width: FIRST_SHAFT_LANDING_WIDTH,
    height: 32,
    surface: 'platform',
  },
  {
    id: 'room-02-lower-rest-platform',
    x: LOWER_REST_X,
    y: LOWER_REST_Y,
    width: LOWER_REST_WIDTH,
    height: 32,
    surface: 'platform',
    purpose: 'SAFE LANDING · RESET BEFORE THE NEXT CLIMB',
  },
  {
    id: 'room-02-second-wall-jump-left',
    x: SECOND_SHAFT_LEFT_X,
    y: SECOND_SHAFT_TOP_Y,
    width: 32,
    height: SECOND_SHAFT_HEIGHT,
    surface: 'wall',
    purpose: 'PILOT · CLIMB THE SECOND WALL-JUMP SHAFT',
  },
  {
    id: 'room-02-second-wall-jump-right',
    x: SECOND_SHAFT_RIGHT_X,
    y: SECOND_SHAFT_TOP_Y,
    width: 32,
    height: SECOND_SHAFT_HEIGHT,
    surface: 'wall',
  },
  {
    id: 'room-02-second-shaft-landing',
    x: SECOND_SHAFT_LANDING_X,
    y: SECOND_SHAFT_TOP_Y,
    width: SECOND_SHAFT_LANDING_WIDTH,
    height: 32,
    surface: 'platform',
  },
  {
    id: 'room-02-spike-jump-platform',
    x: 3_232,
    y: 448,
    width: 64,
    height: 32,
    surface: 'platform',
    purpose: 'PILOT · JUMP TO THE SMALL PLATFORM OVER THE SPIKES',
  },
  {
    id: 'room-02-exit-platform',
    x: EXIT_PLATFORM_X,
    y: TUTORIAL_ROOM_02_START_Y,
    width: TUTORIAL_ROOM_WIDTH - EXIT_PLATFORM_X,
    height: 32,
    surface: 'ground',
    purpose: 'BOTH CREW MEMBERS · CROSS THE ROPE OPENING TO THE EXIT',
  },
] as const;

export const TUTORIAL_ROOM_02_BREAKABLE_FLOOR = {
  id: 'room-02-cracked-floor',
  x: TUTORIAL_ROOM_02_HATCH_X,
  y: TUTORIAL_ROOM_02_START_Y,
  width: TUTORIAL_ROOM_02_HATCH_WIDTH,
  height: 32,
} as const;

export const TUTORIAL_ROOM_02_PRESSURE_PLATE: PressurePlateData = {
  id: 'room-02-weight-plate',
  x: 1_600,
  y: TUTORIAL_ROOM_02_PIT_FLOOR_Y - 12,
  width: 128,
  height: 12,
  channel: 'tutorial-room-02-bridge-door',
};

export const TUTORIAL_ROOM_02_WEIGHT: PushableBlockData = {
  id: 'room-02-pressure-weight',
  x: 1_280,
  y: TUTORIAL_ROOM_02_PIT_FLOOR_Y - 80,
  width: 80,
  height: 80,
  channel: 'tutorial-room-02-bridge-door',
  requiredArchetype: 'brute',
  maxPushX: 1_648,
  pushSpeed: 220,
  purpose: 'BRUTE · HOLD F AND PUSH ONTO THE PRESSURE PLATE',
};

export const TUTORIAL_ROOM_02_GATE: GateData = {
  id: 'room-02-bridge-door',
  x: TUTORIAL_ROOM_02_GATE_X,
  y: TUTORIAL_ROOM_02_GATE_TOP_Y,
  width: TUTORIAL_ROOM_02_GATE_WIDTH,
  height: TUTORIAL_ROOM_02_GATE_HEIGHT,
  channel: 'tutorial-room-02-bridge-door',
};

export const TUTORIAL_ROOM_02_EXIT = {
  x: 3_616,
  y: 488,
  width: 176,
  height: 152,
} as const;
