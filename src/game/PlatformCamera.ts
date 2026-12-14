import type Phaser from 'phaser';
import { GAMEPLAY_STEP_SECONDS, MAX_CATCH_UP_STEPS } from './FixedStepClock';

export const PLATFORM_CAMERA_LOOK_ABOVE_PX = 64;
const FOLLOW_LERP_AT_60_FPS = 0.12;
const FALL_LOOK_DOWN_PX = 72;
const LEDGE_LOOK_DOWN_PX = 172;

// Phaser applies follow once per render. Compound the original easing over the
// elapsed time, capped at the same catch-up window as the simulation.
export function getPlatformCameraLerp(deltaMs: number): number {
  const elapsed = Math.min(
    Math.max(deltaMs / 1000, 0),
    GAMEPLAY_STEP_SECONDS * MAX_CATCH_UP_STEPS,
  );
  return 1 - (1 - FOLLOW_LERP_AT_60_FPS) ** (elapsed * 60);
}

export function getPlatformCameraOffsetY(
  fallSpeed: number,
  ledgePreview = 0,
): number {
  const fallPreview = Math.max(0, Math.min(1, (fallSpeed - 180) / 560));
  return (
    PLATFORM_CAMERA_LOOK_ABOVE_PX -
    Math.max(LEDGE_LOOK_DOWN_PX * ledgePreview, FALL_LOOK_DOWN_PX * fallPreview)
  );
}

export function startPlatformCameraFollow(
  camera: Phaser.Cameras.Scene2D.Camera,
  target: Phaser.GameObjects.Components.Transform,
  offsetY = PLATFORM_CAMERA_LOOK_ABOVE_PX,
): void {
  camera.setDeadzone();
  camera.startFollow(
    target,
    true,
    FOLLOW_LERP_AT_60_FPS,
    FOLLOW_LERP_AT_60_FPS,
    0,
    offsetY,
  );
}
