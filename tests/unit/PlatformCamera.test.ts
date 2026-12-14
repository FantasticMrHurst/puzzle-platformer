import { describe, expect, it } from 'vitest';

import { getPlatformCameraLerp } from '../../src/game/PlatformCamera';
import {
  GAMEPLAY_STEP_SECONDS,
  MAX_CATCH_UP_STEPS,
} from '../../src/game/FixedStepClock';

describe('platform camera smoothing', () => {
  it('preserves the 60 Hz response across different render rates', () => {
    for (const fps of [15, 30, 60, 120]) {
      const remaining = 1 - getPlatformCameraLerp(1000 / fps);
      expect(remaining ** (fps / 15)).toBeCloseTo(0.88 ** 4, 10);
    }
  });

  it('limits long frames to the simulation catch-up window', () => {
    const maxMs = 1000 * GAMEPLAY_STEP_SECONDS * MAX_CATCH_UP_STEPS;
    expect(getPlatformCameraLerp(0)).toBe(0);
    expect(getPlatformCameraLerp(1000)).toBeCloseTo(
      getPlatformCameraLerp(maxMs),
      10,
    );
    expect(getPlatformCameraLerp(1000)).toBeLessThan(1);
  });
});
