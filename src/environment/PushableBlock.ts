import { InteractionPrompt } from '../rendering/InteractionPrompt';
import Phaser from 'phaser';

import type { PlayerCharacter } from '../entities/PlayerCharacter';
import type { PushableBlockData } from '../levels/LevelSchema';

const CONTACT_TOLERANCE_PX = 16;
const BRUTE_PUSH_SPEED = 132;
const BRUTE_PULL_SPEED = 96;

type GripSide = 'left' | 'right';

export interface PushableBlockOptions {
  readonly horizontalLimits?: { readonly minX: number; readonly maxX: number };
}

interface GripMovement {
  readonly characterBody: Phaser.Physics.Arcade.Body;
  readonly characterStartX: number;
  readonly blockStartX: number;
  readonly requestedDeltaX: number;
}

export class PushableBlock {
  public readonly physicsObject: Phaser.GameObjects.Rectangle;

  private readonly body: Phaser.Physics.Arcade.Body;
  private gripHint?: InteractionPrompt;
  private readonly statusText: Phaser.GameObjects.Text;
  private readonly minPushX: number;
  private readonly maxPushX: number;
  private readonly isCounterweight: boolean;
  private grip: {
    readonly characterId: string;
    readonly side: GripSide;
  } | null = null;
  private gripMovement?: GripMovement;
  private released = false;
  private falling = false;

