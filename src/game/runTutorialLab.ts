import Phaser from 'phaser';

import { gameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { TestRoomScene } from './scenes/TestRoomScene';
import { TutorialLabScene } from './scenes/TutorialLabScene';

export function runTutorialLab(): () => void {
  const game = new Phaser.Game({
    ...gameConfig,
    scene: [BootScene, TutorialLabScene, TestRoomScene],
  });
  return () => game.destroy(true);
}
