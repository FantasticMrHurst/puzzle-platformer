import Phaser from 'phaser';

import { TinkererCompanion } from '../../entities/TinkererCompanion';
import { CHARACTER_ART } from '../../rendering/CharacterArt';
import { TinkererArt } from '../../rendering/TinkererArt';
import { TUTORIAL_LAB_ID } from '../../levels/tutorialLab';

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
    this.scene.start(
      params.get('level') === 'tutorial-lab' ? 'tutorial-lab' : 'test-room',
    );
  }
}
