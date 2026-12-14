import Phaser from 'phaser';
import { BruteHammer } from './BruteHammer';
import type { HammerPose } from '../entities/HammerAction';

import type {
  MovementContacts,
  MovementResult,
  MovementVelocity,
} from '../movement/MovementController';
import {
  getCharacterArtFrames,
  type CharacterArt,
  type RopeCastPose,
} from './CharacterArt';
import type { Position } from './interpolatePosition';
import type { PoseTuning } from './PoseTuning';
import { drawRopeBundle } from './RopeLadderArt';
import {
  LADDER_CLIMB_TEXTURE,
  LadderClimbAnimation,
} from './LadderClimbAnimation';

const TAKEOFF_SECONDS = 0.04;
const LANDING_SECONDS = 0.1;
const IDLE_SPEED_PX_PER_SECOND = 12;
const APEX_SPEED_PX_PER_SECOND = 100;
const FALL_SPEED_PX_PER_SECOND = 390;

interface PoseAction {
  readonly hammerPose?: HammerPose;
  readonly braced: boolean;
  readonly gripDirection: -1 | 0 | 1;
  readonly travelX: number;
  readonly moveX: number;
  readonly climbTravelY?: number;
}

export class CharacterPosePlayer {
  private readonly hammer?: BruteHammer;
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly ropeGear?: Phaser.GameObjects.Graphics;
  private readonly ladder: LadderClimbAnimation;
  private tuning: PoseTuning;
  private facingRight = true;
  private previousSpeed = 0;
  private airSeconds = 0;
  private liftoffSeconds = 0;
  private landingSeconds = 0;
  private recovery?: { durations: readonly number[]; elapsedMs: number };
  private wallSide = 0;
  private wallSeconds = 0;
  private clip?: readonly string[];
  private phase = 0;
  private carryingRope = true;
  private ropeCast: {
    readonly pose: RopeCastPose;
    readonly direction: -1 | 1;
  } | null = null;
  private forceFallPose = false;

  public static create(
    scene: Phaser.Scene,
    art: CharacterArt,
    x: number,
    y: number,
    bodyHeight: number,
  ): CharacterPosePlayer | undefined {
    if (!scene.textures.exists(art.textureKey)) return undefined;

    const texture = scene.textures.get(art.textureKey);
    const missing = getCharacterArtFrames(art).filter(
      (frame) => !texture.has(frame),
    );
    if (missing.length > 0) {
      if (import.meta.env.DEV) {
        throw new Error(
          `${art.textureKey} is missing frames: ${missing.join(', ')}`,
        );
      }
      return undefined;
    }
    return new CharacterPosePlayer(scene, art, x, y, bodyHeight);
  }

