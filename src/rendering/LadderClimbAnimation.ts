import type Phaser from 'phaser';

import climbAtlas from '../assets/sprites/ladder/crew_climb.png';
import { RUNG_SPACING_PX } from './RopeLadderArt';

export type ClimbingCharacter = 'pilot' | 'brute' | 'tinkerer';

export const LADDER_CLIMB_TEXTURE = 'crew-ladder-climb';
const FRAME_COUNT = 4;
// Let the reach and weight transfer read clearly at the existing climb speed.
const CYCLE_PX = 3 * RUNG_SPACING_PX;
const FIRST_FRAME: Record<ClimbingCharacter, number> = {
  pilot: 0,
  brute: FRAME_COUNT,
  tinkerer: 2 * FRAME_COUNT,
};

export class LadderClimbAnimation {
  private distance = 0;

  public static preload(scene: Phaser.Scene): void {
    scene.load.spritesheet(LADDER_CLIMB_TEXTURE, climbAtlas, {
      frameWidth: 96,
      frameHeight: 112,
    });
  }

  public constructor(private readonly character: ClimbingCharacter) {}

  public update(travelY: number | undefined): number | undefined {
    if (travelY === undefined) {
      this.distance = 0;
      return undefined;
    }
    // World Y increases downwards, so descent runs the same cycle in reverse.
    this.distance =
      (((this.distance - travelY) % CYCLE_PX) + CYCLE_PX) % CYCLE_PX;
    return (
      FIRST_FRAME[this.character] +
      Math.floor((this.distance / CYCLE_PX) * FRAME_COUNT)
    );
  }
}
