import Phaser from 'phaser';

import type { PlayerCharacter } from '../entities/PlayerCharacter';
import type { PushableBlockData } from '../levels/LevelSchema';

const CONTACT_TOLERANCE_PX = 16;
const RAGDOLL_ROLL_SPEED = 190;
const RAGDOLL_SPIN_SPEED = 300;

type GripSide = 'left' | 'right';

export interface PushableBlockOptions {
  readonly horizontalLimits?: { readonly minX: number; readonly maxX: number };
  readonly ragdollOnDrop?: boolean;
}

export class PushableBlock {
  public readonly physicsObject: Phaser.GameObjects.Rectangle;

  private readonly body: Phaser.Physics.Arcade.Body;
  private readonly statusText: Phaser.GameObjects.Text;
  private readonly minPushX: number;
  private readonly maxPushX: number;
  private readonly ragdollOnDrop: boolean;
  private grippedCharacterId: string | null = null;
  private gripSide: GripSide | null = null;
  private falling = false;
  private ragdollReleased = false;

  public constructor(
    scene: Phaser.Scene,
    public readonly data: PushableBlockData,
    options: PushableBlockOptions = {},
  ) {
    this.minPushX = options.horizontalLimits?.minX ?? data.x;
    this.maxPushX = options.horizontalLimits?.maxX ?? data.maxPushX;
    this.ragdollOnDrop = options.ragdollOnDrop ?? false;
    const isCounterweight = data.id === 'tutorial-pulley-counterweight';
    this.physicsObject = scene.add
      .rectangle(
        data.x + data.width / 2,
        data.y + data.height / 2,
        data.width,
        data.height,
        isCounterweight ? 0x8a5a22 : 0x64748b,
      )
      .setStrokeStyle(3, isCounterweight ? 0xfbbf24 : 0xe2e8f0)
      .setDepth(4);
    scene.physics.add.existing(this.physicsObject);

    if (!(this.physicsObject.body instanceof Phaser.Physics.Arcade.Body)) {
      throw new TypeError('PushableBlock requires a dynamic Arcade body');
    }
    this.body = this.physicsObject.body;
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.pushable = false;
    this.body.setMaxVelocity(data.pushSpeed, 0);

    this.statusText = scene.add
      .text(
        data.x + data.width / 2,
        data.y + data.height / 2,
        isCounterweight ? 'WEIGHT · HELD' : 'LOCKED',
        {
          color: '#f8fafc',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
        },
      )
      .setOrigin(0.5)
      .setDepth(6);
  }

  public prepareStep(
    signalActive: boolean,
    activeCharacter: PlayerCharacter,
    moveX: number,
    primaryAbilityHeld: boolean,
  ): void {
    const canGrip =
      !this.falling &&
      signalActive &&
      activeCharacter.getArchetype() === this.data.requiredArchetype &&
      activeCharacter.getContacts().grounded &&
      primaryAbilityHeld;

    if (!canGrip) {
      this.releaseGrip();
    } else if (this.grippedCharacterId === null) {
      const gripSide = this.findGripSide(activeCharacter);
      if (gripSide !== null) {
        this.grippedCharacterId = activeCharacter.id;
        this.gripSide = gripSide;
      }
    } else if (
      this.grippedCharacterId !== activeCharacter.id ||
      !this.isStillAttached(activeCharacter)
    ) {
      this.releaseGrip();
    }

    const gripped = this.grippedCharacterId !== null;
    let blockVelocityX =
      this.ragdollReleased && !gripped ? this.body.velocity.x : 0;
    if (gripped && moveX !== 0) {
      const characterVelocityX = activeCharacter.getDebugState().velocity.x;
      blockVelocityX = Phaser.Math.Clamp(
        characterVelocityX,
        -this.data.pushSpeed,
        this.data.pushSpeed,
      );

      if (
        (blockVelocityX < 0 && this.getLeft() <= this.minPushX) ||
        (blockVelocityX > 0 && this.getLeft() >= this.maxPushX)
      ) {
        blockVelocityX = 0;
      }
    }

    this.body.setVelocityX(blockVelocityX);
    if (this.ragdollReleased && gripped) {
      this.body.setAngularVelocity(0);
      this.physicsObject.setAngle(0);
    }

    this.physicsObject.setFillStyle(
      gripped
        ? 0xfacc15
        : signalActive
          ? 0xf97316
          : this.data.id === 'tutorial-pulley-counterweight'
            ? 0x8a5a22
            : 0x64748b,
    );
    this.statusText.setText(
      gripped
        ? 'GRIPPED ↔'
        : signalActive
          ? 'HOLD F'
          : this.data.id === 'tutorial-pulley-counterweight'
            ? 'WEIGHT · HELD'
            : 'LOCKED',
    );
  }

