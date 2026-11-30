import Phaser from 'phaser';

import { gameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { TestRoomScene } from './scenes/TestRoomScene';

export function runTestRoom(): () => void {
  const game = new Phaser.Game({
    ...gameConfig,
    scene: [BootScene, TestRoomScene],
  });
  return () => game.destroy(true);
}
