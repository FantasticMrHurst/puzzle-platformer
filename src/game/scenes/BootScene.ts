import Phaser from 'phaser';

import { TinkererCompanion } from '../../entities/TinkererCompanion';
import { CHARACTER_ART } from '../../rendering/CharacterArt';
import { TinkererArt } from '../../rendering/TinkererArt';
import {
  TUTORIAL_LAB_ID,
  TUTORIAL_CAMERA_LOOK_ABOVE_PX,
  TUTORIAL_ROOM_03_HANDOFF_Y,
  TUTORIAL_ROOM_03_LAB_OFFSET_X,
  TUTORIAL_ROOM_03_LAB_OFFSET_Y,
  TUTORIAL_ROOM_02_1_WIDTH,
  TUTORIAL_ROOM_HEIGHT,
} from '../../levels/tutorialLab';

export class BootScene extends Phaser.Scene {
  public constructor() {
    super('boot');
  }

  public preload(): void {
    const params = new URLSearchParams(window.location.search);
    for (const [id, art] of Object.entries(CHARACTER_ART)) {
      if (
        id === 'pilot' ||
        (id === 'brute' && params.get('level') === TUTORIAL_LAB_ID) ||
        params.get(art.previewFlag) === '1'
      ) {
        this.load.atlas(art.textureKey, art.textureUrl, art.atlasUrl);
      }
    }
    TinkererArt.preload(this);
    TinkererCompanion.preload(this);
  }

  public create(): void {
    const params = new URLSearchParams(window.location.search);
    if (
      import.meta.env.MODE === 'test' &&
      params.get('level') === TUTORIAL_LAB_ID &&
      params.get('testHandoff') === '0-3'
    ) {
      this.scene.start('test-room', {
        tutorialRoom03: true,
        offsetX: TUTORIAL_ROOM_03_LAB_OFFSET_X,
        offsetY: TUTORIAL_ROOM_03_LAB_OFFSET_Y,
        entryY: TUTORIAL_ROOM_03_HANDOFF_Y,
        worldHeight: TUTORIAL_ROOM_HEIGHT,
        cameraScrollX:
          TUTORIAL_ROOM_03_LAB_OFFSET_X +
          Math.max(0, TUTORIAL_ROOM_02_1_WIDTH - this.cameras.main.width),
        cameraScrollY:
          TUTORIAL_ROOM_03_HANDOFF_Y -
          this.cameras.main.height / 2 -
          TUTORIAL_CAMERA_LOOK_ABOVE_PX,
        cameraOverview: params.get('testOverview') === '1',
      });
      return;
    }

    this.scene.start(
      params.get('level') === 'tutorial-lab' ? 'tutorial-lab' : 'test-room',
    );
  }
}