  public canStartGrip(
    signalActive: boolean,
    character: PlayerCharacter,
  ): boolean {
    return (
      !this.falling &&
      signalActive &&
      character.getArchetype() === this.data.requiredArchetype &&
      character.getContacts().grounded &&
      this.findGripSide(character) !== null
    );
  }

  public getGripDirection(characterId: string): -1 | 0 | 1 {
    if (this.grippedCharacterId !== characterId || this.gripSide === null) {
      return 0;
    }
    return this.gripSide === 'left' ? 1 : -1;
  }

  public completeStep(): void {
    if (this.falling && this.body.blocked.down) {
      if (this.ragdollReleased) {
        this.falling = false;
      } else {
        this.stopFalling();
      }
    }
    if (this.ragdollReleased && this.body.blocked.left) {
      this.rollAwayFromDirection(1);
    } else if (this.ragdollReleased && this.body.blocked.right) {
      this.rollAwayFromDirection(-1);
    }
    if (this.getLeft() < this.minPushX) {
      this.body.reset(this.minPushX + this.data.width / 2, this.body.center.y);
      this.body.setVelocity(0, 0);
    }
    if (this.getLeft() > this.maxPushX) {
      this.body.reset(this.maxPushX + this.data.width / 2, this.body.center.y);
      this.body.setVelocity(0, 0);
    }
    this.statusText.setPosition(this.physicsObject.x, this.physicsObject.y);
  }

  public reset(): void {
    this.stopFalling();
    this.body.reset(
      this.data.x + this.data.width / 2,
      this.data.y + this.data.height / 2,
    );
    this.physicsObject.setAngle(0);
    this.body.setVelocity(0, 0);
    this.physicsObject.setFillStyle(
      this.data.id === 'tutorial-pulley-counterweight' ? 0x8a5a22 : 0x64748b,
    );
    this.statusText.setPosition(this.physicsObject.x, this.physicsObject.y);
    this.statusText.setText(
      this.data.id === 'tutorial-pulley-counterweight'
        ? 'WEIGHT · HELD'
        : 'LOCKED',
    );
    this.releaseGrip();
  }

  public drop(): void {
    this.falling = true;
    this.ragdollReleased = this.ragdollOnDrop;
    this.body.setVelocityX(0);
    this.body.setImmovable(false).setAllowGravity(true);
    this.body.setMaxVelocity(this.data.pushSpeed, 1_000);
    if (this.ragdollReleased) {
      this.body
        .setMass(8)
        .setBounce(0.08, 0.12)
        .setDragX(220)
        .setAngularDrag(180)
        .setAngularVelocity(160);
      this.body.pushable = true;
    }
  }

  public reactToRagdollCollision(obstacleCenterX: number): void {
    if (!this.ragdollReleased || this.grippedCharacterId !== null) return;
    const awayFromObstacle = Math.sign(this.physicsObject.x - obstacleCenterX);
    const direction = awayFromObstacle || Math.sign(this.body.velocity.x);
    this.rollAwayFromDirection(direction < 0 ? -1 : 1);
  }

  private stopFalling(): void {
    this.falling = false;
    this.ragdollReleased = false;
    this.body.setImmovable(true).setAllowGravity(false).setVelocityY(0);
    this.body.setMaxVelocity(this.data.pushSpeed, 0);
    this.body
      .setMass(1)
      .setBounce(0, 0)
      .setDrag(0, 0)
      .setAngularDrag(0)
      .setAngularVelocity(0);
    this.body.pushable = false;
    this.physicsObject.setAngle(0);
  }

  private rollAwayFromDirection(direction: -1 | 1): void {
    this.body.setVelocityX(direction * RAGDOLL_ROLL_SPEED);
    this.body.setAngularVelocity(direction * RAGDOLL_SPIN_SPEED);
  }

  private getLeft(): number {
    return this.body.left;
  }

  private findGripSide(character: PlayerCharacter): GripSide | null {
    const characterBounds = character.physicsObject.getBounds();
    const blockBounds = this.physicsObject.getBounds();
    const overlapsVertically =
      characterBounds.bottom > blockBounds.top &&
      characterBounds.top < blockBounds.bottom;
    if (!overlapsVertically) {
      return null;
    }

    const reachesLeftSide =
      characterBounds.right >= blockBounds.left - CONTACT_TOLERANCE_PX &&
      characterBounds.right <= blockBounds.left + CONTACT_TOLERANCE_PX;
    if (reachesLeftSide) {
      return 'left';
    }

    const reachesRightSide =
      characterBounds.left >= blockBounds.right - CONTACT_TOLERANCE_PX &&
      characterBounds.left <= blockBounds.right + CONTACT_TOLERANCE_PX;
    return reachesRightSide ? 'right' : null;
  }

  private isStillAttached(character: PlayerCharacter): boolean {
    return this.findGripSide(character) === this.gripSide;
  }

  private releaseGrip(): void {
    this.grippedCharacterId = null;
    this.gripSide = null;
  }
}
