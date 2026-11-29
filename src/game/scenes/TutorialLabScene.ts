import Phaser from 'phaser';

import { getCharacterDefinition } from '../../entities/CharacterCatalog';
import { PlayerCharacter } from '../../entities/PlayerCharacter';
import { KeyboardAbilityInput } from '../../input/KeyboardAbilityInput';
import { KeyboardInput } from '../../input/KeyboardInput';
import { KeyboardRoomInput } from '../../input/KeyboardRoomInput';
import {
  NEUTRAL_PLAYER_INTENT,
  type PlayerIntent,
} from '../../input/PlayerIntent';
import { RopeLadder } from '../../environment/RopeLadder';
import {
  TUTORIAL_CAMERA_LOOK_ABOVE_PX,
  TUTORIAL_CAMERA_PAN_MS,
  TUTORIAL_LAB_NAME,
  TUTORIAL_ROOM_01_EXIT,
  TUTORIAL_ROOM_FLOOR_Y,
  TUTORIAL_ROOM_HEIGHT,
  TUTORIAL_ROOM_SPAWN_X,
  TUTORIAL_ROOM_WIDTH,
  TUTORIAL_ROOMS,
  TUTORIAL_WORLD_WIDTH,
} from '../../levels/tutorialLab';
import {
  TUTORIAL_ROOM_01_ROPE_LEDGE,
  TUTORIAL_ROOM_01_TERRAIN,
} from '../../levels/tutorialRoom01';
import type { StaticGeometryData, SurfaceKind } from '../../levels/LevelSchema';
import { FixedStepClock, GAMEPLAY_STEP_SECONDS } from '../FixedStepClock';
import { publishTestState } from '../TestProbe';

const ROOM_TOP = 64;
const EXIT_WIDTH = 180;
const EXIT_HEIGHT = 150;
const SURFACE_COLORS: Readonly<Record<SurfaceKind, number>> = {
  ground: 0x334155,
  platform: 0x0f766e,
  wall: 0x7c3aed,
};

export class TutorialLabScene extends Phaser.Scene {
  private readonly fixedStepClock = new FixedStepClock();
  private staticGeometry!: Phaser.Physics.Arcade.StaticGroup;
  private pilot!: PlayerCharacter;
  private keyboardInput!: KeyboardInput;
  private abilityInput!: KeyboardAbilityInput;
  private roomInput!: KeyboardRoomInput;
  private ropeLadder!: RopeLadder;
  private room01Geometry = TUTORIAL_ROOM_01_TERRAIN;
  private pendingIntent: PlayerIntent = { ...NEUTRAL_PLAYER_INTENT };
  private pendingClimbAxis: -1 | 0 | 1 = 0;
  private abilityPressed = false;
  private roomIndex = 0;
  private transitioning = false;
  private complete = false;
  private roomHud!: Phaser.GameObjects.Text;
  private statusHud!: Phaser.GameObjects.Text;
  private transitionTween?: Phaser.Tweens.Tween;
  private totalSimulationSteps = 0;
  private totalRenderedFrames = 0;
  private stepsThisFrame = 0;

  public constructor() {
    super('tutorial-lab');
  }

  public create(): void {
    this.fixedStepClock.reset();
    this.totalSimulationSteps = 0;
    this.totalRenderedFrames = 0;
    this.roomIndex = 0;
    this.transitioning = false;
    this.complete = false;
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.pendingClimbAxis = 0;
    this.abilityPressed = false;
    if (this.input.keyboard === null) {
      throw new Error('Keyboard input is unavailable');
    }

    this.keyboardInput = new KeyboardInput(this.input.keyboard);
    this.abilityInput = new KeyboardAbilityInput(this.input.keyboard);
    this.roomInput = new KeyboardRoomInput(this.input.keyboard);
    this.physics.world.setBounds(
      0,
      0,
      TUTORIAL_WORLD_WIDTH,
      TUTORIAL_ROOM_HEIGHT,
    );
    this.physics.world.gravity.y = 1_400;
    this.cameras.main.setBackgroundColor('#0b1020');
    this.staticGeometry = this.physics.add.staticGroup();
    this.createBackdrop();
    this.createRooms();

    const pilotDefinition = getCharacterDefinition('pilot');
    this.pilot = new PlayerCharacter(
      this,
      'pilot',
      TUTORIAL_ROOM_SPAWN_X,
      TUTORIAL_ROOM_FLOOR_Y - pilotDefinition.height / 2,
      pilotDefinition,
    );
    this.pilot.setActive(true);
    this.physics.add.collider(this.pilot.physicsObject, this.staticGeometry);
    this.ropeLadder = new RopeLadder(
      this,
      {
        world: {
          width: TUTORIAL_ROOM_WIDTH,
          height: TUTORIAL_ROOM_HEIGHT,
          backgroundColor: '#080b16',
        },
        staticGeometry: this.room01Geometry,
      },
      { width: pilotDefinition.width, height: pilotDefinition.height },
      () => [],
    );
    this.seedRopeLadder();

    this.createHud();
    this.setCameraToRoom(0);
  }