  private constructor(
    scene: Phaser.Scene,
    private readonly art: CharacterArt,
    x: number,
    y: number,
    private readonly bodyHeight: number,
  ) {
    this.tuning = art.tuning;
    if (art.climb === 'brute') {
      this.hammer = new BruteHammer(scene);
      scene.textures
        .get(art.textureKey)
        .setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    this.ladder = new LadderClimbAnimation(art.climb);
    this.sprite = scene.add
      .image(x, y, art.textureKey, art.idle[0])
      .setOrigin(...art.origin);
    if (art.rope !== undefined) this.ropeGear = scene.add.graphics();
    this.applyScale();
  }

  public get markerClearance(): number {
    if (!this.hammer) return 0;
    return this.hammer.active ? 60 : 14;
  }

  public update(
    seconds: number,
    contacts: MovementContacts,
    velocity: MovementVelocity,
    movement: MovementResult,
    {
      braced,
      gripDirection,
      travelX,
      climbTravelY,
      moveX,
      hammerPose,
    }: PoseAction,
  ): void {
    const freeOnGround =
      contacts.grounded &&
      !braced &&
      !gripDirection &&
      climbTravelY === undefined;
    if (!freeOnGround || moveX) this.recovery = undefined;
    this.hammer?.advance(this.sprite, seconds, hammerPose);
    if (hammerPose) {
      this.facingRight = hammerPose.direction > 0;
      this.recovery = undefined;
      this.landingSeconds = 0;
      this.clip = undefined;
      return;
    }
    const climbFrame = this.ladder.update(climbTravelY);
    if (climbFrame !== undefined) {
      this.clip = undefined;
      this.airSeconds = 0;
      this.liftoffSeconds = 0;
      this.landingSeconds = 0;
      this.previousSpeed = 0;
      this.forceFallPose = false;
      if (this.sprite.texture.key !== LADDER_CLIMB_TEXTURE) {
        this.sprite
          .setTexture(LADDER_CLIMB_TEXTURE, climbFrame)
          .setOrigin(...this.art.origin);
        this.applyScale();
      } else if (Number(this.sprite.frame.name) !== climbFrame) {
        this.sprite.setFrame(climbFrame);
      }
      this.sprite.setFlipX(false);
      return;
    }
    if (this.ropeCast !== null && this.art.rope !== undefined) {
      this.facingRight = this.ropeCast.direction > 0;
      this.stop(this.art.rope[this.ropeCast.pose]);
      return;
    }

    if (this.forceFallPose && !contacts.grounded) {
      this.stop(this.art.jump.fall);
      return;
    }
    if (this.forceFallPose) {
      this.forceFallPose = false;
      this.airSeconds = Math.max(this.airSeconds, LANDING_SECONDS);
    }

    const speed = Math.abs(velocity.x);
    const braking = speed < this.previousSpeed - 1;
    if (this.art.recovery && freeOnGround && !moveX) {
      if (this.airSeconds >= LANDING_SECONDS) {
        this.recovery = {
          durations: this.art.recovery.landingMs,
          elapsedMs: -LANDING_SECONDS * 1000,
        };
      } else if (
        braking &&
        this.previousSpeed > IDLE_SPEED_PX_PER_SECOND &&
        speed <= IDLE_SPEED_PX_PER_SECOND
      ) {
        this.recovery = {
          durations: this.art.recovery.brakingMs,
          elapsedMs: 0,
        };
      }
    }
    this.previousSpeed = speed;
    if (gripDirection !== 0 && !braced) {
      this.facingRight = gripDirection > 0;
    } else if (speed > IDLE_SPEED_PX_PER_SECOND) {
      this.facingRight = velocity.x > 0;
    }

    if (contacts.grounded || braced) {
      this.landingSeconds =
        this.airSeconds >= LANDING_SECONDS
          ? LANDING_SECONDS
          : Math.max(0, this.landingSeconds - seconds);
      this.airSeconds = 0;
      this.liftoffSeconds = 0;
    } else {
      this.airSeconds += seconds;
      this.landingSeconds = 0;
      this.liftoffSeconds = movement.jumped
        ? this.art.jump.liftoffSeconds +
          (this.art.recovery ? TAKEOFF_SECONDS : 0)
        : Math.max(0, this.liftoffSeconds - seconds);
    }

    const { wall, brace, grip } = this.art;
    if (wall !== undefined && !contacts.grounded) {
      const wallSide =
        contacts.wallDirection ||
        (movement.state.mode === 'wall-sliding'
          ? movement.state.lastWallDirection
          : 0);
      this.wallSeconds =
        wallSide !== 0 && wallSide === this.wallSide
          ? this.wallSeconds + seconds
          : 0;
      this.wallSide = wallSide;
      if (movement.state.wallJumpControlLockRemainingSeconds > 0) {
        const movingRight = movement.jumped
          ? movement.velocity.x > 0
          : this.facingRight;
        this.stop(
          wall.kick,
          wall.authoredWall === 1 ? movingRight : !movingRight,
        );
        this.liftoffSeconds = 0;
        return;
      }
      if (wallSide !== 0) {
        const slide = velocity.y > 0 && this.wallSeconds >= wall.clingSeconds;
        this.stop(
          slide ? wall.slide : wall.cling,
          wallSide !== wall.authoredWall,
        );
        this.liftoffSeconds = 0;
        return;
      }
    } else {
      this.wallSide = 0;
      this.wallSeconds = 0;
    }

    if (this.recovery && this.art.recovery) {
      let age = this.recovery.elapsedMs;
      this.recovery.elapsedMs += seconds * 1000;
      if (age < -1e-6) {
        this.stop(this.art.land);
        return;
      }
      for (const [index, duration] of this.recovery.durations.entries()) {
        if (age < duration) {
          this.stop(this.art.recovery.frames[index]!);
          return;
        }
        age -= duration;
      }
      this.recovery = undefined;
    }
    if (braced && brace !== undefined) {
      this.play(brace.frames, seconds / brace.secondsPerFrame, true);
    } else if (gripDirection !== 0 && grip !== undefined) {
      this.playGrip(grip, gripDirection, travelX);
    } else if (!contacts.grounded) {
      this.stop(this.getAirFrame(velocity.y));
    } else if (this.landingSeconds > 0) {
      this.stop(this.art.land);
    } else if (speed <= IDLE_SPEED_PX_PER_SECOND) {
      this.play(this.art.idle, (seconds * 1000) / this.tuning.idleFrameMs);
    } else if (braking) {
      this.stop(this.art.brake);
    } else {
      this.play(
        this.art.run,
        (speed * seconds * this.art.run.length) / this.tuning.runCyclePx,
      );
    }
  }

  public render(feet: Position): void {
    this.sprite.setPosition(
      feet.x + this.tuning.offsetX,
      feet.y + this.tuning.offsetY,
    );
    if (this.ropeGear !== undefined) {
      this.ropeGear.clear();
      if (this.carryingRope && this.ropeCast?.pose === 'lift') {
        const direction = this.sprite.flipX ? -1 : 1;
        const scale = this.tuning.scale;
        drawRopeBundle(
          this.ropeGear,
          {
            x: this.sprite.x + direction * 19 * scale,
            y: this.sprite.y - 39 * scale,
          },
          7,
          scale * 0.85,
        );
      }
    }
  }

  public setDepth(depth: number): void {
    this.sprite.setDepth(depth);
    this.ropeGear?.setDepth(depth + 0.1);
  }

  public setVisible(visible: boolean): void {
    this.sprite.setVisible(visible);
    this.ropeGear?.setVisible(visible);
  }

  public setFallPose(active: boolean): void {
    this.forceFallPose = active;
    if (active) this.stop(this.art.jump.fall);
  }

  public setRopeEquipment(
    carrying: boolean,
    pose?: RopeCastPose,
    direction: -1 | 1 = 1,
  ): void {
    this.carryingRope = carrying;
    this.ropeCast = pose === undefined ? null : { pose, direction };
  }

  public setTuning(tuning: PoseTuning): void {
    this.tuning = tuning;
    this.applyScale();
  }

  public reset(): void {
    this.hammer?.reset();
    this.recovery = undefined;
    this.ladder.update(undefined);
    this.forceFallPose = false;
    this.setRopeEquipment(true);
    this.facingRight = true;
    this.previousSpeed = 0;
    this.airSeconds = 0;
    this.liftoffSeconds = 0;
    this.landingSeconds = 0;
    this.wallSide = 0;
    this.wallSeconds = 0;
    this.stop(this.art.idle[0]);
  }

  private getAirFrame(verticalSpeed: number): string {
    const { jump } = this.art;
    if (this.liftoffSeconds > 0 && verticalSpeed < 0) {
      if (this.art.recovery && this.airSeconds <= TAKEOFF_SECONDS)
        return this.art.recovery.takeoff;
      return jump.liftoff;
    }
    if (verticalSpeed < -APEX_SPEED_PX_PER_SECOND) return jump.rise;
    if (verticalSpeed <= APEX_SPEED_PX_PER_SECOND) return jump.apex;
    return verticalSpeed < FALL_SPEED_PX_PER_SECOND ? jump.descend : jump.fall;
  }

  private stop(frame: string, flipX = !this.facingRight): void {
    this.clip = undefined;
    this.show(frame, flipX);
  }

  private play(
    frames: readonly [string, ...string[]],
    advance: number,
    holdLast = false,
  ): void {
    if (this.clip !== frames) {
      this.clip = frames;
      this.phase = 0;
    }
    this.show(frames[Math.floor(this.phase)]!, !this.facingRight);
    const next = this.phase + advance;
    this.phase = holdLast
      ? Math.min(next, frames.length - 1)
      : next % frames.length;
  }

  private playGrip(
    grip: NonNullable<CharacterArt['grip']>,
    directionTowardBlock: -1 | 1,
    travelX: number,
  ): void {
    if (this.clip !== grip.push && this.clip !== grip.pull) this.phase = 0;
    const pulling =
      Math.abs(travelX) > 0.001
        ? travelX * directionTowardBlock < 0
        : this.clip === grip.pull;
    const frames = pulling ? grip.pull : grip.push;
    this.clip = frames;
    this.phase = (this.phase + Math.abs(travelX) / grip.cycleWorldPx) % 1;
    const frame = grip.frameEnds.findIndex((end) => this.phase < end);
    this.show(frames[frame] ?? frames[0], !this.facingRight);
  }

  private show(frame: string, flipX: boolean): void {
    if (this.sprite.texture.key !== this.art.textureKey) {
      this.sprite
        .setTexture(this.art.textureKey, frame)
        .setOrigin(...this.art.origin);
      this.applyScale();
    } else if (this.sprite.frame.name !== frame) {
      this.sprite.setFrame(frame, true, false).updateDisplayOrigin();
      this.applyScale();
    }
    this.sprite.setFlipX(flipX);
  }

  private applyScale(): void {
    const { scale } = this.tuning;
    const { brace } = this.art;
    const braceScale = brace?.frames.includes(this.sprite.frame.name)
      ? this.bodyHeight / brace.supportHeight
      : 1;
    this.sprite.setScale(scale, scale * braceScale);
  }
}
