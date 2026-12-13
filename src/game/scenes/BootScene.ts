import Phaser from 'phaser';

import { TinkererCompanion } from '../../entities/TinkererCompanion';
import { getCharacterDefinition } from '../../entities/CharacterCatalog';
import { PLATFORM_CAMERA_LOOK_ABOVE_PX } from '../PlatformCamera';
import { CHARACTER_ART } from '../../rendering/CharacterArt';
import { TinkererArt } from '../../rendering/TinkererArt';
import { LadderClimbAnimation } from '../../rendering/LadderClimbAnimation';
import {
  TUTORIAL_LAB_ID,
  TUTORIAL_ROOM_03_HANDOFF_Y,
  TUTORIAL_ROOM_03_LAB_OFFSET_X,
  TUTORIAL_ROOM_03_LAB_OFFSET_Y,
  TUTORIAL_ROOM_02_1_WIDTH,
  TUTORIAL_ROOM_HEIGHT,
  TUTORIAL_ROOMS,
} from '../../levels/tutorialLab';
import { TUTORIAL_ROOM_021_START_Y } from '../../levels/tutorialRoom021';
import { HUB_ID } from '../../levels/LevelIds';

export class BootScene extends Phaser.Scene {
  public constructor() {
    super('boot');
  }

  public preload(): void {
    const params = new URLSearchParams(window.location.search);
    const level = params.get('level');
    for (const [id, art] of Object.entries(CHARACTER_ART)) {
      if (
        id === 'pilot' ||
        (id === 'brute' && (level === TUTORIAL_LAB_ID || level === HUB_ID)) ||
        params.get(art.previewFlag) === '1'
      ) {
        this.load.atlas(art.textureKey, art.textureUrl, art.atlasUrl);
      }
    }
    TinkererArt.preload(this);
    LadderClimbAnimation.preload(this);
    TinkererCompanion.preload(this);
  }

  public create(): void {
    const params = new URLSearchParams(window.location.search);
    if (
      params.get('level') === HUB_ID ||
      (params.get('level') === TUTORIAL_LAB_ID &&
        params.get('startRoom') === HUB_ID)
    ) {
      this.scene.start(HUB_ID);
      return;
    }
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
          PLATFORM_CAMERA_LOOK_ABOVE_PX,
        cameraOverview: params.get('testOverview') === '1',
      });
      return;
    }

    if (
      import.meta.env.MODE !== 'production' &&
      params.get('level') === TUTORIAL_LAB_ID &&
      params.get('startRoom') === '0-2.1'
    ) {
      this.scene.start('test-room', {
        tutorialRoom03: true,
        tutorialRoom021Start: true,
        offsetX: TUTORIAL_ROOM_03_LAB_OFFSET_X,
        worldOffsetX: TUTORIAL_ROOMS[2]!.x,
        offsetY: TUTORIAL_ROOM_03_LAB_OFFSET_Y,
        worldHeight: TUTORIAL_ROOM_HEIGHT,
        cameraScrollX: TUTORIAL_ROOMS[2]!.x,
        cameraScrollY:
          TUTORIAL_ROOM_021_START_Y -
          getCharacterDefinition('pilot').height / 2 -
          this.cameras.main.height / 2 -
          PLATFORM_CAMERA_LOOK_ABOVE_PX,
      });
      return;
    }

    this.scene.start(
      params.get('level') === 'tutorial-lab' ? 'tutorial-lab' : 'test-room',
    );
  }
}