  public override update(): void {
    if (this.roomInput.readIntent().resetPressed) {
      this.resetTutorial();
    }

    const sampledIntent = this.keyboardInput.readIntent();
    if (this.transitioning || this.complete) {
      this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
      this.pendingClimbAxis = 0;
    } else {
      this.pendingIntent = {
        moveX: sampledIntent.moveX,
        jumpHeld: sampledIntent.jumpHeld,
        jumpPressed:
          this.pendingIntent.jumpPressed || sampledIntent.jumpPressed,
        jumpReleased:
          this.pendingIntent.jumpReleased || sampledIntent.jumpReleased,
      };
      this.pendingClimbAxis = this.keyboardInput.readClimbAxis();
      this.abilityPressed ||= this.abilityInput.readPrimaryPressed();
    }

    this.stepsThisFrame = this.fixedStepClock.advance(
      this.game.loop.rawDelta / 1_000,
      () => this.simulateStep(),
    );
    this.totalSimulationSteps += this.stepsThisFrame;
    this.totalRenderedFrames += 1;
    this.pilot.render(this.fixedStepClock.getInterpolationAlpha());
    this.ropeLadder.render(this.pilot);

    const debugState = this.pilot.getDebugState();
    const room = TUTORIAL_ROOMS[this.roomIndex]!;
    publishTestState({
      scene: this.scene.key,
      debugOverlayVisible: false,
      activeCharacterId: 'pilot',
      roomComplete: this.complete,
      exit: { arrivedCount: 0, requiredCount: 1 },
      roster: [{ id: 'pilot', active: true, position: debugState.position }],
      movement: {
        position: debugState.position,
        velocity: debugState.velocity,
        contacts: debugState.contacts,
        intent: this.pendingIntent,
        movementState: debugState.movementState,
        timing: {
          fixedStepHz: 60,
          stepsThisFrame: this.stepsThisFrame,
          totalSimulationSteps: this.totalSimulationSteps,
          totalRenderedFrames: this.totalRenderedFrames,
          renderedFramesPerSecond: this.game.loop.actualFps,
        },
        profileName: this.pilot.getMovementProfileName(),
      },
      tutorial: {
        roomId: room.id,
        transitioning: this.transitioning,
        cameraScrollX: this.cameras.main.scrollX,
        cameraScrollY: this.cameras.main.scrollY,
        ladderDeployed: this.ropeLadder.isDeployed(),
        cameraBounds: {
          x: this.cameras.main.getBounds().x,
          width: this.cameras.main.getBounds().width,
        },
      },
    });

    if (!this.transitioning && !this.complete && this.isPilotAtExit()) {
      this.advanceRoom();
    }
    if (this.pilot.isBelow(TUTORIAL_ROOM_HEIGHT + 80)) {
      this.resetCurrentRoom();
    }
  }

  private createBackdrop(): void {
    this.add.grid(
      TUTORIAL_WORLD_WIDTH / 2,
      TUTORIAL_ROOM_HEIGHT / 2,
      TUTORIAL_WORLD_WIDTH,
      TUTORIAL_ROOM_HEIGHT,
      64,
      64,
      0x0b1020,
      1,
      0x24304f,
      0.45,
    );
  }

