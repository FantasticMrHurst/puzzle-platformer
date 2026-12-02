import Phaser from 'phaser';

import { BreakableBarrier } from '../../environment/BreakableBarrier';
import { Gate } from '../../environment/Gate';
import { PressurePlate } from '../../environment/PressurePlate';
import { PushableBlock } from '../../environment/PushableBlock';
import { CharacterRoster } from '../../entities/CharacterRoster';
import { getCharacterDefinition } from '../../entities/CharacterCatalog';
import { PlayerCharacter } from '../../entities/PlayerCharacter';
import { KeyboardAbilityInput } from '../../input/KeyboardAbilityInput';
import { KeyboardCharacterSelectionInput } from '../../input/KeyboardCharacterSelectionInput';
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
  TUTORIAL_ROOM_02_BRUTE_SPAWN_X,
  TUTORIAL_ROOM_02_EXIT,
  TUTORIAL_ROOM_01_EXIT,
  TUTORIAL_ROOM_03_HANDOFF_Y,
  TUTORIAL_ROOM_03_LAB_OFFSET_X,
  TUTORIAL_ROOM_03_LAB_OFFSET_Y,
  TUTORIAL_ROOM_03_X,
  TUTORIAL_ROOM_03_CONTINUATION_WALL,
  TUTORIAL_ROOM_03_PULLEY_PLATFORM,
  TUTORIAL_ROOM_FLOOR_Y,
  TUTORIAL_ROOM_CREW_SPAWN_X,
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
import {
  TUTORIAL_ROOM_02_BREAKABLE_FLOOR,
  TUTORIAL_ROOM_02_GATE,
  TUTORIAL_ROOM_02_JUMP_CHECKPOINT_X,
  TUTORIAL_ROOM_02_PRESSURE_PLATE,
  TUTORIAL_ROOM_02_SPIKE_HAZARD,
  TUTORIAL_ROOM_02_START_Y,
  TUTORIAL_ROOM_02_TERRAIN,
  TUTORIAL_ROOM_02_WEIGHT,
} from '../../levels/tutorialRoom02';
import type { StaticGeometryData, SurfaceKind } from '../../levels/LevelSchema';
import { FixedStepClock, GAMEPLAY_STEP_SECONDS } from '../FixedStepClock';
import { publishTestState } from '../TestProbe';
import { SpeechBubble } from '../../ui/SpeechBubble';
import crewAbilitiesLab from '../../levels/data/crew-abilities-lab.json';
import {
  TUTORIAL_ROOM_021_EXIT,
  TUTORIAL_ROOM_021_FALL_TRIGGER_Y,
  TUTORIAL_ROOM_021_START_Y,
  TUTORIAL_ROOM_021_TERRAIN,
} from '../../levels/tutorialRoom021';

const ROOM_TOP = 64;
const PILOT_OPENING_LINE = "I can't believe I survived that.";
const PILOT_OPENING_LINE_DURATION_MS = 4_000;
const PILOT_LADDER_LINE = "I don't see anybody's name on this ladder.";
const PILOT_LADDER_LINE_DURATION_MS = 4_000;
const SURFACE_COLORS: Readonly<Record<SurfaceKind, number>> = {
  ground: 0x334155,
  platform: 0x0f766e,
  wall: 0x7c3aed,
};

export class TutorialLabScene extends Phaser.Scene {
  private readonly fixedStepClock = new FixedStepClock();
  private staticGeometry!: Phaser.Physics.Arcade.StaticGroup;
  private pilot!: PlayerCharacter;
  private brute?: PlayerCharacter;
  private tinkerer?: PlayerCharacter;
  private roster!: CharacterRoster<PlayerCharacter>;
  private keyboardInput!: KeyboardInput;
  private abilityInput!: KeyboardAbilityInput;
  private selectionInput!: KeyboardCharacterSelectionInput;
  private roomInput!: KeyboardRoomInput;
  private ropeLadder!: RopeLadder;
  private room01RopeLadder!: RopeLadder;
  private room02RopeLadder!: RopeLadder;
  private room02BreakableFloor!: BreakableBarrier;
  private room02PressurePlate!: PressurePlate;
  private room02Weight!: PushableBlock;
  private room02Gate!: Gate;
  private room01Geometry = TUTORIAL_ROOM_01_TERRAIN;
  private pendingIntent: PlayerIntent = { ...NEUTRAL_PLAYER_INTENT };
  private pendingClimbAxis: -1 | 0 | 1 = 0;
  private abilityPressed = false;
  private abilityHeld = false;
  private exitArrivedCount = 0;
  private roomIndex = 0;
  private transitioning = false;
  private complete = false;
  private fallSequenceActive = false;
  private room03TransitionStarted = false;
  private room021DropFloor?: Phaser.GameObjects.Rectangle;
  private roomHud!: Phaser.GameObjects.Text;
  private statusHud!: Phaser.GameObjects.Text;
  private speechBubble!: SpeechBubble;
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
    this.fallSequenceActive = false;
    this.room03TransitionStarted = false;
    this.room021DropFloor = undefined;
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.pendingClimbAxis = 0;
    this.abilityPressed = false;
    this.abilityHeld = false;
    this.exitArrivedCount = 0;
    if (this.input.keyboard === null) {
      throw new Error('Keyboard input is unavailable');
    }

