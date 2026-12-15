import type { MovementDebugSnapshot } from '../debug/MovementDebugSnapshot';

interface PuzzlePlatformerTestState {
  readonly carryingPlug?: boolean;
  readonly plugPowered?: boolean;
  readonly scene: string;
  readonly debugOverlayVisible: boolean;
  readonly activeCharacterId: string;
  readonly roomComplete: boolean;
  readonly exit: {
    readonly arrivedCount: number;
    readonly requiredCount: number;
  };
  readonly roster: readonly {
    readonly id: string;
    readonly active: boolean;
    readonly position: { readonly x: number; readonly y: number };
  }[];
  readonly movement: MovementDebugSnapshot;
  readonly tutorial?: {
    readonly partnerId?: string;
    readonly splitProgress?: number;
    readonly roomId: string;
    readonly transitioning: boolean;
    readonly cameraScrollX: number;
    readonly cameraScrollY: number;
    readonly ladderDeployed: boolean;
    readonly bruteCollected?: boolean;
    readonly doorOpen?: boolean;
    readonly weightOnPlate?: boolean;
    readonly cameraBounds: { readonly x: number; readonly width: number };
    readonly sectionId?: string;
    readonly fallStarted?: boolean;
    readonly landed?: boolean;
    readonly worldHeight?: number;
    readonly landingWalls?: readonly {
      readonly id: string;
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
    }[];
    readonly corridorGeometry?: readonly {
      readonly id: string;
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
    }[];
  };
}

declare global {
  interface Window {
    __PUZZLE_PLATFORMER_TEST__?: PuzzlePlatformerTestState;
  }
}

const TEST_PROBE_ENABLED = import.meta.env.MODE === 'test';

export function publishTestState(state: PuzzlePlatformerTestState): void {
  if (TEST_PROBE_ENABLED) {
    window.__PUZZLE_PLATFORMER_TEST__ = state;
  }
}
