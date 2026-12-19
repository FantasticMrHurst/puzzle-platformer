import Phaser from 'phaser';

import { gameConfig } from './config';
import { HUB_ID } from '../levels/LevelIds';
import { BootScene } from './scenes/BootScene';
import { TestRoomScene } from './scenes/TestRoomScene';
import { TutorialLabScene } from './scenes/TutorialLabScene';

export function runTutorialLab(
  onReady?: (
    start: (twoPlayers: boolean) => void,
    playWreckMusic: () => void,
  ) => void,
): () => void {
  const game = new Phaser.Game({
    ...gameConfig,
    callbacks: {
      preBoot: (game) => {
        if (onReady) {
          game.registry.set('fromTitle', true);
          game.events.once('tutorial-ready', onReady);
        }
      },
    },
    scene: [
      BootScene,
      TutorialLabScene,
      TestRoomScene,
      new TestRoomScene(HUB_ID),
    ],
  });
  return () => game.destroy(true);
}