  private createRooms(): void {
    for (const [index, room] of TUTORIAL_ROOMS.entries()) {
      this.add
        .text(room.x + 76, ROOM_TOP + 54, `ROOM ${room.id}`, {
          color: '#e2e8f0',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '26px',
          fontStyle: 'bold',
          backgroundColor: '#080b16cc',
          padding: { x: 12, y: 8 },
        })
        .setDepth(3);
      this.add
        .text(
          room.x + TUTORIAL_ROOM_WIDTH / 2,
          ROOM_TOP + 44,
          `TUTORIAL · ${index + 1} / ${TUTORIAL_ROOMS.length}`,
          {
            color: '#94a3b8',
            fontFamily: 'ui-monospace, monospace',
            fontSize: '14px',
            letterSpacing: 2,
          },
        )
        .setOrigin(0.5, 0)
        .setDepth(3);

      if (index === 0) {
        for (const geometry of this.room01Geometry) {
          this.createStaticGeometry(geometry);
        }
      } else {
        this.createStaticGeometry({
          id: `room-${room.id}-safe-floor`,
          x: room.x,
          y: TUTORIAL_ROOM_FLOOR_Y,
          width: TUTORIAL_ROOM_WIDTH,
          height: TUTORIAL_ROOM_HEIGHT - TUTORIAL_ROOM_FLOOR_Y,
          surface: 'ground',
        });
      }
      this.createStaticRectangle(
        room.x + TUTORIAL_ROOM_WIDTH / 2,
        ROOM_TOP + 8,
        TUTORIAL_ROOM_WIDTH,
        16,
      );
      this.createStaticRectangle(
        room.x + 8,
        (ROOM_TOP + TUTORIAL_ROOM_FLOOR_Y) / 2,
        16,
        TUTORIAL_ROOM_FLOOR_Y - ROOM_TOP,
      );
      this.createStaticRectangle(
        room.x + TUTORIAL_ROOM_WIDTH - 8,
        (ROOM_TOP + TUTORIAL_ROOM_FLOOR_Y) / 2,
        16,
        TUTORIAL_ROOM_FLOOR_Y - ROOM_TOP,
      );

      const exit =
        index === 0
          ? TUTORIAL_ROOM_01_EXIT
          : {
              x: TUTORIAL_ROOM_WIDTH - EXIT_WIDTH - 24,
              y: TUTORIAL_ROOM_FLOOR_Y - EXIT_HEIGHT,
              width: EXIT_WIDTH,
              height: EXIT_HEIGHT,
            };
      const exitX = room.x + exit.x;
      const exitGraphics = this.add.graphics().setDepth(2);
      exitGraphics
        .lineStyle(4, room.accent, 1)
        .strokeRect(exitX, exit.y, exit.width, exit.height);
      this.add
        .text(exitX + exit.width / 2, exit.y + 12, 'EXIT', {
          color: '#f8fafc',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '16px',
          fontStyle: 'bold',
          backgroundColor: '#080b16cc',
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0.5, 0)
        .setDepth(3);
    }
  }

  private createStaticRectangle(
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    const rectangle = this.add.rectangle(x, y, width, height, 0x334155);
    rectangle.setVisible(false);
    this.staticGeometry.add(rectangle);
  }

  private createStaticGeometry(geometry: StaticGeometryData): void {
    const rectangle = this.add.rectangle(
      geometry.x + geometry.width / 2,
      geometry.y + geometry.height / 2,
      geometry.width,
      geometry.height,
      SURFACE_COLORS[geometry.surface],
    );
    rectangle.setStrokeStyle(2, 0xcbd5e1, 0.7);
    this.staticGeometry.add(rectangle);

    if (geometry.purpose !== undefined && geometry.width >= 160) {
      this.add
        .text(geometry.x + 12, geometry.y + 10, geometry.purpose, {
          color: '#dbeafe',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '14px',
          wordWrap: { width: geometry.width - 24 },
        })
        .setDepth(1);
    }
  }

  private createHud(): void {
    this.roomHud = this.add
      .text(24, 24, '', {
        backgroundColor: '#080b16dd',
        color: '#f8fafc',
        fontFamily: 'ui-monospace, monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        padding: { x: 12, y: 8 },
      })
      .setScrollFactor(0)
      .setDepth(10);
    this.statusHud = this.add
      .text(24, 76, '', {
        backgroundColor: '#080b16cc',
        color: '#cbd5e1',
        fontFamily: 'ui-monospace, monospace',
        fontSize: '15px',
        padding: { x: 10, y: 6 },
      })
      .setScrollFactor(0)
      .setDepth(10);
    this.updateHud();
  }

  private simulateStep(): void {
    if (this.transitioning || this.complete) return;
    const intent = this.pendingIntent;
    if (this.abilityPressed) {
      this.ropeLadder.tryUse(this.pilot);
      this.abilityPressed = false;
    }
    const ladderMotion = this.ropeLadder.prepare(
      this.pilot,
      this.pendingClimbAxis,
      intent.moveX,
      GAMEPLAY_STEP_SECONDS,
    );
    this.pilot.prepareSimulationStep(
      GAMEPLAY_STEP_SECONDS,
      intent,
      ladderMotion,
      this.ropeLadder.isCasting(this.pilot),
    );
    this.ropeLadder.advance(GAMEPLAY_STEP_SECONDS);
    this.physics.world.singleStep();
    this.pilot.completeSimulationStep(GAMEPLAY_STEP_SECONDS, 0, intent.moveX);
    this.pendingIntent = {
      ...this.pendingIntent,
      jumpPressed: false,
      jumpReleased: false,
    };
  }

  private isPilotAtExit(): boolean {
    const room = TUTORIAL_ROOMS[this.roomIndex]!;
    const bounds = this.pilot.physicsObject.getBounds();
    const exit =
      this.roomIndex === 0
        ? new Phaser.Geom.Rectangle(
            room.x + TUTORIAL_ROOM_01_EXIT.x,
            TUTORIAL_ROOM_01_EXIT.y,
            TUTORIAL_ROOM_01_EXIT.width,
            TUTORIAL_ROOM_01_EXIT.height,
          )
        : new Phaser.Geom.Rectangle(
            room.x + TUTORIAL_ROOM_WIDTH - EXIT_WIDTH - 24,
            TUTORIAL_ROOM_FLOOR_Y - EXIT_HEIGHT,
            EXIT_WIDTH,
            EXIT_HEIGHT,
          );
    return Phaser.Geom.Intersects.RectangleToRectangle(bounds, exit);
  }

  private advanceRoom(): void {
    if (this.roomIndex === 0 && this.ropeLadder.isDeployed()) {
      this.statusHud.setText('F · STOW THE ROPE LADDER BEFORE LEAVING');
      return;
    }
    if (this.roomIndex === TUTORIAL_ROOMS.length - 1) {
      this.complete = true;
      this.statusHud.setText('ALL THREE ROOMS REACHED · PRESS R TO RESTART');
      return;
    }

    this.transitioning = true;
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.keyboardInput.reset();
    this.cameras.main.stopFollow();
    const nextRoomIndex = this.roomIndex + 1;
    const nextRoom = TUTORIAL_ROOMS[nextRoomIndex]!;
    const pilotDefinition = getCharacterDefinition('pilot');
    this.pilot.reset(
      nextRoom.x + TUTORIAL_ROOM_SPAWN_X,
      TUTORIAL_ROOM_FLOOR_Y - pilotDefinition.height / 2,
    );
    this.cameras.main.setBounds(
      0,
      0,
      TUTORIAL_WORLD_WIDTH,
      TUTORIAL_ROOM_HEIGHT,
    );
    this.statusHud.setText(`TRANSITIONING TO ROOM ${nextRoom.id}…`);
    this.transitionTween = this.tweens.add({
      targets: this.cameras.main,
      scrollX: nextRoom.x,
      duration: TUTORIAL_CAMERA_PAN_MS,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.roomIndex = nextRoomIndex;
        this.setCameraToRoom(nextRoomIndex);
        this.transitioning = false;
        this.updateHud();
      },
    });
  }

