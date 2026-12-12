import Phaser from 'phaser';

import type {
  PlayerCharacter,
  LadderMotion,
} from '../entities/PlayerCharacter';
import {
  NEUTRAL_PLAYER_INTENT,
  type PlayerIntent,
} from '../input/PlayerIntent';
import type { LevelData } from '../levels/LevelSchema';
import type { Position } from '../rendering/interpolatePosition';
import {
  ROPE_DEPLOY_SECONDS,
  RopeLadderArt,
  type RopeEnd,
} from '../rendering/RopeLadderArt';
import { findRopeLedge, type RopeBounds, type RopeLedge } from './RopeLedge';

const REACH_PX = 34;
export const DEFAULT_CLIMB_SPEED = 205;
const END_TOLERANCE_PX = 3;
const SWAY_SPRING = 34;
const SWAY_DAMPING = 7;
const MAX_SWAY_PX = 6;
const LIFT_SECONDS = 0.11;
const RELEASE_SECONDS = 0.23;
const FOLLOW_THROUGH_SECONDS = 0.34;
const READY_SECONDS = RELEASE_SECONDS + ROPE_DEPLOY_SECONDS;
const REEL_SECONDS = 0.55;
const PACK_SECONDS = 0.2;

interface Retraction {
  readonly from: RopeEnd;
  readonly direction: -1 | 1;
  readonly satchel: Position;
  age: number;
}

interface Deployment {
  readonly ledge: RopeLedge;
  readonly pilot: PlayerCharacter;
  readonly origin: Position;
  readonly anchorsPilot: boolean;
  age: number;
  retractRequested?: boolean;
  retraction?: Retraction;
}

export class RopeLadder {
  public climbSpeed = DEFAULT_CLIMB_SPEED;
  private readonly art: RopeLadderArt;
  private readonly label: Phaser.GameObjects.Text;
  private readonly climbers = new Set<string>();
  private readonly terrainBounds: readonly RopeBounds[];
  private deployment: Deployment | null = null;
  private sway = 0;
  private swaySpeed = 0;
  private topReachedHandler?: (character: PlayerCharacter) => void;
  private topReached = false;
  private lastMoveX = 0;
  private lastClimbAxis = 0;
  private suppressedMoveX = 0;
  private suppressedClimbAxis = 0;

