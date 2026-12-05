import type Phaser from 'phaser';

export const PLATFORM_CAMERA_LOOK_ABOVE_PX = 64;
const FOLLOW_LERP = 0.12;
const FALL_LOOK_DOWN_PX = 72;
const LEDGE_LOOK_DOWN_PX = 172;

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
  camera.startFollow(target, true, FOLLOW_LERP, FOLLOW_LERP, 0, offsetY);
}