  private setCameraToRoom(roomIndex: number): void {
    const room = TUTORIAL_ROOMS[roomIndex]!;
    const camera = this.cameras.main;
    camera.stopFollow();
    camera.setBounds(room.x, 0, TUTORIAL_ROOM_WIDTH, TUTORIAL_ROOM_HEIGHT);
    camera.setScroll(room.x, 0);
    camera.startFollow(
      this.pilot.visualObject,
      true,
      0.12,
      0.12,
      0,
      -TUTORIAL_CAMERA_LOOK_ABOVE_PX,
    );
  }

  private updateHud(): void {
    const room = TUTORIAL_ROOMS[this.roomIndex]!;
    this.roomHud.setText(`${TUTORIAL_LAB_NAME}  ·  ${room.id}`);
    this.statusHud.setText(
      'PILOT · Move A/D or ←/→ · Jump W/↑/Space · Climb W/S · F stow rope · Reset R',
    );
  }

  private resetCurrentRoom(): void {
    if (this.roomIndex === 0) {
      this.ropeLadder.reset();
      this.seedRopeLadder();
    }
    this.pilot.reset(
      TUTORIAL_ROOMS[this.roomIndex]!.x + TUTORIAL_ROOM_SPAWN_X,
      TUTORIAL_ROOM_FLOOR_Y - getCharacterDefinition('pilot').height / 2,
    );
    this.setCameraToRoom(this.roomIndex);
  }

  private seedRopeLadder(): void {
    this.ropeLadder.seedDeployment(this.pilot, TUTORIAL_ROOM_01_ROPE_LEDGE);
  }

  private resetTutorial(): void {
    this.transitionTween?.stop();
    this.transitionTween = undefined;
    this.roomIndex = 0;
    this.transitioning = false;
    this.complete = false;
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.pendingClimbAxis = 0;
    this.abilityPressed = false;
    this.fixedStepClock.reset();
    this.keyboardInput.reset();
    this.ropeLadder.reset();
    this.pilot.reset(
      TUTORIAL_ROOM_SPAWN_X,
      TUTORIAL_ROOM_FLOOR_Y - getCharacterDefinition('pilot').height / 2,
    );
    this.seedRopeLadder();
    this.setCameraToRoom(0);
    this.updateHud();
  }
}