    this.keyboardInput = new KeyboardInput(this.input.keyboard);
    this.abilityInput = new KeyboardAbilityInput(this.input.keyboard);
    this.selectionInput = new KeyboardCharacterSelectionInput(
      this.input.keyboard,
    );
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
    this.roster = new CharacterRoster([this.pilot]);
    this.physics.add.collider(this.pilot.physicsObject, this.staticGeometry);
    this.createRoom02Mechanics();
    this.addCharacterMechanicColliders(this.pilot);
    this.room01RopeLadder = this.createRopeLadder(
      this.room01Geometry,
      TUTORIAL_ROOM_WIDTH,
      { width: pilotDefinition.width, height: pilotDefinition.height },
      () => [],
    );
    this.room01RopeLadder.setTopReachedHandler((character) =>
      this.showDialogue(
        character,
        PILOT_LADDER_LINE,
        PILOT_LADDER_LINE_DURATION_MS,
      ),
    );
    this.room02RopeLadder = this.createRopeLadder(
      this.getRoom02WorldGeometry(),
      TUTORIAL_WORLD_WIDTH,
      {
        width: Math.max(
          pilotDefinition.width,
          getCharacterDefinition('brute').width,
        ),
        height: Math.max(
          pilotDefinition.height,
          getCharacterDefinition('brute').height,
        ),
      },
      () => this.getRoom02RopeObstacles(),
    );
    this.ropeLadder = this.room01RopeLadder;
    this.seedRopeLadder();

