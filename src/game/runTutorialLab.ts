import Phaser from 'phaser';

import { gameConfig } from './config';
import { HUB_ID } from '../levels/LevelIds';
import { BootScene } from './scenes/BootScene';
import { TestRoomScene } from './scenes/TestRoomScene';
import { TutorialLabScene } from './scenes/TutorialLabScene';

export function runTutorialLab(): () => void {
  const game = new Phaser.Game({
    ...gameConfig,
    scene: [
      BootScene,
      TutorialLabScene,
      TestRoomScene,
      new TestRoomScene(HUB_ID),
    ],
  });
  return () => game.destroy(true);
}