  public constructor(
    scene: Phaser.Scene,
    private readonly level: Pick<LevelData, 'staticGeometry' | 'world'>,
    private readonly crewSize: {
      readonly width: number;
      readonly height: number;
    },
    private readonly getObstacles: () => readonly RopeBounds[],
  ) {
    this.terrainBounds = level.staticGeometry.map(
      ({ x, y, width, height }) => ({
        left: x,
        right: x + width,
        top: y,
        bottom: y + height,
      }),
    );
    this.art = new RopeLadderArt(scene);
    this.label = scene.add
      .text(0, 0, '', {
        color: '#fde68a',
        backgroundColor: '#080b16dd',
        fontSize: '13px',
        padding: { x: 4, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(6);
    this.reset();
  }

  public tryUse(character: PlayerCharacter): boolean {
    if (
      !character.hasAbility('deploy-rope') ||
      !character.getContacts().grounded
    ) {
      return false;
    }
    const actor = character.physicsObject.getBounds();
    if (this.deployment !== null) {
      const { ledge, pilot, age, retraction } = this.deployment;
      const from = this.endInReach(actor, ledge);
      if (
        character !== pilot ||
        age < READY_SECONDS ||
        retraction !== undefined ||
        this.climbers.size !== 0 ||
        from === undefined
      )
        return false;
      this.beginRetraction(this.deployment, from);
    } else {
      const ledge = this.findLedge(character);
      if (ledge === undefined) return false;
      this.deployment = {
        ledge,
        pilot: character,
        origin: { x: actor.centerX + ledge.direction * 28, y: ledge.top - 42 },
        anchorsPilot: true,
        age: 0,
      };
      this.topReached = false;
      character.setRopeEquipment(true, 'reach', ledge.direction);
    }
    return true;
  }

  public seedDeployment(character: PlayerCharacter, ledge: RopeLedge): void {
    if (!character.hasAbility('deploy-rope')) {
      throw new Error('Only a rope-equipped character can own a rope ladder');
    }
    if (this.deployment !== null) {
      throw new Error('A rope ladder is already deployed');
    }

    this.deployment = {
      ledge,
      pilot: character,
      origin: { x: ledge.x, y: ledge.top + 5 },
      anchorsPilot: false,
      age: READY_SECONDS,
    };
    this.topReached = false;
    character.setRopeEquipment(true);
  }

  public setTopReachedHandler(
    handler: (character: PlayerCharacter) => void,
  ): void {
    this.topReachedHandler = handler;
  }

  public isDeployed(): boolean {
    return this.deployment !== null;
  }

  public isCasting(character: PlayerCharacter): boolean {
    return (
      this.deployment?.pilot === character &&
      (this.deployment.anchorsPilot || this.deployment.retraction !== undefined)
    );
  }

  public filterControls(
    character: PlayerCharacter,
    intent: PlayerIntent,
    climbAxis: -1 | 0 | 1,
    actionPressed: boolean,
  ): { intent: PlayerIntent; climbAxis: -1 | 0 | 1; locked: boolean } {
    if (!character.hasAbility('deploy-rope')) {
      return { intent, climbAxis, locked: false };
    }
    const freshCommand =
      intent.jumpPressed ||
      actionPressed ||
      (intent.moveX !== 0 && intent.moveX !== this.lastMoveX) ||
      (climbAxis !== 0 && climbAxis !== this.lastClimbAxis);
    this.lastMoveX = intent.moveX;
    this.lastClimbAxis = climbAxis;
    // A held direction stays consumed after packing until the player changes it.
    if (intent.moveX !== this.suppressedMoveX) this.suppressedMoveX = 0;
    if (climbAxis !== this.suppressedClimbAxis) this.suppressedClimbAxis = 0;

    if (this.isCasting(character)) {
      if (this.deployment?.anchorsPilot && freshCommand) {
        this.deployment.retractRequested = true;
      }
      this.suppressedMoveX = intent.moveX;
      this.suppressedClimbAxis = climbAxis;
      return { intent: NEUTRAL_PLAYER_INTENT, climbAxis: 0, locked: true };
    }

    return {
      intent: this.suppressedMoveX === 0 ? intent : { ...intent, moveX: 0 },
      climbAxis: this.suppressedClimbAxis === 0 ? climbAxis : 0,
      locked: false,
    };
  }

  public prepare(
    character: PlayerCharacter,
    axis: -1 | 0 | 1,
    moveX: number,
    deltaSeconds: number,
  ): LadderMotion | undefined {
    if (
      this.deployment === null ||
      this.deployment.age < READY_SECONDS ||
      this.deployment.retraction !== undefined ||
      this.isCasting(character)
    ) {
      return undefined;
    }
    const { x, top, bottom, landingX, hasLanding } = this.deployment.ledge;
    const actor = character.physicsObject.getBounds();
    if (!this.climbers.has(character.id)) {
      if (
        axis === 1 &&
        Math.abs(actor.bottom - top) <= END_TOLERANCE_PX &&
        Math.abs(actor.centerX - landingX) <= REACH_PX
      ) {
        this.climbers.add(character.id);
        this.swaySpeed += 38;
      } else if (
        axis === -1 &&
        Math.abs(actor.centerX - x) <= REACH_PX &&
        actor.bottom > top + END_TOLERANCE_PX &&
        actor.bottom <= bottom + END_TOLERANCE_PX
      ) {
        this.climbers.add(character.id);
        this.swaySpeed += actor.centerX >= x ? 38 : -38;
      } else {
        return undefined;
      }
    }

    if (actor.bottom <= top + END_TOLERANCE_PX && axis === -1) {
      this.climbers.delete(character.id);
      this.swaySpeed += 26;
      character.placeFeetAt(landingX, top);
      if (character === this.deployment.pilot && !this.topReached) {
        this.topReached = true;
        this.topReachedHandler?.(character);
      }
      return { x: landingX, velocityY: 0 };
    }
    if (
      (hasLanding && actor.bottom >= bottom - END_TOLERANCE_PX && axis === 1) ||
      (axis === 0 && moveX !== 0)
    ) {
      this.climbers.delete(character.id);
      this.swaySpeed += moveX * 38;
      return undefined;
    }

    // Feed alternating rung loads into the visible rope only.
    if (axis !== 0) {
      this.swaySpeed += Math.sin(actor.bottom / 5) * 110 * deltaSeconds;
    }
    return {
      x,
      velocityY: Phaser.Math.Clamp(
        axis * this.climbSpeed,
        (top - actor.bottom) / deltaSeconds,
        (bottom - actor.bottom) / deltaSeconds,
      ),
    };
  }

  public advance(deltaSeconds: number): void {
    if (this.deployment === null) return;
    const { retraction, pilot } = this.deployment;
    if (retraction !== undefined) {
      const lastAge = retraction.age;
      retraction.age += deltaSeconds;
      if (retraction.age >= REEL_SECONDS + PACK_SECONDS) {
        this.clearDeployment();
        return;
      }
      if (lastAge < REEL_SECONDS && retraction.age >= REEL_SECONDS) {
        pilot.setRopeEquipment(false, 'reach', retraction.direction);
      }
    }
    const lastAge = this.deployment.age;
    this.deployment.age += deltaSeconds;
    const { ledge, age, anchorsPilot, retractRequested } = this.deployment;
    if (lastAge < FOLLOW_THROUGH_SECONDS) {
      const pose =
        age < LIFT_SECONDS
          ? 'reach'
          : age < RELEASE_SECONDS
            ? 'lift'
            : age < FOLLOW_THROUGH_SECONDS || anchorsPilot
              ? 'throw'
              : undefined;
      pilot.setRopeEquipment(age < RELEASE_SECONDS, pose, ledge.direction);
    }
    if (
      retractRequested &&
      retraction === undefined &&
      age >= READY_SECONDS &&
      this.climbers.size === 0
    ) {
      this.beginRetraction(this.deployment, 'top');
    }
    this.swaySpeed -=
      (SWAY_SPRING * this.sway + SWAY_DAMPING * this.swaySpeed) * deltaSeconds;
    this.sway = Phaser.Math.Clamp(
      this.sway + this.swaySpeed * deltaSeconds,
      -MAX_SWAY_PX,
      MAX_SWAY_PX,
    );
  }

  public render(active: PlayerCharacter): void {
    if (this.deployment === null) {
      const ledge =
        active.hasAbility('deploy-rope') && active.getContacts().grounded
          ? this.findLedge(active)
          : undefined;
      this.label.setVisible(ledge !== undefined);
      if (ledge !== undefined) {
        this.showLabel(ledge, 'F · THROW ROPE');
      }
      return;
    }

    const {
      ledge,
      age,
      origin,
      pilot,
      anchorsPilot,
      retractRequested,
      retraction,
    } = this.deployment;
    if (retraction !== undefined) {
      this.art.drawRetraction(
        ledge,
        retraction.from,
        Math.min(1, retraction.age / REEL_SECONDS),
        Math.max(0, (retraction.age - REEL_SECONDS) / PACK_SECONDS),
        this.sway,
        retraction.satchel,
      );
      this.showLabel(ledge, 'RETRACTING ROPE', retraction.from);
      return;
    }
    if (age >= RELEASE_SECONDS)
      this.art.draw(ledge, age - RELEASE_SECONDS, this.sway, origin);
    const retractEnd =
      active === pilot &&
      active.getContacts().grounded &&
      this.climbers.size === 0
        ? this.endInReach(active.physicsObject.getBounds(), ledge)
        : undefined;
    this.showLabel(
      ledge,
      age < READY_SECONDS
        ? 'UNROLLING ROPE'
        : active === pilot && anchorsPilot
          ? retractRequested
            ? 'WAITING FOR CREW TO DISMOUNT'
            : 'MOVE OR PRESS F TO RETRACT'
          : retractEnd !== undefined
            ? '↑ / ↓ · F TO RETRACT'
            : '↑ / ↓ · CLIMB',
      retractEnd,
    );
  }

  public reset(): void {
    this.lastMoveX = 0;
    this.lastClimbAxis = 0;
    this.suppressedMoveX = 0;
    this.suppressedClimbAxis = 0;
    this.clearDeployment();
  }

  private clearDeployment(): void {
    this.deployment?.pilot.setRopeEquipment(true);
    this.deployment = null;
    this.climbers.clear();
    this.topReached = false;
    this.sway = 0;
    this.swaySpeed = 0;
    this.art.clear();
    this.label.setVisible(false);
  }

  private beginRetraction(deployment: Deployment, from: RopeEnd): void {
    const { pilot, ledge } = deployment;
    const actor = pilot.physicsObject.getBounds();
    const direction =
      ledge.x === actor.centerX
        ? pilot.getFacingDirection()
        : ledge.x < actor.centerX
          ? -1
          : 1;
    deployment.retraction = {
      from,
      direction,
      age: 0,
      satchel: { x: actor.centerX - direction * 10, y: actor.bottom - 32 },
    };
    pilot.setRopeEquipment(false, 'throw', direction);
  }

  private showLabel(
    { direction, x, top, bottom }: RopeLedge,
    text: string,
    from: RopeEnd = 'top',
  ): void {
    this.label
      .setVisible(true)
      .setOrigin(direction < 0 ? 1 : 0, 0.5)
      .setPosition(x + direction * 20, from === 'top' ? top + 18 : bottom - 50)
      .setText(text);
  }

  private findLedge(pilot: PlayerCharacter): RopeLedge | undefined {
    return findRopeLedge(
      pilot.physicsObject.getBounds(),
      pilot.getFacingDirection(),
      this.level.staticGeometry,
      [...this.terrainBounds, ...this.getObstacles()],
      this.level.world,
      this.crewSize,
    );
  }

  private endInReach(
    actor: Phaser.Geom.Rectangle,
    { x, top, bottom, landingX, hasLanding }: RopeLedge,
  ): RopeEnd | undefined {
    if (
      Math.abs(actor.bottom - top) <= END_TOLERANCE_PX &&
      Math.abs(actor.centerX - landingX) <= REACH_PX
    )
      return 'top';
    if (
      hasLanding &&
      Math.abs(actor.bottom - bottom) <= END_TOLERANCE_PX &&
      Math.abs(actor.centerX - x) <= REACH_PX
    )
      return 'bottom';
    return undefined;
  }
}