    this.createHud();
    this.speechBubble = new SpeechBubble(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.speechBubble.destroy(),
    );
    const startRoom = new URLSearchParams(window.location.search).get(
      'startRoom',
    );
    if (import.meta.env.MODE !== 'production' && startRoom === '0-2.1') {
      this.roomIndex = 2;
      this.prepareRoom02Crew(
        TUTORIAL_ROOMS[1]!.x,
        getCharacterDefinition('pilot'),
      );
      this.prepareRoom021Crew(TUTORIAL_ROOMS[2]!.x);
      this.setCameraToRoom(this.roomIndex);
      this.statusHud.setText('ROOM 0-2.1 · MOVE · JUMP · CHARACTER SWITCH');
    } else {
      this.setCameraToRoom(0);
      this.showDialogue(
        this.pilot,
        PILOT_OPENING_LINE,
        PILOT_OPENING_LINE_DURATION_MS,
      );
    }
  }

  public override update(_time: number, delta: number): void {
    if (this.roomInput.readIntent().resetPressed) {
      if (this.roomIndex === 0) this.resetTutorial();
      else this.resetCurrentRoom();
    }

    this.captureSelectionInput();
    const sampledIntent = this.keyboardInput.readIntent();
    if (this.transitioning || this.complete) {
      this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
      this.pendingClimbAxis = 0;
      this.abilityHeld = false;
      this.abilityPressed = false;
    } else if (this.fallSequenceActive) {
      this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
      this.pendingClimbAxis = 0;
      this.abilityHeld = false;
      this.abilityPressed = false;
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
      this.abilityHeld = this.abilityInput.readPrimaryHeld();
    }

    this.stepsThisFrame = this.fixedStepClock.advance(
      this.game.loop.rawDelta / 1_000,
      () => this.simulateStep(),
    );
    this.totalSimulationSteps += this.stepsThisFrame;
    this.totalRenderedFrames += 1;
    if (this.roomIndex === 1 && this.isPilotOnSpikeHazard()) {
      this.resetPilotToJumpCheckpoint();
    }
    const activeCharacter = this.roster.getActive();
    this.roster
      .getMembers()
      .forEach((character) =>
        character.render(this.fixedStepClock.getInterpolationAlpha()),
      );
    this.speechBubble.update(delta);
    this.ropeLadder.render(activeCharacter);

    if (
      this.fallSequenceActive &&
      !this.room03TransitionStarted &&
      this.roster
        .getMembers()
        .every(
          (character) =>
            character.getDebugState().position.y >=
            TUTORIAL_ROOM_021_FALL_TRIGGER_Y,
        )
    ) {
      this.beginRoom03Transition();
    }

    const debugState = activeCharacter.getDebugState();
    const room = TUTORIAL_ROOMS[this.roomIndex]!;
    this.exitArrivedCount = this.getExitArrivedCount();
    if (
      !this.transitioning &&
      this.exitArrivedCount > 0 &&
      this.exitArrivedCount < this.getExitRequiredCount()
    ) {
      this.statusHud.setText(
        `EXIT · ${this.exitArrivedCount}/${this.getExitRequiredCount()} CREW · BRING THE REST`,
      );
    }
    publishTestState({
      scene: this.scene.key,
      debugOverlayVisible: false,
      activeCharacterId: activeCharacter.id,
      roomComplete: this.complete,
      exit: {
        arrivedCount: this.exitArrivedCount,
        requiredCount: this.getExitRequiredCount(),
      },
      roster: this.roster.getMembers().map((character) => ({
        id: character.id,
        active: character === activeCharacter,
        position: character.getDebugState().position,
      })),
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
        profileName: activeCharacter.getMovementProfileName(),
      },
      tutorial: {
        roomId: room.id,
        transitioning: this.transitioning,
        cameraScrollX: this.cameras.main.scrollX,
        cameraScrollY: this.cameras.main.scrollY,
        ladderDeployed: this.ropeLadder.isDeployed(),
        bruteCollected: this.roster.getMembers().length > 1,
        doorOpen:
          this.room02Gate.physicsObject.body instanceof
            Phaser.Physics.Arcade.StaticBody &&
          !this.room02Gate.physicsObject.body.enable,
        weightOnPlate: this.room02PressurePlate.isPressed(),
        cameraBounds: {
          x: this.cameras.main.getBounds().x,
          width: this.cameras.main.getBounds().width,
        },
      },
    });

    if (
      !this.transitioning &&
      !this.fallSequenceActive &&
      !this.complete &&
      this.exitArrivedCount === this.getExitRequiredCount()
    ) {
      if (this.roomIndex === 2) this.beginRoom021FallSequence();
      else this.advanceRoom();
    }
    if (
      !this.fallSequenceActive &&
      this.roster
        .getMembers()
        .some((character) => character.isBelow(TUTORIAL_ROOM_HEIGHT + 80))
    ) {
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

  private createRoom02Mechanics(): void {
    const roomX = TUTORIAL_ROOMS[1]!.x;
    const spikes = this.add.graphics().setDepth(1);
    spikes.fillStyle(0xe11d48, 1);
    spikes.lineStyle(2, 0x7f1d1d, 1);
    const spikeLeft = roomX + TUTORIAL_ROOM_02_SPIKE_HAZARD.x;
    const spikeRight = spikeLeft + TUTORIAL_ROOM_02_SPIKE_HAZARD.width;
    const spikeTop = TUTORIAL_ROOM_02_SPIKE_HAZARD.y;
    const spikeBottom = spikeTop + TUTORIAL_ROOM_02_SPIKE_HAZARD.height;
    for (let x = spikeLeft; x < spikeRight; x += 16) {
      spikes.fillTriangle(x, spikeBottom, x + 8, spikeTop, x + 16, spikeBottom);
      spikes.strokeTriangle(
        x,
        spikeBottom,
        x + 8,
        spikeTop,
        x + 16,
        spikeBottom,
      );
    }
    this.room02BreakableFloor = new BreakableBarrier(this, {
      x: roomX + TUTORIAL_ROOM_02_BREAKABLE_FLOOR.x,
      y: TUTORIAL_ROOM_02_BREAKABLE_FLOOR.y,
      width: TUTORIAL_ROOM_02_BREAKABLE_FLOOR.width,
      height: TUTORIAL_ROOM_02_BREAKABLE_FLOOR.height,
    });
    this.room02PressurePlate = new PressurePlate(this, {
      ...TUTORIAL_ROOM_02_PRESSURE_PLATE,
      x: roomX + TUTORIAL_ROOM_02_PRESSURE_PLATE.x,
    });
    this.room02Weight = new PushableBlock(this, {
      ...TUTORIAL_ROOM_02_WEIGHT,
      x: roomX + TUTORIAL_ROOM_02_WEIGHT.x,
      maxPushX: roomX + TUTORIAL_ROOM_02_WEIGHT.maxPushX,
    });
    this.room02Gate = new Gate(this, {
      ...TUTORIAL_ROOM_02_GATE,
      x: roomX + TUTORIAL_ROOM_02_GATE.x,
    });
    this.physics.add.collider(
      this.room02Weight.physicsObject,
      this.staticGeometry,
    );
    this.room02Gate.update(false, []);
  }

  private isPilotOnSpikeHazard(): boolean {
    const room = TUTORIAL_ROOMS[1]!;
    const hazard = new Phaser.Geom.Rectangle(
      room.x + TUTORIAL_ROOM_02_SPIKE_HAZARD.x,
      TUTORIAL_ROOM_02_SPIKE_HAZARD.y,
      TUTORIAL_ROOM_02_SPIKE_HAZARD.width,
      TUTORIAL_ROOM_02_SPIKE_HAZARD.height,
    );
    return Phaser.Geom.Intersects.RectangleToRectangle(
      this.pilot.physicsObject.getBounds(),
      hazard,
    );
  }

  private resetPilotToJumpCheckpoint(): void {
    const room = TUTORIAL_ROOMS[1]!;
    this.pilot.reset(
      room.x + TUTORIAL_ROOM_02_JUMP_CHECKPOINT_X,
      TUTORIAL_ROOM_02_START_Y - getCharacterDefinition('pilot').height / 2,
    );
    this.roster.selectSlot(0);
    this.applyActiveSelection();
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.pendingClimbAxis = 0;
    this.abilityPressed = false;
    this.abilityHeld = false;
    this.statusHud.setText('PILOT · RESET TO THE JUMP SECTION ENTRANCE');
  }

  private createRopeLadder(
    terrain: readonly StaticGeometryData[],
    worldWidth: number,
    crewSize: { readonly width: number; readonly height: number },
    getObstacles: () => readonly {
      readonly left: number;
      readonly right: number;
      readonly top: number;
      readonly bottom: number;
    }[],
  ): RopeLadder {
    return new RopeLadder(
      this,
      {
        world: {
          width: worldWidth,
          height: TUTORIAL_ROOM_HEIGHT,
          backgroundColor: '#080b16',
        },
        staticGeometry: terrain,
      },
      crewSize,
      getObstacles,
    );
  }

  private getRoom02WorldGeometry(): StaticGeometryData[] {
    const roomX = TUTORIAL_ROOMS[1]!.x;
    return TUTORIAL_ROOM_02_TERRAIN.map((geometry) => ({
      ...geometry,
      x: roomX + geometry.x,
    }));
  }

  private getRoom02RopeObstacles(): {
    readonly left: number;
    readonly right: number;
    readonly top: number;
    readonly bottom: number;
  }[] {
    return [
      this.room02BreakableFloor.physicsObject,
      this.room02Gate.physicsObject,
      this.room02Weight.physicsObject,
    ]
      .filter(
        (object) =>
          (object.body instanceof Phaser.Physics.Arcade.StaticBody ||
            object.body instanceof Phaser.Physics.Arcade.Body) &&
          object.body.enable,
      )
      .map((object) => object.getBounds());
  }

  private addCharacterMechanicColliders(character: PlayerCharacter): void {
    this.physics.add.collider(
      character.physicsObject,
      this.room02BreakableFloor.physicsObject,
    );
    this.physics.add.collider(
      character.physicsObject,
      this.room02Gate.physicsObject,
    );
    this.physics.add.collider(
      character.physicsObject,
      this.room02Weight.physicsObject,
    );
  }

  private prepareRoom02Crew(
    roomX: number,
    pilotDefinition: ReturnType<typeof getCharacterDefinition>,
  ): void {
    this.pilot.reset(
      roomX + TUTORIAL_ROOM_SPAWN_X,
      TUTORIAL_ROOM_02_START_Y - pilotDefinition.height / 2,
    );
    if (this.brute === undefined) {
      const bruteDefinition = getCharacterDefinition('brute');
      this.brute = new PlayerCharacter(
        this,
        'brute',
        roomX + TUTORIAL_ROOM_02_BRUTE_SPAWN_X,
        TUTORIAL_ROOM_02_START_Y - bruteDefinition.height / 2,
        bruteDefinition,
      );
      this.physics.add.collider(this.brute.physicsObject, this.staticGeometry);
      this.addCharacterMechanicColliders(this.brute);
    } else {
      const body = this.brute.physicsObject.body;
      if (body instanceof Phaser.Physics.Arcade.Body) body.enable = true;
      this.brute.setVisible(true);
      this.brute.reset(
        roomX + TUTORIAL_ROOM_02_BRUTE_SPAWN_X,
        TUTORIAL_ROOM_02_START_Y - getCharacterDefinition('brute').height / 2,
      );
    }
    this.roster = new CharacterRoster([this.pilot, this.brute]);
    this.applyActiveSelection();
  }

  private prepareRoom021Crew(roomX: number): void {
    if (this.brute === undefined) {
      throw new Error('Brute must join the roster before room 0-2.1');
    }
    const tinkererDefinition = getCharacterDefinition('tinkerer');
    if (this.tinkerer === undefined) {
      this.tinkerer = new PlayerCharacter(
        this,
        'tinkerer',
        roomX + 432,
        TUTORIAL_ROOM_021_START_Y - tinkererDefinition.height / 2,
        tinkererDefinition,
      );
      this.physics.add.collider(
        this.tinkerer.physicsObject,
        this.staticGeometry,
      );
      this.addCharacterMechanicColliders(this.tinkerer);
    } else {
      const body = this.tinkerer.physicsObject.body;
      if (body instanceof Phaser.Physics.Arcade.Body) body.enable = true;
      this.tinkerer.setVisible(true);
      this.tinkerer.reset(
        roomX + 432,
        TUTORIAL_ROOM_021_START_Y - tinkererDefinition.height / 2,
      );
    }
    this.pilot.reset(
      roomX + TUTORIAL_ROOM_SPAWN_X,
      TUTORIAL_ROOM_021_START_Y - getCharacterDefinition('pilot').height / 2,
    );
    if (this.brute !== undefined) {
      this.brute.reset(
        roomX + TUTORIAL_ROOM_02_BRUTE_SPAWN_X,
        TUTORIAL_ROOM_021_START_Y - getCharacterDefinition('brute').height / 2,
      );
    }
    this.roster = new CharacterRoster([this.pilot, this.brute, this.tinkerer]);
    this.roster.selectSlot(0);
    this.applyActiveSelection();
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
          room.x + room.width / 2,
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
      } else if (index === 1) {
        for (const geometry of TUTORIAL_ROOM_02_TERRAIN) {
          this.createStaticGeometry({ ...geometry, x: room.x + geometry.x });
        }
      } else if (index === 2) {
        for (const geometry of TUTORIAL_ROOM_021_TERRAIN) {
          const rectangle = this.createStaticGeometry({
            ...geometry,
            x: room.x + geometry.x,
          });
          if (geometry.id === 'room-021-drop-floor') {
            this.room021DropFloor = rectangle;
          }
        }
      }
      if (index === 0) {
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
          room.x + room.width - 8,
          (ROOM_TOP + TUTORIAL_ROOM_FLOOR_Y) / 2,
          16,
          TUTORIAL_ROOM_FLOOR_Y - ROOM_TOP,
        );
      }

      const exit =
        index === 0
          ? TUTORIAL_ROOM_01_EXIT
          : index === 1
            ? TUTORIAL_ROOM_02_EXIT
            : TUTORIAL_ROOM_021_EXIT;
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
    this.createRoom03Preview();
  }

  private createRoom03Preview(): void {
    for (const geometry of [
      ...crewAbilitiesLab.staticGeometry,
      TUTORIAL_ROOM_03_CONTINUATION_WALL,
      TUTORIAL_ROOM_03_PULLEY_PLATFORM,
    ]) {
      this.createStaticGeometry({
        ...geometry,
        x: TUTORIAL_ROOM_03_X + geometry.x,
        y: TUTORIAL_ROOM_03_LAB_OFFSET_Y + geometry.y,
        surface: geometry.surface as SurfaceKind,
      });
    }
    this.add
      .text(
        TUTORIAL_ROOM_03_X + 76,
        TUTORIAL_ROOM_03_LAB_OFFSET_Y + ROOM_TOP + 54,
        'ROOM 0-3 · CREW ABILITIES LAB',
        {
          color: '#e2e8f0',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '24px',
          fontStyle: 'bold',
          backgroundColor: '#080b16cc',
          padding: { x: 12, y: 8 },
        },
      )
      .setDepth(3);
    const exit = crewAbilitiesLab.exit;
    const exitX = TUTORIAL_ROOM_03_X + exit.x;
    const exitY = TUTORIAL_ROOM_03_LAB_OFFSET_Y + exit.y;
    this.add
      .graphics()
      .setDepth(2)
      .lineStyle(4, 0xfbbf24, 1)
      .strokeRect(exitX, exitY, exit.width, exit.height);
    this.add
      .text(exitX + exit.width / 2, exitY + 12, 'EXIT', {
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

  private createStaticGeometry(
    geometry: StaticGeometryData,
  ): Phaser.GameObjects.Rectangle {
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
    return rectangle;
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

  private captureSelectionInput(): void {
    const selection = this.selectionInput.readIntent();
    const changed =
      selection.directSlot === undefined
        ? selection.cycleDirection !== 0 &&
          this.roster.cycle(selection.cycleDirection)
        : this.roster.selectSlot(selection.directSlot);
    if (!changed) return;

    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.abilityPressed = false;
    this.abilityHeld = false;
    this.abilityInput.suppressUntilReleased();
    this.applyActiveSelection();
  }

  private applyActiveSelection(): void {
    const active = this.roster.getActive();
    this.roster
      .getMembers()
      .forEach((character) => character.setActive(character === active));
    if (!this.transitioning) {
      this.cameras.main.startFollow(
        active.visualObject,
        true,
        0.12,
        0.12,
        0,
        TUTORIAL_CAMERA_LOOK_ABOVE_PX,
      );
    }
  }

  private simulateStep(): void {
    if (this.transitioning || this.complete) return;
    const intent = this.pendingIntent;
    const active = this.roster.getActive();
    if (this.abilityPressed) {
      if (this.roomIndex === 1 && this.room02BreakableFloor.tryBreak(active)) {
        this.statusHud.setText('FLOOR SMASHED · THE PIT IS OPEN');
      } else {
        this.ropeLadder.tryUse(active);
      }
      this.abilityPressed = false;
    }

    const members = this.roster.getMembers();
    members.forEach((character) => {
      const isActive = character === active;
      const characterIntent = isActive ? intent : NEUTRAL_PLAYER_INTENT;
      const ladderMotion = this.ropeLadder.prepare(
        character,
        isActive ? this.pendingClimbAxis : 0,
        characterIntent.moveX,
        GAMEPLAY_STEP_SECONDS,
      );
      character.prepareSimulationStep(
        GAMEPLAY_STEP_SECONDS,
        characterIntent,
        ladderMotion,
        this.ropeLadder.isCasting(character),
      );
    });

    let gripDirection: -1 | 0 | 1 = 0;
    if (this.roomIndex === 1) {
      this.room02Weight.prepareStep(
        true,
        active,
        intent.moveX,
        this.abilityHeld,
      );
      gripDirection = this.room02Weight.getGripDirection(active.id);
    }

    this.ropeLadder.advance(GAMEPLAY_STEP_SECONDS);
    this.physics.world.singleStep();
    members.forEach((character) =>
      character.completeSimulationStep(
        GAMEPLAY_STEP_SECONDS,
        character === active ? gripDirection : 0,
        character === active ? intent.moveX : 0,
      ),
    );
    if (this.roomIndex === 1) {
      this.room02Weight.completeStep();
      this.room02PressurePlate.update([
        { physicsObject: this.room02Weight.physicsObject },
      ]);
      this.room02Gate.update(this.room02PressurePlate.isPressed(), members);
    }
    this.pendingIntent = {
      ...this.pendingIntent,
      jumpPressed: false,
      jumpReleased: false,
    };
  }

  private getExitRectangle(): Phaser.Geom.Rectangle {
    const room = TUTORIAL_ROOMS[this.roomIndex]!;
    const exit =
      this.roomIndex === 0
        ? TUTORIAL_ROOM_01_EXIT
        : this.roomIndex === 1
          ? TUTORIAL_ROOM_02_EXIT
          : TUTORIAL_ROOM_021_EXIT;
    return new Phaser.Geom.Rectangle(
      room.x + exit.x,
      exit.y,
      exit.width,
      exit.height,
    );
  }

  private getExitArrivedCount(): number {
    const exit = this.getExitRectangle();
    return this.getExitCharacters().filter((character) =>
      Phaser.Geom.Intersects.RectangleToRectangle(
        character.physicsObject.getBounds(),
        exit,
      ),
    ).length;
  }

  private getExitCharacters(): readonly PlayerCharacter[] {
    return this.roomIndex >= 1
      ? this.roster.getMembers()
      : [this.roster.getActive()];
  }

  private getExitRequiredCount(): number {
    return this.getExitCharacters().length;
  }

  private beginRoom021FallSequence(): void {
    if (this.room021DropFloor === undefined) {
      throw new Error('Room 0-2.1 drop floor was not created');
    }
    this.fallSequenceActive = true;
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.pendingClimbAxis = 0;
    this.abilityPressed = false;
    this.abilityHeld = false;
    const room = TUTORIAL_ROOMS[2]!;
    for (const character of this.roster.getMembers()) {
      const spawn = crewAbilitiesLab.characters.find(
        ({ id }) => id === character.id,
      );
      if (spawn === undefined) {
        throw new Error(`Room 0-3 has no spawn for ${character.id}`);
      }
      character.reset(
        room.x + TUTORIAL_ROOM_03_LAB_OFFSET_X + spawn.spawn.x,
        TUTORIAL_ROOM_021_START_Y -
          getCharacterDefinition(character.getArchetype()).height / 2,
      );
    }
    this.room021DropFloor.setVisible(false);
    if (
      this.room021DropFloor.body instanceof Phaser.Physics.Arcade.StaticBody
    ) {
      this.room021DropFloor.body.enable = false;
    }
    this.statusHud.setText('THE FLOOR OPENS · CREW FALLING');
  }

  private beginRoom03Transition(): void {
    this.room03TransitionStarted = true;
    this.fallSequenceActive = false;
    this.transitioning = true;
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.keyboardInput.reset();
    this.statusHud.setText('FALLING INTO ROOM 0-3…');
    const room = TUTORIAL_ROOMS[2]!;
    this.scene.start('test-room', {
      tutorialRoom03: true,
      offsetX: TUTORIAL_ROOM_03_LAB_OFFSET_X,
      offsetY: TUTORIAL_ROOM_03_LAB_OFFSET_Y,
      entryY: TUTORIAL_ROOM_03_HANDOFF_Y,
      worldHeight: TUTORIAL_ROOM_HEIGHT,
      // Convert the tutorial-world camera position into the shifted 0-3 lab
      // coordinates. The lab geometry and crew spawns both start at this X.
      cameraScrollX:
        this.cameras.main.scrollX - room.x + TUTORIAL_ROOM_03_LAB_OFFSET_X,
      cameraScrollY: this.cameras.main.scrollY,
    });
  }

  private advanceRoom(): void {
    if (this.roomIndex === 0 && this.ropeLadder.isDeployed()) {
      this.statusHud.setText('F · STOW THE ROPE LADDER BEFORE LEAVING');
      return;
    }
    if (this.roomIndex === TUTORIAL_ROOMS.length - 1) {
      this.complete = true;
      this.statusHud.setText('ALL TUTORIAL ROOMS REACHED · PRESS R TO RESTART');
      return;
    }

    this.speechBubble.clear();
    this.transitioning = true;
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.keyboardInput.reset();
    this.cameras.main.stopFollow();
    const nextRoomIndex = this.roomIndex + 1;
    const nextRoom = TUTORIAL_ROOMS[nextRoomIndex]!;
    const pilotDefinition = getCharacterDefinition('pilot');
    if (nextRoomIndex === 1) {
      this.prepareRoom02Crew(nextRoom.x, pilotDefinition);
      this.ropeLadder.reset();
      this.ropeLadder = this.room02RopeLadder;
      this.room02RopeLadder.reset();
      this.room02BreakableFloor.reset();
      this.room02Weight.reset();
      this.room02PressurePlate.reset();
      this.room02Gate.update(false, this.roster.getMembers());
    } else if (nextRoomIndex === 2) {
      this.prepareRoom021Crew(nextRoom.x);
      this.room021DropFloor?.setVisible(true);
      if (
        this.room021DropFloor?.body instanceof Phaser.Physics.Arcade.StaticBody
      ) {
        this.room021DropFloor.body.enable = true;
      }
    } else {
      this.pilot.reset(
        nextRoom.x + TUTORIAL_ROOM_SPAWN_X,
        TUTORIAL_ROOM_FLOOR_Y - pilotDefinition.height / 2,
      );
      if (this.brute !== undefined) {
        const bruteDefinition = getCharacterDefinition('brute');
        this.brute.reset(
          nextRoom.x + TUTORIAL_ROOM_CREW_SPAWN_X,
          TUTORIAL_ROOM_FLOOR_Y - bruteDefinition.height / 2,
        );
      }
    }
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
    camera.setBounds(room.x, 0, room.width, TUTORIAL_ROOM_HEIGHT);
    const activeCharacter = this.roster.getActive();
    camera.setScroll(
      room.x,
      activeCharacter.visualObject.y -
        camera.height / 2 -
        TUTORIAL_CAMERA_LOOK_ABOVE_PX,
    );
    camera.startFollow(
      activeCharacter.visualObject,
      true,
      0.12,
      0.12,
      0,
      TUTORIAL_CAMERA_LOOK_ABOVE_PX,
    );
  }

  private updateHud(): void {
    const room = TUTORIAL_ROOMS[this.roomIndex]!;
    this.roomHud.setText(`${TUTORIAL_LAB_NAME}  ·  ${room.id}`);
    this.statusHud.setText(
      this.roomIndex === 0
        ? 'PILOT · Move A/D or ←/→ · Jump W/↑/Space · Climb W/S · F stow rope · Reset R'
        : this.roomIndex === 1
          ? '1/2 SWITCH · PILOT F ROPE · BRUTE F SMASH / PUSH · MOVE A/D · JUMP W/↑/SPACE · W/S CLIMB · R RESET'
          : 'CREW · 1 PILOT · 2 BRUTE · 3 TINKERER · Move A/D · Jump W/↑/Space · Switch 1–3 or Q/E · R reset',
    );
  }

  private resetCurrentRoom(): void {
    this.speechBubble.clear();
    this.transitionTween?.stop();
    this.transitionTween = undefined;
    this.transitioning = false;
    this.fallSequenceActive = false;
    this.room03TransitionStarted = false;
    if (this.roomIndex === 0) {
      this.room01RopeLadder.reset();
      this.ropeLadder = this.room01RopeLadder;
      this.seedRopeLadder();
      this.pilot.reset(
        TUTORIAL_ROOM_SPAWN_X,
        TUTORIAL_ROOM_FLOOR_Y - getCharacterDefinition('pilot').height / 2,
      );
    } else if (this.roomIndex === 1 && this.brute !== undefined) {
      const room = TUTORIAL_ROOMS[1]!;
      const bruteDefinition = getCharacterDefinition('brute');
      this.ropeLadder = this.room02RopeLadder;
      this.ropeLadder.reset();
      this.room02BreakableFloor.reset();
      this.room02Weight.reset();
      this.room02PressurePlate.reset();
      this.room02Gate.update(false, this.roster.getMembers());
      this.pilot.reset(
        room.x + TUTORIAL_ROOM_SPAWN_X,
        TUTORIAL_ROOM_02_START_Y - getCharacterDefinition('pilot').height / 2,
      );
      this.brute.reset(
        room.x + TUTORIAL_ROOM_02_BRUTE_SPAWN_X,
        TUTORIAL_ROOM_02_START_Y - bruteDefinition.height / 2,
      );
      this.roster.selectSlot(0);
      this.applyActiveSelection();
    } else if (this.roomIndex === 2) {
      const room = TUTORIAL_ROOMS[2]!;
      const startPositions: Readonly<Record<string, number>> = {
        pilot: TUTORIAL_ROOM_SPAWN_X,
        brute: TUTORIAL_ROOM_02_BRUTE_SPAWN_X,
        tinkerer: 432,
      };
      this.room021DropFloor?.setVisible(true);
      if (
        this.room021DropFloor?.body instanceof Phaser.Physics.Arcade.StaticBody
      ) {
        this.room021DropFloor.body.enable = true;
      }
      this.roster.getMembers().forEach((character) => {
        const archetype = character.getArchetype();
        const definition = getCharacterDefinition(archetype);
        character.reset(
          room.x + (startPositions[archetype] ?? TUTORIAL_ROOM_SPAWN_X),
          TUTORIAL_ROOM_021_START_Y - definition.height / 2,
        );
      });
      this.roster.selectSlot(0);
      this.applyActiveSelection();
    } else {
      const room = TUTORIAL_ROOMS[this.roomIndex]!;
      this.roster.getMembers().forEach((character, index) => {
        character.reset(
          room.x +
            (index === 0 ? TUTORIAL_ROOM_SPAWN_X : TUTORIAL_ROOM_CREW_SPAWN_X),
          TUTORIAL_ROOM_FLOOR_Y -
            getCharacterDefinition(character.id === 'pilot' ? 'pilot' : 'brute')
              .height /
              2,
        );
      });
    }
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.pendingClimbAxis = 0;
    this.abilityPressed = false;
    this.abilityHeld = false;
    this.setCameraToRoom(this.roomIndex);
  }

  private seedRopeLadder(): void {
    this.ropeLadder.seedDeployment(this.pilot, TUTORIAL_ROOM_01_ROPE_LEDGE);
  }

  private resetTutorial(): void {
    this.speechBubble.clear();
    this.transitionTween?.stop();
    this.transitionTween = undefined;
    this.roomIndex = 0;
    this.transitioning = false;
    this.complete = false;
    this.fallSequenceActive = false;
    this.room03TransitionStarted = false;
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.pendingClimbAxis = 0;
    this.abilityPressed = false;
    this.abilityHeld = false;
    this.fixedStepClock.reset();
    this.keyboardInput.reset();
    this.room01RopeLadder.reset();
    this.room02RopeLadder.reset();
    this.ropeLadder = this.room01RopeLadder;
    if (this.brute !== undefined) {
      const body = this.brute.physicsObject.body;
      if (body instanceof Phaser.Physics.Arcade.Body) body.enable = false;
      this.brute.setVisible(false);
      this.brute.reset(TUTORIAL_WORLD_WIDTH + 500, TUTORIAL_ROOM_HEIGHT + 500);
      if (body instanceof Phaser.Physics.Arcade.Body) body.enable = false;
    }
    if (this.tinkerer !== undefined) {
      const body = this.tinkerer.physicsObject.body;
      if (body instanceof Phaser.Physics.Arcade.Body) body.enable = false;
      this.tinkerer.setVisible(false);
      this.tinkerer.reset(
        TUTORIAL_WORLD_WIDTH + 500,
        TUTORIAL_ROOM_HEIGHT + 500,
      );
      if (body instanceof Phaser.Physics.Arcade.Body) body.enable = false;
    }
    this.roster = new CharacterRoster([this.pilot]);
    this.room02BreakableFloor.reset();
    this.room02Weight.reset();
    this.room02PressurePlate.reset();
    this.room02Gate.update(false, []);
    this.pilot.reset(
      TUTORIAL_ROOM_SPAWN_X,
      TUTORIAL_ROOM_FLOOR_Y - getCharacterDefinition('pilot').height / 2,
    );
    this.room021DropFloor?.setVisible(true);
    if (
      this.room021DropFloor?.body instanceof Phaser.Physics.Arcade.StaticBody
    ) {
      this.room021DropFloor.body.enable = true;
    }
    this.seedRopeLadder();
    this.setCameraToRoom(0);
    this.updateHud();
    this.showDialogue(
      this.pilot,
      PILOT_OPENING_LINE,
      PILOT_OPENING_LINE_DURATION_MS,
    );
  }

  private showDialogue(
    speaker: PlayerCharacter,
    message: string,
    durationMilliseconds: number,
  ): void {
    this.speechBubble.show(speaker.visualObject, message, durationMilliseconds);
  }
}