  public constructor(
    scene: Phaser.Scene,
    public readonly data: PushableBlockData,
    options: PushableBlockOptions = {},
  ) {
    this.minPushX = options.horizontalLimits?.minX ?? data.x;
    this.maxPushX = options.horizontalLimits?.maxX ?? data.maxPushX;
    this.isCounterweight = data.id === 'tutorial-pulley-counterweight';
    this.physicsObject = scene.add
      .rectangle(
        data.x + data.width / 2,
        data.y + data.height / 2,
        data.width,
        data.height,
        this.isCounterweight ? 0x8a5a22 : 0x64748b,
      )
      .setStrokeStyle(3, this.isCounterweight ? 0xfbbf24 : 0xe2e8f0)
      .setDepth(4);
    scene.physics.add.existing(this.physicsObject);

    if (!(this.physicsObject.body instanceof Phaser.Physics.Arcade.Body)) {
      throw new TypeError('PushableBlock requires a dynamic Arcade body');
    }
    this.body = this.physicsObject.body;
    this.body.setAllowGravity(false).setImmovable(true);
    this.body.pushable = false;
    this.body.setMaxVelocity(data.pushSpeed, 1_000);

    this.statusText = scene.add
      .text(
        data.x + data.width / 2,
        data.y + data.height / 2,
        this.isCounterweight ? 'WEIGHT · HELD' : 'LOCKED',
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

  public hideBlockout(): void {
    this.physicsObject.setVisible(false);
    this.statusText.setVisible(false);
    this.gripHint = new InteractionPrompt(this.physicsObject.scene);
  }

  public prepareStep(
    signalActive: boolean,
    activeCharacter: PlayerCharacter,
    primaryAbilityHeld: boolean,
    deltaSeconds: number,
  ): void {
    const characterBody = activeCharacter.physicsObject.body;
    if (
      !primaryAbilityHeld ||
      !signalActive ||
      activeCharacter.getArchetype() !== this.data.requiredArchetype ||
      !(characterBody instanceof Phaser.Physics.Arcade.Body)
    ) {
      this.grip = null;
    } else if (this.grip?.characterId !== activeCharacter.id) {
      const side = this.getAvailableGripSide(activeCharacter);
      this.grip =
        side === null ? null : { characterId: activeCharacter.id, side };
    }

    this.gripMovement = undefined;
    this.body
      .setImmovable(!this.falling && this.grip === null)
      .setAllowGravity(this.released && (this.falling || this.grip !== null));
    this.body.setVelocityX(0);
    if (
      this.grip !== null &&
      characterBody instanceof Phaser.Physics.Arcade.Body
    ) {
      const directionTowardBlock = this.grip.side === 'left' ? 1 : -1;
      const pulling = characterBody.velocity.x * directionTowardBlock < 0;
      const speed =
        activeCharacter.getArchetype() === 'brute'
          ? Math.min(
              this.data.pushSpeed,
              pulling ? BRUTE_PULL_SPEED : BRUTE_PUSH_SPEED,
            )
          : this.data.pushSpeed;
      const requestedDeltaX = Phaser.Math.Clamp(
        Phaser.Math.Clamp(characterBody.velocity.x, -speed, speed) *
          deltaSeconds,
        Math.min(0, this.minPushX - this.body.left),
        Math.max(0, this.maxPushX - this.body.left),
      );
      const velocityX = requestedDeltaX / deltaSeconds;
      this.gripMovement = {
        characterBody,
        characterStartX: characterBody.x,
        blockStartX: this.body.x,
        requestedDeltaX,
      };
      this.body.setVelocityX(velocityX);
      characterBody.setVelocityX(velocityX);
      characterBody.setVelocityY(Math.max(0, characterBody.velocity.y));
    }

    if (this.gripHint) {
      if (this.grip || this.canStartGrip(signalActive, activeCharacter)) {
        this.gripHint.show(
          this.physicsObject.x,
          this.physicsObject.y - this.data.height / 2 - 22,
          'grip',
          this.grip ? 'MOVE ↔' : 'HOLD',
        );
      } else this.gripHint.hide();
    }
    this.updatePresentation(signalActive);
  }

  public canStartGrip(
    signalActive: boolean,
    character: PlayerCharacter,
  ): boolean {
    return (
      signalActive &&
      character.getArchetype() === this.data.requiredArchetype &&
      this.getAvailableGripSide(character) !== null
    );
  }

  public getGripDirection(characterId: string): -1 | 0 | 1 {
    if (this.grip?.characterId !== characterId) return 0;
    return this.grip.side === 'left' ? 1 : -1;
  }

  public canCollideWithCharacters(): boolean {
    return !this.falling;
  }

  public isFalling(): boolean {
    return this.falling;
  }

  public completeStep(): void {
    const movement = this.gripMovement;
    if (movement !== undefined) {
      // Both bodies use the shorter travel when either hits an obstacle.
      const { characterBody, characterStartX, blockStartX, requestedDeltaX } =
        movement;
      const direction = Math.sign(requestedDeltaX);
      const distance = Math.max(
        0,
        Math.min(
          Math.abs(requestedDeltaX),
          (characterBody.x - characterStartX) * direction,
          (this.body.x - blockStartX) * direction,
        ),
      );
      const deltaX = distance * direction;
      const stopped = distance < Math.abs(requestedDeltaX) - 0.001;
      syncBodyX(characterBody, characterStartX + deltaX, stopped);
      syncBodyX(this.body, blockStartX + deltaX, stopped);
    }
    this.falling =
      this.body.allowGravity &&
      !this.body.blocked.down &&
      !this.body.touching.down;
    this.statusText.setPosition(this.physicsObject.x, this.physicsObject.y);
  }

  public reset(): void {
    this.gripHint?.hide();
    this.grip = null;
    this.gripMovement = undefined;
    this.released = false;
    this.falling = false;
    this.body.setAllowGravity(false).setImmovable(true);
    this.body.reset(
      this.data.x + this.data.width / 2,
      this.data.y + this.data.height / 2,
    );
    this.statusText.setPosition(this.physicsObject.x, this.physicsObject.y);
    this.updatePresentation(false);
  }

  public drop(): void {
    if (this.released) return;
    this.released = true;
    this.falling = true;
    this.body.setVelocity(0, 0).setImmovable(false).setAllowGravity(true);
  }

  private getAvailableGripSide(character: PlayerCharacter): GripSide | null {
    if (this.falling || !character.getContacts().grounded) return null;
    const characterBounds = character.physicsObject.getBounds();
    const blockBounds = this.physicsObject.getBounds();
    if (
      characterBounds.bottom <= blockBounds.top ||
      characterBounds.top >= blockBounds.bottom
    ) {
      return null;
    }
    if (
      Math.abs(characterBounds.right - blockBounds.left) <= CONTACT_TOLERANCE_PX
    ) {
      return 'left';
    }
    return Math.abs(characterBounds.left - blockBounds.right) <=
      CONTACT_TOLERANCE_PX
      ? 'right'
      : null;
  }

  private updatePresentation(signalActive: boolean): void {
    const gripped = this.grip !== null;
    this.physicsObject.setFillStyle(
      gripped
        ? 0xfacc15
        : signalActive
          ? 0xf97316
          : this.isCounterweight
            ? 0x8a5a22
            : 0x64748b,
    );
    this.statusText.setText(
      gripped
        ? 'GRIPPED ↔'
        : signalActive
          ? 'HOLD F'
          : this.isCounterweight
            ? 'WEIGHT · HELD'
            : 'LOCKED',
    );
  }
}

function syncBodyX(
  body: Phaser.Physics.Arcade.Body,
  x: number,
  stopped: boolean,
): void {
  const correction = x - body.x;
  body.x = x;
  body.updateCenter();
  if (body.gameObject instanceof Phaser.GameObjects.Rectangle) {
    body.gameObject.x += correction;
  }
  if (stopped) body.setVelocityX(0);
}
