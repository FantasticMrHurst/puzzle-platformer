import { InteractionPrompt } from '../../rendering/InteractionPrompt';
import { LevelCard, CARD_DURATION_MS, CARD_FADE_MS } from '../../ui/LevelCard';
import { showCrewDialogue } from '../../ui/CrewDialogue';
import { addUpperCavern } from '../../rendering/UpperCavern';
import { createArchiveInterior } from '../../rendering/ArchiveInterior';
import Phaser from 'phaser';
import { ArchiveEffects } from '../../audio/ArchiveEffects';
import { audioMix } from '../../audio/AudioMix';
import { CrewLandingAudio } from '../../audio/CrewLandingAudio';
import { Room02Audio } from '../../audio/Room02Audio';
import { SceneAudioLoop } from '../../audio/SceneAudioLoop';
import forestMusic from '../../assets/audio/areas/forest.mp3';
import { addAmbientMotes } from '../../rendering/AmbientMotes';

import { drawPowerSign } from '../../rendering/PowerMarkings';
import {
  preloadArchive,
  addArchive,
  addArchiveSurface,
} from '../../rendering/ArchiveStation';
import type { MovementDebugSnapshot } from '../../debug/MovementDebugSnapshot';
import { calculateExitProgress } from '../../environment/ExitProgress';
import { BreakableBarrier } from '../../environment/BreakableBarrier';
import { Gate } from '../../environment/Gate';
import { GrowthNode } from '../../environment/GrowthNode';
import { LevelExit } from '../../environment/LevelExit';
import { MechanismConsole } from '../../environment/MechanismConsole';
import { PoweredBridge } from '../../environment/PoweredBridge';
import { PlantStructure } from '../../environment/PlantStructure';
import { TinkererPlugPuzzle } from '../../environment/TinkererPlugPuzzle';
import { PressurePlate } from '../../environment/PressurePlate';
import { PushableBlock } from '../../environment/PushableBlock';
import { RopeLadder } from '../../environment/RopeLadder';
import { ServiceLift } from '../../environment/ServiceLift';
import { SmashablePulley } from '../../environment/SmashablePulley';
import { ToggleSwitch } from '../../environment/ToggleSwitch';
import {
  CREW_ARCHETYPES,
  getCharacterDefinition,
} from '../../entities/CharacterCatalog';
import { CharacterRoster } from '../../entities/CharacterRoster';
import { PlayerCharacter } from '../../entities/PlayerCharacter';
import { TinkererCompanion } from '../../entities/TinkererCompanion';
import { RangerShot } from '../../entities/RangerShot';
import { RangedTarget } from '../../environment/RangedTarget';
import { NEUTRAL_AIM_INTENT, type AimIntent } from '../../input/AimIntent';
import { KeyboardAimInput } from '../../input/KeyboardAimInput';
import { KeyboardAbilityInput } from '../../input/KeyboardAbilityInput';
import { KeyboardCharacterSelectionInput } from '../../input/KeyboardCharacterSelectionInput';
import { KeyboardInput } from '../../input/KeyboardInput';
import { KeyboardRoomInput } from '../../input/KeyboardRoomInput';
import {
  NEUTRAL_PLAYER_INTENT,
  type PlayerIntent,
  type RawPlayerInput,
} from '../../input/PlayerIntent';
import { StandardGamepadInput } from '../../input/StandardGamepadInput';
import { TutorialCoop, playerControls } from '../TutorialCoop';
import { TutorialView } from '../TutorialView';
import { PauseMenu } from '../../ui/PauseMenu';
import { archiveDeckBands } from '../../levels/archiveDeckEdge';
import { getLevelSource } from '../../levels/LevelCatalog';
import {
  TUTORIAL_ROOM_03_DOOR_HEIGHT,
  TUTORIAL_ROOM_03_DOOR_X,
  TUTORIAL_ROOM_03_EXIT_DECK_X,
  TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION,
  TUTORIAL_ROOM_03_MAIN_DECK_WIDTH,
  TUTORIAL_ROOM_03_PRESSURE_PLATE_X,
  TUTORIAL_ROOM_03_START_PILLAR_SHIFT_X,
  TUTORIAL_ROOM_03_CONTINUATION_WALL,
  TUTORIAL_ROOM_03_PULLEY_PLATFORM,
  TUTORIAL_ROOMS,
} from '../../levels/tutorialLab';
import {
  TUTORIAL_ROOM_021_EXIT,
  TUTORIAL_ROOM_021_START_Y,
  TUTORIAL_ROOM_021_TERRAIN,
  TUTORIAL_ROOM_021_DROP_START_X,
  TUTORIAL_ROOM_021_DROP_WIDTH,
  TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS,
} from '../../levels/tutorialRoom021';
import {
  CREW_ABILITIES_LAB_ID,
  CREW_ABILITIES_LAYOUT,
} from '../../levels/crewAbilitiesLab';
import { loadLevelData } from '../../levels/LevelLoader';
import hubData from '../../levels/data/hub.json';
import { HUB_ID } from '../../levels/LevelIds';
import { addExitLights } from '../../rendering/ExitLights';
import { addHubScenery, preloadHubScenery } from '../../rendering/HubScenery';
import { drawHub } from '../../rendering/Hub';
import type {
  LevelData,
  StaticGeometryData,
  SurfaceKind,
} from '../../levels/LevelSchema';
import { MovementDebugOverlay } from '../../ui/MovementDebugOverlay';
import { FixedStepClock, GAMEPLAY_STEP_SECONDS } from '../FixedStepClock';
import {
  getPlatformCameraOffsetY,
  PLATFORM_CAMERA_LOOK_ABOVE_PX,
  startPlatformCameraFollow,
} from '../PlatformCamera';
import { publishTestState } from '../TestProbe';

const SURFACE_COLORS: Readonly<Record<SurfaceKind, number>> = {
  ground: 0x334155,
  platform: 0x0f766e,
  wall: 0x7c3aed,
};
const GAMEPLAY_STEP_HZ = Math.round(1 / GAMEPLAY_STEP_SECONDS);

interface TutorialRoom03Handoff {
  readonly offsetX: number;
  readonly worldOffsetX?: number;
  readonly offsetY: number;
  readonly entryY?: number;
  readonly worldHeight: number;
  readonly cameraScrollX: number;
  readonly cameraScrollY: number;
  readonly cameraOverview?: boolean;
  readonly tutorialRoom021Start?: boolean;
  readonly cavernMusic?: Phaser.Sound.BaseSound;
}

export class TestRoomScene extends Phaser.Scene {
  private readonly fixedStepClock = new FixedStepClock();
  private staticGeometry!: Phaser.Physics.Arcade.StaticGroup;
  private roster!: CharacterRoster<PlayerCharacter>;
  private tinkererCompanions: TinkererCompanion[] = [];
  private keyboardInput!: KeyboardInput;
  private aimInput!: KeyboardAimInput;
  private abilityInput!: KeyboardAbilityInput;
  private selectionInput!: KeyboardCharacterSelectionInput;
  private roomInput!: KeyboardRoomInput;
  private gamepadInput?: StandardGamepadInput;
  private readonly coop = new TutorialCoop();
  private view?: TutorialView;
  private pauseMenu?: PauseMenu;
  private gamepadPrimaryHeld = false;
  private level!: LevelData;
  private archiveLights?: ReturnType<typeof addExitLights>;
  private hubLights?: ReturnType<typeof drawHub>;
  private exitPresentation?: LevelExit;
  private pressurePlates: PressurePlate[] = [];
  private toggleSwitches: ToggleSwitch[] = [];
  private gates: Gate[] = [];
  private pushableBlocks: PushableBlock[] = [];
  private mechanismConsoles: MechanismConsole[] = [];
  private poweredBridges: PoweredBridge[] = [];
  private rangedTargets: RangedTarget[] = [];
  private rangerShots: RangerShot[] = [];
  private growthNodes: GrowthNode[] = [];
  private plantStructures: PlantStructure[] = [];
  private tinkererPlugPuzzles: TinkererPlugPuzzle[] = [];
  private ropeLadder?: RopeLadder;
  private breakableFloor?: BreakableBarrier;
  private smashablePulley?: SmashablePulley;
  private tank?: BreakableBarrier;
  private archive?: ReturnType<typeof createArchiveInterior>;
  private rescueFocus?: Phaser.GameObjects.Image;
  private exitMs = 0;
  private levelCard?: LevelCard;
  private secretWall?: BreakableBarrier;
  private counterweight?: PushableBlock;
  private serviceLift?: ServiceLift;
  private completionText!: Phaser.GameObjects.Text;
  private pendingIntent: PlayerIntent = {
    moveX: 0,
    jumpPressed: false,
    jumpHeld: false,
    jumpReleased: false,
  };
  private debugOverlay!: MovementDebugOverlay;
  private debugToggleKey!: Phaser.Input.Keyboard.Key;
  private lastSampledIntent: PlayerIntent = {
    moveX: 0,
    jumpPressed: false,
    jumpHeld: false,
    jumpReleased: false,
  };
  private stepsThisFrame = 0;
  private totalSimulationSteps = 0;
  private totalRenderedFrames = 0;
  private exitArrivedCount = 0;
  private roomComplete = false;
  private primaryAbilityHeld = false;
  private primaryAbilityPressed = false;
  private aimIntent: AimIntent = NEUTRAL_AIM_INTENT;
  private tutorialRoom03 = false;
  private hubMusic?: SceneAudioLoop;
  private archiveEffects?: ArchiveEffects;
  private landingAudio!: CrewLandingAudio;
  private cavernAudio?: Room02Audio;
  private tutorialRoom03Handoff?: TutorialRoom03Handoff;
  private tutorialRoom021Start = false;
  private tutorialRoom021DropFloor?: Phaser.GameObjects.Rectangle;
  private tutorialRoom021Exit?: Phaser.Geom.Rectangle;
  private hatchLineup?: {
    character: PlayerCharacter;
    from: number;
    to: number;
  }[];
  private landingHint?: InteractionPrompt;
  private lineupSeconds = 0;
  private tutorialRoom021FallStarted = false;
  private tutorialRoom021Landed = false;
  private tutorialBasementSpawns?: LevelData['characters'];
  private cavern?: ReturnType<typeof addUpperCavern>;

  public constructor(key = 'test-room') {
    super(key);
  }

  private get isHub(): boolean {
    return this.scene.key === HUB_ID;
  }

  private get usesTutorialCamera(): boolean {
    return (
      this.isHub ||
      (this.tutorialRoom03 && !this.tutorialRoom03Handoff?.cameraOverview)
    );
  }

  public init(data: unknown): void {
    this.hatchLineup = undefined;
    this.landingHint = undefined;
    this.tutorialRoom021Landed = false;
    this.tutorialRoom021FallStarted = false;
    this.cavern = undefined;
    this.archive = undefined;
    this.rescueFocus = undefined;
    this.tank = undefined;
    this.exitMs = 0;
    this.roomComplete = false;
    this.tutorialRoom03 =
      typeof data === 'object' &&
      data !== null &&
      'tutorialRoom03' in data &&
      data.tutorialRoom03 === true;
    this.tutorialRoom03Handoff = readTutorialRoom03Handoff(data);
    this.tutorialRoom021Start =
      typeof data === 'object' &&
      data !== null &&
      'tutorialRoom021Start' in data &&
      data.tutorialRoom021Start === true;
  }

  public preload(): void {
    CrewLandingAudio.preload(this);
    if (this.isHub) preloadHubScenery(this);
    if (this.isHub && !this.cache.audio.exists('room01-music'))
      this.load.audio('room01-music', forestMusic);
    if (this.tutorialRoom03) Room02Audio.preloadMusic(this);
    if (this.tutorialRoom03) {
      preloadArchive(this);
      ArchiveEffects.preload(this);
    }
  }
  public create(): void {
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.clearLevelCard(),
    );
    if (this.isHub) this.cameras.main.fadeIn(CARD_FADE_MS);
    this.landingAudio = new CrewLandingAudio(this);
    this.archiveEffects = this.tutorialRoom03
      ? new ArchiveEffects(this)
      : undefined;
    this.cavernAudio = this.tutorialRoom03
      ? new Room02Audio(this, this.tutorialRoom03Handoff?.cavernMusic)
      : undefined;
    this.hubMusic = this.isHub
      ? new SceneAudioLoop(this, 'room01-music', 'music', audioMix.music.forest)
      : undefined;
    const params = new URLSearchParams(window.location.search);
    const selectedLevel = this.isHub
      ? { data: hubData, source: 'hub.json' }
      : getLevelSource(
          this.tutorialRoom03 ? CREW_ABILITIES_LAB_ID : params.get('level'),
        );
    const loadedLevel = loadLevelData(selectedLevel.data, selectedLevel.source);
    const roomLevel =
      this.tutorialRoom03Handoff === undefined
        ? loadedLevel
        : offsetCrewAbilitiesLevel(
            loadedLevel,
            this.tutorialRoom03Handoff.offsetX,
            this.tutorialRoom03Handoff.offsetY,
            this.tutorialRoom03Handoff.worldHeight,
          );
    const transformedLevel =
      this.tutorialRoom021Start &&
      this.tutorialRoom03Handoff?.worldOffsetX !== undefined
        ? offsetLevelX(roomLevel, this.tutorialRoom03Handoff.worldOffsetX)
        : roomLevel;
    const testGatherAtExit =
      import.meta.env.MODE === 'test' && params.get('testDrop') === '1';
    this.level = this.tutorialRoom021Start
      ? addTutorialRoom021Entry(transformedLevel, testGatherAtExit)
      : transformedLevel;
    if (this.tutorialRoom021Start) {
      this.tutorialBasementSpawns = transformedLevel.characters;
      if (!testGatherAtExit && params.get('guide') !== 'off')
        this.events.once(Phaser.Scenes.Events.CREATE, () =>
          showCrewDialogue(this, '0-3', () =>
            this.cavernAudio?.updateMusic(true),
          ),
        );
    }
    this.gamepadInput =
      this.isHub ||
      this.level.tinkererPlugs.length > 0 ||
      this.level.id === 'relay-station' ||
      this.level.id === CREW_ABILITIES_LAB_ID
        ? new StandardGamepadInput()
        : undefined;
    this.fixedStepClock.reset();

    if (this.input.keyboard === null) {
      throw new Error('Keyboard input is unavailable');
    }
    this.keyboardInput = new KeyboardInput(this.input.keyboard);
    this.aimInput = new KeyboardAimInput(this.input.keyboard);
    this.abilityInput = new KeyboardAbilityInput(this.input.keyboard);
    this.selectionInput = new KeyboardCharacterSelectionInput(
      this.input.keyboard,
    );
    this.roomInput = new KeyboardRoomInput(this.input.keyboard);
    this.debugToggleKey = this.input.keyboard.addKey(
      Phaser.Input.Keyboard.KeyCodes.F3,
    );
    this.staticGeometry = this.physics.add.staticGroup();

    this.configureWorld(this.level);
    if (this.isHub) addHubScenery(this, this.level);
    else if (!this.tutorialRoom03) this.createBackdrop(this.level);
    if (this.tutorialRoom021Start) this.cavern = addUpperCavern(this);
    if (this.tutorialRoom03) addArchive(this, this.getTutorialRoom03Offset());
    const left = this.tutorialRoom021Start ? TUTORIAL_ROOMS[2].x : 0;
    const { width, height } = this.level.world;
    addAmbientMotes(this, 'machinery', {
      x: left,
      y: 0,
      width: width - left,
      height,
    });
    this.level.staticGeometry.forEach((geometry) => {
      const rectangle = this.createStaticGeometry(geometry);
      if (geometry.id === 'room-021-drop-floor') {
        this.tutorialRoom021DropFloor = rectangle;
      }
    });
    this.pressurePlates = this.level.pressurePlates.map(
      (plate) => new PressurePlate(this, plate),
    );
    this.toggleSwitches = this.level.toggleSwitches.map(
      (toggle) => new ToggleSwitch(this, toggle),
    );
    this.gates = this.level.gates.map((gate) => new Gate(this, gate));
    this.pushableBlocks = this.level.pushableBlocks.map(
      (block) => new PushableBlock(this, block),
    );
    if (this.level.id === CREW_ABILITIES_LAB_ID) {
      const {
        barrier,
        pulleyBarrel,
        pulleyWheel,
        counterweight,
        tutorialCounterweight,
        lift,
        power,
      } = CREW_ABILITIES_LAYOUT;
      const offset = this.getTutorialRoom03Offset();
      if (this.tutorialRoom03) {
        this.smashablePulley = new SmashablePulley(
          this,
          offsetRectangle({ ...pulleyBarrel, x: 900 }, offset.x, offset.y),
          {
            ...pulleyWheel,
            x: 1_516 + offset.x,
            y: 280 + offset.y,
            mountX: 1_516 + offset.x,
            mountY: 260 + offset.y,
          },
        );
      } else {
        this.breakableFloor = new BreakableBarrier(
          this,
          offsetRectangle(barrier, offset.x, offset.y),
        );
      }
      this.secretWall = this.createSecretAlcove();
      const counterweightData = this.tutorialRoom03
        ? tutorialCounterweight
        : counterweight;
      this.counterweight = new PushableBlock(
        this,
        {
          ...counterweightData,
          x: counterweightData.x + offset.x,
          y: counterweightData.y + offset.y,
          maxPushX: counterweightData.maxPushX + offset.x,
        },
        {
          horizontalLimits: this.tutorialRoom03
            ? {
                minX: offset.x,
                maxX: this.level.world.width - counterweightData.width,
              }
            : undefined,
        },
      );
      this.serviceLift = new ServiceLift(this, {
        width: lift.width,
        x:
          lift.x +
          offset.x +
          (this.tutorialRoom03 ? TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION : 0),
        stops: [
          lift.stops[0] + offset.y,
          lift.stops[1] + offset.y,
          lift.stops[2] + offset.y,
        ],
        control: this.tutorialRoom03
          ? 'station'
          : { callX: lift.callX + offset.x },
      });
      if (!this.tutorialRoom03) {
        power.signs.forEach((sign) =>
          drawPowerSign(this, {
            ...sign,
            x: sign.x + offset.x,
            floorY: sign.floorY + offset.y,
          }),
        );
      }
      this.pushableBlocks.push(this.counterweight);
      if (this.breakableFloor !== undefined) {
        this.physics.add.collider(
          this.counterweight.physicsObject,
          this.breakableFloor.physicsObject,
        );
      }
    }
    this.mechanismConsoles = this.level.mechanismConsoles.map(
      (consoleData) => new MechanismConsole(this, consoleData),
    );
    this.poweredBridges = this.level.poweredBridges.map(
      (bridge) => new PoweredBridge(this, bridge),
    );
    this.rangedTargets = this.level.rangedTargets.map(
      (target) => new RangedTarget(this, target),
    );
    this.growthNodes = this.level.growthNodes.map(
      (node) => new GrowthNode(this, node),
    );
    this.plantStructures = this.level.plantStructures.map(
      (structure) => new PlantStructure(this, structure),
    );
    const crew = this.level.characters.map(({ archetype }) =>
      getCharacterDefinition(archetype),
    );
    this.ropeLadder = crew.some(({ abilities }) =>
      abilities.includes('deploy-rope'),
    )
      ? new RopeLadder(
          this,
          this.level,
          {
            width: Math.max(...crew.map(({ width }) => width)),
            height: Math.max(...crew.map(({ height }) => height)),
          },
          () =>
            [
              ...this.gates,
              ...this.poweredBridges,
              ...this.plantStructures,
              ...this.pushableBlocks,
              this.breakableFloor,
              this.smashablePulley,
              this.secretWall,
              this.serviceLift,
            ].flatMap((object) => {
              const geometry = object?.physicsObject;
              const body = geometry?.body;
              return geometry !== undefined &&
                (body instanceof Phaser.Physics.Arcade.Body ||
                  body instanceof Phaser.Physics.Arcade.StaticBody) &&
                body.enable
                ? [geometry.getBounds()]
                : [];
            }),
        )
      : undefined;
    this.tinkererPlugPuzzles = this.level.tinkererPlugs.map((plug) => {
      const groundY = this.level.staticGeometry
        .filter(
          (geometry) =>
            geometry.surface === 'ground' &&
            geometry.y >= plug.plugStart.y &&
            plug.plugStart.x >= geometry.x &&
            plug.plugStart.x <= geometry.x + geometry.width,
        )
        .map(({ y }) => y)
        .sort((a, b) => a - b)[0];
      const floorY = groundY ?? this.level.world.height;
      const { power } = CREW_ABILITIES_LAYOUT;
      if (this.level.id !== CREW_ABILITIES_LAB_ID || plug.id !== power.plugId) {
        return new TinkererPlugPuzzle(this, plug, floorY);
      }
      const offset = this.getTutorialRoom03Offset();
      const offsetX = offset.x + TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION;
      if (this.tutorialRoom03)
        return new TinkererPlugPuzzle(this, plug, floorY, 'archive', (cue) =>
          this.archiveEffects?.play(cue),
        );
      return new TinkererPlugPuzzle(this, plug, floorY, {
        ...power.outlets,
        decoys: power.outlets.decoys.map((outlet) => ({
          ...outlet,
          position: offsetPosition(outlet.position, offsetX, offset.y),
        })),
      });
    });
    if (this.isHub) {
      this.hubLights = drawHub(this, this.level);
    } else {
      this.exitPresentation = new LevelExit(
        this,
        this.level.exit,
        this.level.characters.length,
      );
      if (this.tutorialRoom03) {
        const origin = this.getTutorialRoom03Offset();
        this.archive = createArchiveInterior(
          this,
          origin,
          this.level.pressurePlates.find(
            (plate) => plate.id === 'weight-plate',
          )!,
          (cue) => this.archiveEffects?.play(cue),
        );
        // Backdrop target only. Never register the tank with terrain or ladder collisions.
        this.tank = new BreakableBarrier(this, {
          x: origin.x + 2870,
          y: origin.y + 873,
          width: 72,
          height: 76,
        });
        this.tank.hideBlockout();
        this.secretWall?.hideBlockout();
        this.counterweight?.hideBlockout();
        this.gates[0]?.hideBlockout();
        this.pressurePlates[0]?.hideBlockout();
        this.exitPresentation.hideBlockout();
        const { x, y, width } = this.level.exit;
        this.archiveLights = addExitLights(
          this,
          x + width / 2,
          y - 14,
          3,
          'right',
        );
      } else this.createSpawnMarkers(this.level);
    }
    this.createCharacters(this.level);
    this.advanceArchive(0);
    this.createPushableBlockColliders();
    if (this.tutorialRoom03Handoff !== undefined) {
      const camera = this.cameras.main;
      camera.setScroll(
        camera.clampX(this.tutorialRoom03Handoff.cameraScrollX),
        camera.clampY(this.tutorialRoom03Handoff.cameraScrollY),
      );
      if (!this.tutorialRoom021Start)
        this.roster
          .getMembers()
          .forEach((character) => character.setFallPose(true));
    }
    this.updateGates();
    if (
      import.meta.env.MODE === 'test' &&
      this.tutorialRoom03 &&
      params.get('testHubExit') === '1'
    ) {
      // Two characters wait inside the real exit while the player walks Pilot in.
      const { x, y, height } = this.level.exit;
      this.roster
        .getMembers()
        .forEach((character, index) =>
          character.placeFeetAt(
            x + (index === 0 ? -80 : index * 72),
            y + height,
          ),
        );
    }
    if (
      import.meta.env.MODE === 'test' &&
      this.tutorialRoom03 &&
      params.get('testPlug') === '1'
    ) {
      const { plugStart } = this.level.tinkererPlugs[0]!;
      this.roster
        .getMembers()
        .find((actor) => actor.hasAbility('route-power'))
        ?.placeFeetAt(plugStart.x - 48, plugStart.y);
    }
    if (
      import.meta.env.MODE === 'test' &&
      this.tutorialRoom03 &&
      params.get('testDeckDrop') === '1'
    ) {
      const deck = this.level.staticGeometry.find(
        ({ id }) => id === 'main-deck',
      )!;
      const slot = this.roster
        .getMembers()
        .findIndex((actor) => actor.hasAbility('route-power'));
      this.roster.selectSlot(slot);
      this.roster
        .getActive()
        .placeFeetAt(deck.x + deck.width + 30, deck.y + 144);
    }
    if (!this.usesTutorialCamera) this.createHud(this.level);
    if (this.tutorialRoom021Start) {
      this.tutorialRoom021Exit = new Phaser.Geom.Rectangle(
        TUTORIAL_ROOMS[2]!.x + TUTORIAL_ROOM_021_EXIT.x,
        TUTORIAL_ROOM_021_EXIT.y,
        TUTORIAL_ROOM_021_EXIT.width,
        TUTORIAL_ROOM_021_EXIT.height,
      );
    }
    this.debugOverlay = new MovementDebugOverlay(this);
    this.coop.reset();
    this.view = this.usesTutorialCamera ? new TutorialView(this) : undefined;
    if (this.tutorialRoom03 && this.view) {
      for (const item of this.children.list) {
        if (
          item instanceof Phaser.GameObjects.Text &&
          item.scrollFactorX === 1 &&
          item.depth === 6
        )
          item.setFontSize(20).setDepth(8);
      }
    }
    this.pauseMenu = this.view
      ? new PauseMenu(this, () => this.roster.getMembers().length > 1)
      : undefined;
    if (this.tutorialRoom03Handoff?.cameraOverview === true) {
      this.cameras.main.stopFollow();
      this.cameras.main.setZoom(0.35);
      this.cameras.main.setScroll(this.tutorialRoom03Handoff.offsetX, 0);
    }

    if (
      import.meta.env.DEV &&
      this.level.id === CREW_ABILITIES_LAB_ID &&
      params.get('tune') === '1'
    ) {
      const keyboard = this.input.keyboard;
      let closed = false;
      let dispose: (() => void) | undefined;
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
        closed = true;
        dispose?.();
      });
      void import('../../dev/CrewTuningPanel').then(
        ({ mountCrewTuningPanel }) => {
          if (closed) return;
          dispose = mountCrewTuningPanel({
            gravity: this.physics.world.gravity.y,
            apply: ({ movement, art, room }) => {
              for (const character of this.roster.getMembers()) {
                const member = CREW_ARCHETYPES.find(
                  (id) => id === character.getArchetype(),
                );
                if (member === undefined) continue;
                character.setMovementConfig(movement[member]);
                const tuning = art[member];
                if (tuning !== undefined) character.setPoseTuning(tuning);
              }
              this.physics.world.gravity.y = room.gravity;
              if (this.ropeLadder !== undefined)
                this.ropeLadder.climbSpeed = room.climbSpeed;
              if (this.smashablePulley !== undefined)
                this.smashablePulley.breakReach = room.breakReach;
              if (this.breakableFloor !== undefined)
                this.breakableFloor.breakReach = room.breakReach;
              if (this.secretWall !== undefined)
                this.secretWall.breakReach = room.breakReach;
              if (this.serviceLift !== undefined)
                this.serviceLift.travelSpeed = room.liftSpeed;
            },
            restart: () => this.resetRoomToCheckpoint(),
            setEditing: (editing) => {
              if (keyboard.enabled === !editing) return;
              keyboard.resetKeys();
              keyboard.enabled = !editing;
              if (editing) {
                keyboard.disableGlobalCapture();
                this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
                this.primaryAbilityPressed = false;
              } else {
                keyboard.enableGlobalCapture();
              }
            },
            resize: () => {
              this.scale.getParentBounds();
              this.scale.refresh();
            },
          });
        },
      );
    }
  }

  public override update(_time: number, delta: number): void {
    this.totalRenderedFrames += 1;
    const gamepad = this.gamepadInput?.sample();
    if (this.view) this.coop.sample(this.roster, !this.pauseMenu?.twoPlayers);
    this.gamepadPrimaryHeld = gamepad?.primaryHeld ?? false;

    if (Phaser.Input.Keyboard.JustDown(this.debugToggleKey)) {
      this.debugOverlay.toggle();
    }
    const reset =
      this.roomInput.readIntent().resetPressed ||
      (this.pauseMenu ? this.pauseMenu.takeReset() : gamepad?.menuPressed);
    if (reset) {
      this.resetRoomToCheckpoint();
    }

    this.captureSelectionInput(reset ? 0 : gamepad?.cycleDirection);
    this.captureMovementInput(gamepad?.movement);
    if (
      this.rescueFocus &&
      (this.pendingIntent.moveX ||
        this.pendingIntent.jumpPressed ||
        this.coop.intent.moveX ||
        this.coop.intent.jumpPressed)
    )
      this.archive?.rescue.skip();
    this.aimIntent = this.aimInput.readIntent();
    const wasPrimaryHeld = this.primaryAbilityHeld;
    this.primaryAbilityHeld = this.abilityInput.readPrimaryHeld(
      this.gamepadPrimaryHeld,
    );
    const primaryPressed = this.abilityInput.readPrimaryPressed(
      gamepad?.primaryPressed,
    );
    this.primaryAbilityPressed ||=
      primaryPressed && (!wasPrimaryHeld || !this.gamepadPrimaryHeld);
    const climbAxis =
      this.ropeLadder === undefined
        ? 0
        : this.keyboardInput.readClimbAxis(gamepad?.climbAxis);
    const characters = this.roster.getMembers();
    const plateOccupants =
      this.counterweight === undefined
        ? characters
        : [...characters, this.counterweight];
    const brute = this.tutorialRoom03
      ? characters.find((character) => character.getArchetype() === 'brute')
      : undefined;

    this.stepsThisFrame = this.fixedStepClock.advance(
      this.game.loop.rawDelta / 1_000,
      () => {
        if (this.tutorialRoom03 && this.roomComplete) {
          const doorHoldMs = 1000;
          const transferMs = doorHoldMs + CARD_DURATION_MS - CARD_FADE_MS;
          if (this.exitMs >= transferMs) return;
          this.exitMs += GAMEPLAY_STEP_SECONDS * 1000;
          this.advanceArchive(GAMEPLAY_STEP_SECONDS * 1000);
          if (this.exitMs > doorHoldMs) {
            this.levelCard ??= new LevelCard('hub');
            this.levelCard.draw(Math.min(this.exitMs, transferMs) - doorHoldMs);
          }
          if (this.exitMs >= transferMs) this.scene.start(HUB_ID);
          return;
        }
        const activeCharacter = this.roster.getActive();
        const partner = this.coop.partner;
        let plugActor: PlayerCharacter | undefined;
        const useAbility = (actor: PlayerCharacter) => {
          if (this.applyPrimaryAbility(actor) === 'plug') plugActor = actor;
        };
        // Keep consuming input edges, but neither player can steer onto a lip
        // or deploy a ladder while the crew is lining up or falling.
        const inDrop =
          this.hatchLineup !== undefined ||
          (this.tutorialRoom021FallStarted && !this.tutorialRoom021Landed);
        const first = inDrop
          ? undefined
          : playerControls(
              activeCharacter,
              this.ropeLadder,
              this.pendingIntent,
              climbAxis,
              this.primaryAbilityPressed,
              useAbility,
            );
        const second =
          !inDrop && partner
            ? playerControls(
                partner,
                this.ropeLadder,
                this.coop.intent,
                this.coop.climbAxis,
                this.coop.primaryPressed,
                useAbility,
              )
            : undefined;
        const controlsFor = (character: PlayerCharacter) =>
          character === activeCharacter
            ? first
            : character === partner
              ? second
              : undefined;
        this.toggleSwitches.forEach((toggle) => toggle.update(activeCharacter));
        characters.forEach((character) => {
          const controls = controlsFor(character);
          const intent = controls?.intent ?? NEUTRAL_PLAYER_INTENT;
          character.prepareSimulationStep(
            GAMEPLAY_STEP_SECONDS,
            intent,
            character.isShocked()
              ? undefined
              : this.ropeLadder?.prepare(
                  character,
                  controls?.climbAxis ?? 0,
                  intent.moveX,
                  GAMEPLAY_STEP_SECONDS,
                ),
            this.ropeLadder?.isCasting(character),
          );
        });
        this.ropeLadder?.advance(GAMEPLAY_STEP_SECONDS);
        this.tinkererCompanions.forEach((companion) =>
          companion.prepareSimulationStep(GAMEPLAY_STEP_SECONDS),
        );
        const mover =
          partner?.getArchetype() === 'brute' ? partner : activeCharacter;
        const gripHeld =
          mover === partner ? this.coop.primaryHeld : this.primaryAbilityHeld;
        const grippedBlock =
          this.pushableBlocks.find((block) =>
            block.getGripDirection(mover.id),
          ) ??
          this.pushableBlocks.find((block) =>
            block.canStartGrip(this.isSignalActive(block.data.channel), mover),
          );
        for (const block of this.pushableBlocks) {
          block.prepareStep(
            this.isSignalActive(block.data.channel),
            mover,
            block === grippedBlock && gripHeld,
            GAMEPLAY_STEP_SECONDS,
          );
        }
        const gripDirection = grippedBlock?.getGripDirection(mover.id) ?? 0;
        this.mechanismConsoles.forEach((consoleObject) =>
          consoleObject.update(activeCharacter),
        );
        this.growthNodes.forEach((node) => node.update(activeCharacter));
        this.rangerShots = this.rangerShots.filter((shot) =>
          shot.advance(GAMEPLAY_STEP_SECONDS, this.rangedTargets),
        );
        this.poweredBridges.forEach((bridge) =>
          bridge.setExtended(this.isSignalActive(bridge.data.channel)),
        );
        this.plantStructures.forEach((structure) =>
          structure.setGrown(
            this.growthNodes.some(
              (node) =>
                node.data.channel === structure.data.channel && node.isGrown(),
            ),
          ),
        );
        this.totalSimulationSteps += 1;

        this.serviceLift?.prepare(
          this.tinkererPlugPuzzles.some((plug) => plug.isPowered()),
          GAMEPLAY_STEP_SECONDS,
        );
        this.physics.world.singleStep();
        if (this.serviceLift?.complete()) this.archiveEffects?.play('lift');
        this.pushableBlocks.forEach((block) => block.completeStep());
        if (
          this.smashablePulley !== undefined &&
          this.counterweight !== undefined
        ) {
          this.smashablePulley.advanceRope(
            this.counterweight.physicsObject,
            this.staticGeometry,
            GAMEPLAY_STEP_SECONDS,
          );
        }
        this.roster
          .getMembers()
          .forEach((character) =>
            character.completeSimulationStep(
              GAMEPLAY_STEP_SECONDS,
              character === mover ? gripDirection : 0,
              controlsFor(character)?.intent.moveX ?? 0,
            ),
          );
        this.tinkererCompanions.forEach((companion) =>
          companion.completeSimulationStep(GAMEPLAY_STEP_SECONDS),
        );
        const plugUser =
          partner?.getArchetype() === 'tinkerer' ? partner : activeCharacter;
        let grab = plugActor === plugUser;
        for (const puzzle of this.tinkererPlugPuzzles) {
          const consumed = puzzle.update(plugUser, grab, GAMEPLAY_STEP_SECONDS);
          if (consumed) grab = false;
        }
        this.clearConsumedInputEdges();
        this.coop.clearEdges();
        for (const plate of this.pressurePlates) {
          if (this.tutorialRoom03 && plate.data.id === 'weight-plate') {
            const weightOccupants = [];
            if (brute?.getContacts().grounded) weightOccupants.push(brute);
            if (this.counterweight && !this.counterweight.isFalling()) {
              weightOccupants.push(this.counterweight);
            }
            plate.update(weightOccupants);
          } else {
            plate.update(plateOccupants);
          }
        }
        this.updateGates();
        this.updateTutorialRoom021Fall();

        if (
          this.roster
            .getMembers()
            .some((character) =>
              character.isBelow(this.level.world.height + 64),
            )
        ) {
          this.resetRoomToCheckpoint();
        } else {
          this.updateExitProgress();
          this.advanceArchive(GAMEPLAY_STEP_SECONDS * 1000);
        }
      },
    );
    this.cavernAudio?.updateMusic(!this.roomComplete);
    this.hubMusic?.update(true);
    this.hubLights?.(this.roster.getMembers());
    if (this.landingHint && this.ropeLadder?.isDeployed()) {
      this.landingHint.hide();
      this.landingHint = undefined;
    }
    const interpolationAlpha = this.fixedStepClock.getInterpolationAlpha();
    this.roster
      .getMembers()
      .forEach((character) => character.render(interpolationAlpha));
    this.tinkererCompanions.forEach((companion) => companion.render());
    this.cavern?.advance(delta);
    this.view?.update(this.roster, this.coop.partner, delta, this.rescueFocus);
    this.ropeLadder?.render(
      this.coop.partner?.getArchetype() === 'pilot'
        ? this.coop.partner
        : this.roster.getActive(),
    );
    this.smashablePulley?.render(
      this.counterweight?.physicsObject,
      this.coop.partner?.getArchetype() === 'brute'
        ? this.coop.partner
        : this.roster.getActive(),
    );
    this.serviceLift?.showControls(
      this.coop.partner?.getArchetype() === 'tinkerer'
        ? this.coop.partner
        : this.roster.getActive(),
    );
    this.tinkererPlugPuzzles.forEach((puzzle) => puzzle.render());

    const snapshot = this.createDebugSnapshot();
    if (this.usesTutorialCamera) {
      this.cameras.main.setFollowOffset(
        0,
        getPlatformCameraOffsetY(snapshot.velocity.y),
      );
    }
    this.debugOverlay.update(snapshot);
    publishTestState({
      scene: this.scene.key,
      debugOverlayVisible: this.debugOverlay.isVisible(),
      activeCharacterId: this.roster.getActive().id,
      roomComplete: this.roomComplete,
      exit: {
        arrivedCount: this.exitArrivedCount,
        requiredCount: this.roster.getMembers().length,
      },
      roster: this.roster.getMembers().map((character) => ({
        id: character.id,
        active: character === this.roster.getActive(),
        position: character.getDebugState().position,
      })),
      movement: snapshot,
      carryingPlug: this.roster.getActive().getPlugGrip() !== undefined,
      plugPowered: this.tinkererPlugPuzzles.some((plug) => plug.isPowered()),
      ...(this.tutorialRoom021Start
        ? {
            tutorial: {
              roomId: '0-2.1',
              transitioning: false,
              cameraScrollX: this.cameras.main.scrollX,
              partnerId: this.coop.partner?.id,
              splitProgress: this.view?.splitProgress,
              cameraScrollY: this.cameras.main.scrollY,
              ladderDeployed: this.ropeLadder?.isDeployed() ?? false,
              cameraBounds: {
                x: this.cameras.main.getBounds().x,
                width: this.cameras.main.getBounds().width,
              },
              sectionId: this.tutorialRoom021Landed ? '0-3' : '0-2.1',
              fallStarted: this.tutorialRoom021FallStarted,
              landed: this.tutorialRoom021Landed,
              worldHeight: this.level.world.height,
              landingWalls: this.level.staticGeometry
                .filter(({ id }) => id === 'shaft-west' || id === 'shaft-east')
                .map(({ id, x, y, width, height }) => ({
                  id,
                  x,
                  y,
                  width,
                  height,
                })),
              corridorGeometry: this.level.staticGeometry
                .filter(({ id }) => id.startsWith('room-021-'))
                .map(({ id, x, y, width, height }) => ({
                  id,
                  x,
                  y,
                  width,
                  height,
                })),
            },
          }
        : {}),
    });
  }

  private configureWorld(level: LevelData): void {
    const { width, height } = level.world;

    this.cameras.main.setBackgroundColor(level.world.backgroundColor);
    const cameraLeft = this.tutorialRoom021Start ? TUTORIAL_ROOMS[2]!.x : 0;
    this.cameras.main.setBounds(cameraLeft, 0, width - cameraLeft, height);
    if (this.tutorialRoom03Handoff === undefined) {
      this.centerCameraOnSpawn();
    }
    this.physics.world.setBounds(0, 0, width, height);
  }

  private createBackdrop(level: LevelData): void {
    const { width, height } = level.world;

    this.add.grid(
      width / 2,
      height / 2,
      width,
      height,
      64,
      64,
      0x0b1020,
      1,
      0x24304f,
      0.45,
    );
  }

  private createStaticGeometry(
    geometry: StaticGeometryData,
  ): Phaser.GameObjects.Rectangle {
    if (this.tutorialRoom03 && geometry.id === 'main-deck') {
      addArchiveSurface(this, geometry);
      const bands = archiveDeckBands(geometry).map(
        ({ x, y, width, height }) => {
          const band = this.add
            .rectangle(x + width / 2, y + height / 2, width, height)
            .setVisible(false);
          band.setData('levelEntityId', geometry.id);
          this.staticGeometry.add(band);
          return band;
        },
      );
      return bands[0]!;
    }
    const partOfAlcoveShell =
      this.level.id === CREW_ABILITIES_LAB_ID &&
      CREW_ABILITIES_LAYOUT.secretAlcove.shellIds.includes(geometry.id);
    const rectangle = this.add.rectangle(
      geometry.x + geometry.width / 2,
      geometry.y + geometry.height / 2,
      geometry.width,
      geometry.height,
      SURFACE_COLORS[geometry.surface],
    );
    if (!partOfAlcoveShell) rectangle.setStrokeStyle(2, 0xcbd5e1, 0.7);

    rectangle.setData('levelEntityId', geometry.id);
    this.staticGeometry.add(rectangle);
    if (this.cavern && geometry.id.startsWith('room-021-'))
      return rectangle.setVisible(false);
    if (this.tutorialRoom03 && addArchiveSurface(this, geometry))
      return rectangle.setVisible(false);
    if (
      this.isHub &&
      geometry.surface === 'platform' &&
      geometry.id !== 'vault' &&
      geometry.id !== 'pilot-ledge'
    ) {
      const body = rectangle.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down =
        body.checkCollision.left =
        body.checkCollision.right =
          false;
    }

    if (this.isHub) return rectangle.setVisible(false);
    if (
      !this.tutorialRoom03 &&
      geometry.purpose !== undefined &&
      geometry.width >= 160
    ) {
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

  private clearLevelCard(): void {
    this.levelCard?.remove();
    this.levelCard = undefined;
  }

  private updateTutorialRoom021Fall(): void {
    if (!this.tutorialRoom021Start || this.tutorialRoom021Landed) return;
    const members = this.roster.getMembers();
    if (!this.tutorialRoom021FallStarted) {
      const exit = this.tutorialRoom021Exit;
      if (!exit) return;
      if (!this.hatchLineup) {
        const arrivals = members.filter(
          (character) =>
            character.getContacts().grounded &&
            Phaser.Geom.Intersects.RectangleToRectangle(
              character.physicsObject.getBounds(),
              exit,
            ),
        );
        this.cavern?.showArrivals(arrivals.map((character) => character.id));
        if (arrivals.length !== members.length) return;

        // Partial overlap is enough to gather, but not to clear either ledge.
        // Preserve left-to-right order without changing the roster or camera.
        this.ropeLadder?.reset();
        this.lineupSeconds = 0;
        const spacing = exit.width / members.length;
        this.hatchLineup = [...members]
          .sort((a, b) => a.physicsObject.x - b.physicsObject.x)
          .map((character, i) => ({
            character,
            from: character.physicsObject.x,
            to: exit.left + (i + 0.5) * spacing,
          }));
      }
      this.lineupSeconds += GAMEPLAY_STEP_SECONDS;
      const lineupDuration = 0.24;
      const progress = Math.min(1, this.lineupSeconds / lineupDuration);
      for (const { character, from, to } of this.hatchLineup) {
        character.placeFeetAt(
          Phaser.Math.Linear(from, to, Phaser.Math.Easing.Sine.InOut(progress)),
          TUTORIAL_ROOM_021_START_Y,
        );
      }
      if (progress < 1) return;
      // Reveal the hatch again before releasing the crew so the fall is visible.
      const elapsedMs = (this.lineupSeconds - lineupDuration) * 1000;
      if (elapsedMs < CARD_DURATION_MS) {
        this.levelCard ??= new LevelCard('0-3');
        this.levelCard.draw(elapsedMs);
        return;
      }
      this.clearLevelCard();
      this.hatchLineup = undefined;
      this.tutorialRoom021FallStarted = true;
      this.setTutorialDropFloorClosed(false);
      members.forEach((character) => character.setFallPose(true));
      return;
    }

    if (
      members.every((character) => {
        const state = character.getDebugState();
        return state.position.y >= 1_700 && state.contacts.grounded;
      })
    ) {
      members.forEach((character) => character.setFallPose(false));
      this.tutorialRoom021Landed = true;
      const pocket = this.tutorialRoom021Exit!;
      this.landingHint = new InteractionPrompt(this);
      this.landingHint.show(
        pocket.centerX,
        members[0]!.physicsObject.getBounds().bottom - 155,
        'ladder',
        'WALL JUMP • LOWER ROPE',
        false,
      );
      if (this.tutorialBasementSpawns !== undefined) {
        this.level = { ...this.level, characters: this.tutorialBasementSpawns };
      }
    }
  }

  private createSecretAlcove(): BreakableBarrier {
    const offset = this.getTutorialRoom03Offset();
    const { wall, room } = CREW_ABILITIES_LAYOUT.secretAlcove;
    const adjustedWall = offsetRectangle(wall, offset.x, offset.y);
    const adjustedRoom = offsetRectangle(room, offset.x, offset.y);
    if (this.tutorialRoom03) return new BreakableBarrier(this, adjustedWall);
    const deck = this.level.staticGeometry.find(
      ({ id }) => id === 'main-deck',
    )!;
    const right = adjustedRoom.x + adjustedRoom.width;
    const floorY = adjustedRoom.y + adjustedRoom.height;
    const backdrop = this.add.graphics().setDepth(1);
    backdrop
      .fillStyle(0x1e2938)
      .fillRect(
        adjustedRoom.x,
        adjustedRoom.y,
        adjustedRoom.width,
        adjustedRoom.height,
      );
    backdrop
      .fillStyle(0x273444)
      .fillRect(
        adjustedRoom.x + 10,
        adjustedRoom.y + 13,
        adjustedRoom.width - 20,
        adjustedRoom.height - 22,
      );
    backdrop.lineStyle(2, 0x3d4d5e, 1);
    backdrop.lineBetween(
      adjustedRoom.x + 10,
      adjustedRoom.y + 14,
      adjustedRoom.x + 10,
      floorY - 9,
    );
    backdrop.lineBetween(
      adjustedRoom.x + 10,
      floorY - 9,
      right - 9,
      floorY - 9,
    );
    backdrop.lineStyle(2, 0xcbd5e1, 0.7);
    backdrop.lineBetween(deck.x, deck.y, right, deck.y);
    backdrop.lineBetween(right, deck.y, right, adjustedRoom.y);
    backdrop.lineBetween(right, floorY, right, this.level.world.height);
    return new BreakableBarrier(this, adjustedWall, {
      cover: adjustedRoom,
      color: SURFACE_COLORS.ground,
    });
  }

  private createSpawnMarkers(level: LevelData): void {
    level.characters.forEach(({ spawn }, index) => {
      this.add
        .circle(spawn.x, spawn.y, 18, 0xfbbf24)
        .setStrokeStyle(3, 0xfffbeb);
      this.add
        .text(spawn.x, spawn.y + 48, `SPAWN ${index + 1}`, {
          color: '#fde68a',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
    });
  }

  private createCharacters(level: LevelData): void {
    const characters = level.characters.map(({ archetype, id, spawn }) => {
      const startY = this.tutorialRoom021Start
        ? spawn.y
        : (this.tutorialRoom03Handoff?.entryY ?? spawn.y);
      const character = new PlayerCharacter(
        this,
        id,
        spawn.x,
        startY,
        getCharacterDefinition(archetype),
        this.landingAudio.playLanding,
      );
      this.physics.add.collider(character.physicsObject, this.staticGeometry);
      if (this.secretWall !== undefined) {
        this.physics.add.collider(
          character.physicsObject,
          this.secretWall.physicsObject,
        );
      }
      const releaseObject =
        this.smashablePulley?.physicsObject ??
        this.breakableFloor?.physicsObject;
      if (releaseObject !== undefined) {
        this.physics.add.collider(character.physicsObject, releaseObject);
      }
      if (this.serviceLift !== undefined) {
        this.physics.add.collider(
          character.physicsObject,
          this.serviceLift.physicsObject,
        );
      }
      this.gates.forEach((gate) =>
        this.physics.add.collider(character.physicsObject, gate.physicsObject),
      );
      this.pushableBlocks.forEach((block) =>
        this.physics.add.collider(
          character.physicsObject,
          block.physicsObject,
          undefined,
          () => block.canCollideWithCharacters(),
        ),
      );
      this.poweredBridges.forEach((bridge) =>
        this.physics.add.collider(
          character.physicsObject,
          bridge.physicsObject,
        ),
      );
      this.plantStructures.forEach((structure) =>
        this.physics.add.collider(
          character.physicsObject,
          structure.physicsObject,
        ),
      );
      return character;
    });

    this.roster = new CharacterRoster(characters);
    this.tinkererCompanions = characters
      .filter((character) => character.getArchetype() === 'tinkerer')
      .map((tinkerer) => new TinkererCompanion(this, tinkerer));
    const brute = characters.find((character) =>
      character.hasAbility('prototype-brace'),
    );
    if (
      brute !== undefined &&
      !this.isHub &&
      this.smashablePulley === undefined &&
      this.breakableFloor === undefined
    ) {
      characters
        .filter((character) => character !== brute)
        .forEach((character) =>
          this.physics.add.collider(
            character.physicsObject,
            brute.physicsObject,
            undefined,
            () => this.canUseBruteAsPlatform(character, brute),
          ),
        );
    }
    this.applyActiveSelection();
    if (!this.tutorialRoom03 && !this.isHub) {
      this.cameras.main.setDeadzone(
        360,
        this.level.id === CREW_ABILITIES_LAB_ID
          ? CREW_ABILITIES_LAYOUT.camera.verticalDeadzonePx
          : 220,
      );
    }
  }

  private createPushableBlockColliders(): void {
    this.pushableBlocks.forEach((block, index) => {
      this.physics.add.collider(block.physicsObject, this.staticGeometry);
      const obstacles = [
        ...this.pushableBlocks.slice(index + 1),
        ...this.gates,
        ...this.poweredBridges,
        ...this.plantStructures,
        this.serviceLift,
        this.secretWall,
      ];
      for (const obstacle of obstacles) {
        if (obstacle !== undefined) {
          this.physics.add.collider(
            block.physicsObject,
            obstacle.physicsObject,
          );
        }
      }
    });
  }

  private createHud(level: LevelData): void {
    this.add
      .text(
        24,
        24,
        `${this.tutorialRoom03 ? (this.tutorialRoom021Start ? 'Tutorial · Rooms 0-2.1 / 0-3' : 'Tutorial · Room 0-3') : level.name} · schema v${level.schemaVersion}`,
        {
          backgroundColor: '#080b16cc',
          color: '#eef4ff',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          fontSize: '20px',
          padding: { x: 12, y: 8 },
        },
      )
      .setScrollFactor(0)
      .setDepth(10);

    this.add
      .text(
        24,
        78,
        `Move: A/D or ←/→  ·  Jump: W, ↑, or Space  ·  Ability: F${
          level.characters.some(({ archetype }) => archetype === 'ranger')
            ? '  ·  Aim: I/J/K/L'
            : ''
        }  ·  Switch: 1–3 or Q/E  ·  Reset: R`,
        {
          backgroundColor: '#080b16cc',
          color: '#cbd5e1',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '15px',
          padding: { x: 10, y: 6 },
        },
      )
      .setScrollFactor(0)
      .setDepth(10);

    this.completionText = this.add
      .text(
        this.scale.width / 2,
        196,
        'ROOM COMPLETE · ALL CHARACTERS ARRIVED',
        {
          backgroundColor: '#14532ddd',
          color: '#dcfce7',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          fontSize: '24px',
          fontStyle: 'bold',
          padding: { x: 18, y: 10 },
        },
      )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(20)
      .setVisible(false);

    const rosterText = this.roster
      .getMembers()
      .map((character, index) => `${index + 1} ${character.getLabel()}`)
      .join('  ·  ');
    this.add
      .text(24, 112, `Roster: ${rosterText}`, {
        backgroundColor: '#080b16cc',
        color: '#cbd5e1',
        fontFamily: 'ui-monospace, monospace',
        fontSize: '14px',
        padding: { x: 10, y: 6 },
      })
      .setScrollFactor(0)
      .setDepth(10);

    if (this.gamepadInput !== undefined) {
      this.add
        .text(
          24,
          176,
          `Controller: D-pad/stick move · Cross jump · Square/X ability · L1/R1 switch · ${this.tutorialRoom03 ? 'Options / Esc pause' : 'Options reset'}${this.ropeLadder === undefined ? '' : ' · ↑/↓ climb'}`,
          {
            backgroundColor: '#080b16cc',
            color: '#cbd5e1',
            fontFamily: 'ui-monospace, monospace',
            fontSize: '13px',
            padding: { x: 10, y: 6 },
          },
        )
        .setScrollFactor(0)
        .setDepth(10);
    }

    const mixedLabHint =
      level.id === CREW_ABILITIES_LAB_ID
        ? this.tutorialRoom03
          ? 'Pilot: F at ledge, ↑/↓ climb · Brute: F to break crate, hold F to grip · Tinkerer: F for plug or lift console'
          : 'Pilot: F at ledge, ↑/↓ climb · Brute: F to break, hold F to grip · Tinkerer: F for plug or lift'
        : level.id === 'relay-station'
          ? 'Restore the service crossing and get the whole crew through the exit airlock.'
          : level.id === 'cooperation-lab'
            ? 'Ranger opens the first crossing · Gardener grows a step · Tinkerer powers the final crossing'
            : level.id === 'pilot-brute-ranger-lab'
              ? 'Pilot: unlock block · Brute: push, then brace on teal strip · Ranger: climb on Brute, hold L, tap F'
              : level.id === 'gate-lab'
                ? 'Hold the plate for a teammate · That teammate can toggle the far switch with F'
                : undefined;
    if (mixedLabHint !== undefined) {
      this.add
        .text(24, 148, mixedLabHint, {
          backgroundColor: '#080b16cc',
          color: '#cbd5e1',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '13px',
          padding: { x: 10, y: 6 },
        })
        .setScrollFactor(0)
        .setDepth(10);
      return;
    }

    if (this.pressurePlates.length > 0) {
      this.add
        .text(
          24,
          148,
          'Sequence: Pilot holds plate  ·  Brute holds F to push/pull ↔ or taps F to brace  ·  Pet takes low tunnel',
          {
            backgroundColor: '#080b16cc',
            color: '#fde68a',
            fontFamily: 'ui-monospace, monospace',
            fontSize: '13px',
            padding: { x: 10, y: 6 },
          },
        )
        .setScrollFactor(0)
        .setDepth(10);
    }
    if (this.mechanismConsoles.length > 0) {
      this.add
        .text(
          24,
          148,
          'Sequence: Tinkerer approaches console and presses F  ·  Powered bridge carries the full roster',
          {
            backgroundColor: '#080b16cc',
            color: '#93c5fd',
            fontFamily: 'ui-monospace, monospace',
            fontSize: '13px',
            padding: { x: 10, y: 6 },
          },
        )
        .setScrollFactor(0)
        .setDepth(10);
    }
    if (this.rangedTargets.length > 0) {
      this.add
        .text(
          24,
          148,
          'Sequence: Ranger holds L and presses F  ·  Hit the remote target  ·  Cross with the full roster',
          {
            backgroundColor: '#080b16cc',
            color: '#fde047',
            fontFamily: 'ui-monospace, monospace',
            fontSize: '13px',
            padding: { x: 10, y: 6 },
          },
        )
        .setScrollFactor(0)
        .setDepth(10);
    }
    if (this.growthNodes.length > 0) {
      this.add
        .text(
          24,
          148,
          'Sequence: Gardener approaches seed bed and presses F  ·  Living platform creates a team route',
          {
            backgroundColor: '#080b16cc',
            color: '#bef264',
            fontFamily: 'ui-monospace, monospace',
            fontSize: '13px',
            padding: { x: 10, y: 6 },
          },
        )
        .setScrollFactor(0)
        .setDepth(10);
    }
    if (
      this.tinkererPlugPuzzles.length > 0 &&
      level.id !== CREW_ABILITIES_LAB_ID
    ) {
      this.add
        .text(
          24,
          148,
          'Sequence: Tinkerer presses F to grab · presses F again to place the red plug in the matching outlet',
          {
            backgroundColor: '#080b16cc',
            color: '#fca5a5',
            fontFamily: 'ui-monospace, monospace',
            fontSize: '13px',
            padding: { x: 10, y: 6 },
          },
        )
        .setScrollFactor(0)
        .setDepth(10);
    }
  }

  private captureSelectionInput(gamepadDirection: -1 | 0 | 1 = 0): void {
    const selection = this.selectionInput.readIntent();
    const direction = selection.cycleDirection || gamepadDirection;
    const changed =
      selection.directSlot === undefined
        ? direction !== 0 && this.roster.cycle(direction, this.coop.partner)
        : this.roster.selectSlot(selection.directSlot, this.coop.partner);

    if (changed) {
      if (this.rescueFocus) this.archive?.rescue.skip();
      this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
      this.lastSampledIntent = { ...NEUTRAL_PLAYER_INTENT };
      this.primaryAbilityHeld = false;
      this.primaryAbilityPressed = false;
      this.abilityInput.suppressUntilReleased(this.gamepadPrimaryHeld);
      this.applyActiveSelection();
    }
  }

  private captureMovementInput(additionalInput?: RawPlayerInput): void {
    const intent = this.keyboardInput.readIntent(additionalInput);
    this.lastSampledIntent = intent;
    this.pendingIntent = {
      moveX: intent.moveX,
      jumpHeld: intent.jumpHeld,
      jumpPressed: this.pendingIntent.jumpPressed || intent.jumpPressed,
      jumpReleased: this.pendingIntent.jumpReleased || intent.jumpReleased,
    };
  }

  private clearConsumedInputEdges(): void {
    this.pendingIntent = {
      ...this.pendingIntent,
      jumpPressed: false,
      jumpReleased: false,
    };
    this.primaryAbilityPressed = false;
  }

  private applyPrimaryAbility(activeCharacter: PlayerCharacter): 'plug' | void {
    if (
      this.toggleSwitches.some((toggle) => toggle.tryToggle(activeCharacter))
    ) {
      this.primaryAbilityHeld = false;
      this.abilityInput.suppressUntilReleased(this.gamepadPrimaryHeld);
      return;
    }

    if (
      this.ropeLadder?.tryUse(activeCharacter) ||
      this.serviceLift?.tryOperate(activeCharacter)
    ) {
      return;
    }
    const target = [
      this.smashablePulley,
      this.breakableFloor,
      this.secretWall,
      this.tank,
    ].find((object) => object?.canBreak(activeCharacter));
    if (target) {
      activeCharacter.swingHammer({
        kind: target === this.breakableFloor ? 'floor' : 'wall',
        x: target.physicsObject.x,
        onContact: () => {
          if (
            target.tryBreak(activeCharacter) &&
            (target === this.smashablePulley || target === this.breakableFloor)
          )
            this.counterweight?.drop();
        },
      });
      return;
    }

    if (
      this.mechanismConsoles.some((consoleObject) =>
        consoleObject.tryToggle(activeCharacter),
      )
    ) {
      return;
    }

    if (activeCharacter.hasAbility('route-power')) return 'plug';

    if (activeCharacter.getArchetype() === 'ranger') {
      if (this.aimIntent.x !== 0 || this.aimIntent.y !== 0) {
        const origin = activeCharacter.getDebugState().position;
        this.rangerShots.push(
          new RangerShot(
            this,
            origin.x + this.aimIntent.x * 32,
            origin.y + this.aimIntent.y * 32,
            this.aimIntent,
          ),
        );
      }
      return;
    }

    if (activeCharacter.getArchetype() === 'gardener') {
      this.growthNodes.some((node) => node.tryToggle(activeCharacter));
      return;
    }

    if (this.isHub || !activeCharacter.hasAbility('prototype-brace')) return;
    const canGripBlock =
      !activeCharacter.isBraced() &&
      this.pushableBlocks.some((block) =>
        block.canStartGrip(
          this.isSignalActive(block.data.channel),
          activeCharacter,
        ),
      );
    if (canGripBlock) return;
    if (this.smashablePulley || this.breakableFloor) {
      activeCharacter.swingHammer();
    } else {
      activeCharacter.toggleBraceStance();
    }
  }

  private canUseBruteAsPlatform(
    character: PlayerCharacter,
    brute: PlayerCharacter,
  ): boolean {
    if (!brute.isBraced()) {
      return false;
    }

    const characterBody = character.physicsObject.body;
    const bruteBody = brute.physicsObject.body;
    if (
      !(characterBody instanceof Phaser.Physics.Arcade.Body) ||
      !(bruteBody instanceof Phaser.Physics.Arcade.Body)
    ) {
      return false;
    }

    const landingTolerance = Math.max(
      12,
      characterBody.velocity.y * GAMEPLAY_STEP_SECONDS + 2,
    );
    return (
      characterBody.velocity.y >= 0 &&
      characterBody.bottom <= bruteBody.top + landingTolerance
    );
  }

  private applyActiveSelection(): void {
    const active = this.roster.getActive();
    this.roster
      .getMembers()
      .forEach((character) => character.setActive(character === active));
    if (this.tutorialRoom03 || this.isHub) {
      if (!this.tutorialRoom03Handoff?.cameraOverview && !this.coop.partner) {
        startPlatformCameraFollow(this.cameras.main, active.visualObject);
      }
      return;
    }
    this.cameras.main.startFollow(
      active.visualObject,
      true,
      0.12,
      0.12,
      0,
      this.cameraLookAbovePx(),
    );
  }

  private getTutorialRoom03Offset(): {
    readonly x: number;
    readonly y: number;
  } {
    const handoff = this.tutorialRoom03Handoff;
    return {
      x:
        (handoff?.offsetX ?? 0) +
        (this.tutorialRoom021Start ? (handoff?.worldOffsetX ?? 0) : 0),
      y: handoff?.offsetY ?? 0,
    };
  }

  private cameraLookAbovePx(): number {
    return this.usesTutorialCamera
      ? PLATFORM_CAMERA_LOOK_ABOVE_PX
      : this.level.id === CREW_ABILITIES_LAB_ID
        ? CREW_ABILITIES_LAYOUT.camera.lookAbovePx
        : 0;
  }

  private centerCameraOnSpawn(): void {
    const { x, y } = this.level.characters[0]!.spawn;
    this.cameras.main.centerOn(x, y - this.cameraLookAbovePx());
  }

  private resetRoomToCheckpoint(): void {
    this.clearLevelCard();
    this.coop.reset();
    this.view?.reset();
    this.hatchLineup = undefined;
    if (this.tutorialRoom021FallStarted && !this.tutorialRoom021Landed) {
      this.tutorialRoom021FallStarted = false;
      this.setTutorialDropFloorClosed(true);
    }
    this.roster.getMembers().forEach((character, index) => {
      const spawn = this.level.characters[index]!.spawn;
      character.reset(spawn.x, spawn.y);
    });
    this.tinkererCompanions.forEach((companion) => companion.reset());
    this.roster.selectSlot(0);
    this.applyActiveSelection();
    this.centerCameraOnSpawn();
    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.lastSampledIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.primaryAbilityHeld = false;
    this.primaryAbilityPressed = false;
    this.abilityInput.suppressUntilReleased(this.gamepadPrimaryHeld);
    this.exitArrivedCount = 0;
    this.roomComplete = false;
    this.exitPresentation?.reset();
    this.archiveLights?.([]);
    this.pressurePlates.forEach((plate) => plate.reset());
    this.toggleSwitches.forEach((toggle) => toggle.reset());
    this.pushableBlocks.forEach((block) => block.reset());
    this.breakableFloor?.reset();
    this.smashablePulley?.reset();
    this.secretWall?.reset();
    this.exitMs = 0;
    this.tank?.reset();
    this.archiveEffects?.reset();
    this.landingAudio.reset();
    this.archive?.reset();
    this.rescueFocus = undefined;
    this.ropeLadder?.reset();
    this.serviceLift?.reset();
    this.mechanismConsoles.forEach((consoleObject) => consoleObject.reset());
    this.poweredBridges.forEach((bridge) => bridge.reset());
    this.rangedTargets.forEach((target) => target.reset());
    this.growthNodes.forEach((node) => node.reset());
    this.plantStructures.forEach((structure) => structure.reset());
    this.tinkererPlugPuzzles.forEach((puzzle) => puzzle.reset());
    this.updateGates();
    this.advanceArchive(0);
    this.rangerShots.forEach((shot) => shot.destroy());
    this.rangerShots = [];
    this.aimIntent = NEUTRAL_AIM_INTENT;
    this.completionText?.setVisible(false);
  }

  private setTutorialDropFloorClosed(closed: boolean): void {
    const floor = this.tutorialRoom021DropFloor;
    this.cavern?.setOpen(!closed);
    if (floor?.body instanceof Phaser.Physics.Arcade.StaticBody) {
      floor.body.enable = closed;
    }
  }

  private isSignalActive(channel: string): boolean {
    const releaseBroken =
      this.smashablePulley?.isBroken() ??
      this.breakableFloor?.isBroken() ??
      false;
    const counterweightChannel = this.tutorialRoom03
      ? CREW_ABILITIES_LAYOUT.tutorialCounterweight.channel
      : CREW_ABILITIES_LAYOUT.counterweight.channel;
    if (
      this.level.id === CREW_ABILITIES_LAB_ID &&
      !this.tutorialRoom03 &&
      channel === CREW_ABILITIES_LAYOUT.power.gateChannel &&
      !releaseBroken
    )
      return false;
    return (
      (channel === counterweightChannel && releaseBroken) ||
      this.pressurePlates.some(
        (plate) => plate.data.channel === channel && plate.isPressed(),
      ) ||
      this.toggleSwitches.some(
        (toggle) => toggle.data.channel === channel && toggle.isActive(),
      ) ||
      this.mechanismConsoles.some(
        (consoleObject) =>
          consoleObject.data.channel === channel && consoleObject.isPowered(),
      ) ||
      this.rangedTargets.some(
        (target) => target.data.channel === channel && target.isActive(),
      )
    );
  }

  private updateGates(): void {
    this.gates.forEach((gate) =>
      gate.update(
        this.isSignalActive(gate.data.channel),
        this.roster.getMembers(),
      ),
    );
  }

  private advanceArchive(ms: number): void {
    if (!this.archive || !this.counterweight) return;
    const breakPrompt =
      !!this.tank &&
      [this.roster.getActive(), this.coop.partner].some(
        (actor) => actor && this.tank?.canBreak(actor),
      );
    this.tinkererPlugPuzzles.forEach((puzzle) =>
      puzzle.showPlugPrompt(!breakPrompt),
    );
    const wallOpen = this.secretWall?.isBroken() ?? false;
    if (wallOpen) this.archiveEffects?.stop('trill');
    const tankBroken = this.tank?.isBroken() ?? false;
    if (tankBroken && !this.archive.rescue.released)
      this.archiveEffects?.play('glass');
    this.rescueFocus = this.archive.advance(ms, {
      breakPrompt,
      weight: this.counterweight.physicsObject,
      wallOpen,
      tankBroken,
      crateBroken: this.smashablePulley?.isBroken() ?? false,
      gateOpen: this.gates[0]?.isOpen() ?? false,
      pressed: this.pressurePlates[0]?.isPressed() ?? false,
      exitMs: this.exitMs,
    });
  }

  private updateExitProgress(): void {
    if (this.roomComplete || !this.exitPresentation) {
      return;
    }

    const progress = calculateExitProgress(
      this.level.exit,
      this.roster.getMembers().map((character) => ({
        id: character.id,
        position: character.getDebugState().position,
      })),
    );
    this.exitArrivedCount = progress.arrivedCount;
    this.exitPresentation.setProgress(progress.arrivedCount, progress.complete);
    this.archiveLights?.(progress.arrivedIds);

    if (progress.complete) {
      this.roomComplete = true;
      if (this.tutorialRoom03) {
        this.archive?.rescue.skip();
        return;
      }
      this.completionText.setVisible(true);
    }
  }

  private createDebugSnapshot(): MovementDebugSnapshot {
    const activeCharacter = this.roster.getActive();
    return {
      ...activeCharacter.getDebugState(),
      intent: this.lastSampledIntent,
      timing: {
        fixedStepHz: GAMEPLAY_STEP_HZ,
        stepsThisFrame: this.stepsThisFrame,
        totalSimulationSteps: this.totalSimulationSteps,
        totalRenderedFrames: this.totalRenderedFrames,
        renderedFramesPerSecond: this.game.loop.actualFps,
      },
      profileName: activeCharacter.getMovementProfileName(),
    };
  }
}

function readTutorialRoom03Handoff(
  data: unknown,
): TutorialRoom03Handoff | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const record = data as Record<string, unknown>;
  const values = [
    record.offsetX,
    record.offsetY,
    record.worldHeight,
    record.cameraScrollX,
    record.cameraScrollY,
  ];
  if (
    !values.every(
      (value) => typeof value === 'number' && Number.isFinite(value),
    )
  ) {
    return undefined;
  }
  if (record.tutorialRoom03 !== true) return undefined;
  const entryY = record.entryY;
  const tutorialRoom021Start = record.tutorialRoom021Start === true;
  const worldOffsetX = record.worldOffsetX;
  if (
    !tutorialRoom021Start &&
    (typeof entryY !== 'number' || !Number.isFinite(entryY))
  )
    return undefined;
  if (
    tutorialRoom021Start &&
    (typeof worldOffsetX !== 'number' || !Number.isFinite(worldOffsetX))
  )
    return undefined;
  return {
    offsetX: record.offsetX as number,
    worldOffsetX: typeof worldOffsetX === 'number' ? worldOffsetX : undefined,
    offsetY: record.offsetY as number,
    entryY: typeof entryY === 'number' ? entryY : undefined,
    worldHeight: record.worldHeight as number,
    cameraScrollX: record.cameraScrollX as number,
    cameraScrollY: record.cameraScrollY as number,
    cameraOverview: record.cameraOverview === true,
    tutorialRoom021Start,
    cavernMusic:
      record.cavernMusic instanceof Phaser.Sound.BaseSound
        ? record.cavernMusic
        : undefined,
  };
}

function offsetPosition<T extends { readonly x: number; readonly y: number }>(
  position: T,
  offsetX: number,
  offsetY: number,
): T {
  return {
    ...position,
    x: position.x + offsetX,
    y: position.y + offsetY,
  };
}

function offsetRectangle<T extends { readonly x: number; readonly y: number }>(
  rectangle: T,
  offsetX: number,
  offsetY: number,
): T {
  return offsetPosition(rectangle, offsetX, offsetY);
}

function offsetLevelX(level: LevelData, offsetX: number): LevelData {
  const move = <T extends { readonly x: number; readonly y: number }>(
    value: T,
  ): T => offsetPosition(value, offsetX, 0);
  return {
    ...level,
    world: { ...level.world, width: level.world.width + offsetX },
    characters: level.characters.map((character) => ({
      ...character,
      spawn: move(character.spawn),
    })),
    exit: move(level.exit),
    staticGeometry: level.staticGeometry.map(move),
    pressurePlates: level.pressurePlates.map(move),
    toggleSwitches: level.toggleSwitches.map(move),
    gates: level.gates.map(move),
    pushableBlocks: level.pushableBlocks.map((block) => ({
      ...move(block),
      maxPushX: block.maxPushX + offsetX,
    })),
    mechanismConsoles: level.mechanismConsoles.map(move),
    poweredBridges: level.poweredBridges.map(move),
    rangedTargets: level.rangedTargets.map(move),
    growthNodes: level.growthNodes.map(move),
    plantStructures: level.plantStructures.map(move),
    tinkererPlugs: level.tinkererPlugs.map((plug) => ({
      ...plug,
      plugStart: move(plug.plugStart),
      outlet: move(plug.outlet),
    })),
  };
}

function offsetCrewAbilitiesLevel(
  level: LevelData,
  offsetX: number,
  offsetY: number,
  worldHeight: number,
): LevelData {
  const move = <T extends { readonly x: number; readonly y: number }>(
    value: T,
  ): T => offsetPosition(value, offsetX, offsetY);
  const mainDeckY =
    level.staticGeometry.find(({ id }) => id === 'main-deck')?.y ??
    level.world.height;
  const shaftWestInnerEdge =
    TUTORIAL_ROOM_021_DROP_START_X + TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS;
  const shaftEastX =
    TUTORIAL_ROOM_021_DROP_START_X +
    TUTORIAL_ROOM_021_DROP_WIDTH -
    TUTORIAL_ROOM_021_SHAFT_WALL_THICKNESS;
  const moveTutorialGeometry = (
    geometry: LevelData['staticGeometry'][number],
  ): LevelData['staticGeometry'][number] => {
    const moved = move(geometry);
    if (geometry.id === 'shaft-west') {
      return { ...moved, width: shaftWestInnerEdge - moved.x };
    }
    if (geometry.id === 'shaft-east') {
      return {
        ...moved,
        x: shaftEastX - TUTORIAL_ROOM_03_START_PILLAR_SHIFT_X,
      };
    }
    if (geometry.id === 'main-deck') {
      return { ...moved, width: TUTORIAL_ROOM_03_MAIN_DECK_WIDTH };
    }
    if (geometry.id === 'blast-door-header') {
      return {
        ...moved,
        x: offsetX + TUTORIAL_ROOM_03_DOOR_X,
        height: mainDeckY - TUTORIAL_ROOM_03_DOOR_HEIGHT - geometry.y,
      };
    }
    if (geometry.id === 'power-chamber-floor') {
      return {
        ...moved,
        width: geometry.width + TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION,
      };
    }
    if (geometry.id === 'exit-deck') {
      return { ...moved, x: offsetX + TUTORIAL_ROOM_03_EXIT_DECK_X };
    }
    if (geometry.id === 'end-wall') {
      return { ...moved, x: moved.x + TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION };
    }
    return moved;
  };

  return {
    ...level,
    world: {
      ...level.world,
      width:
        level.world.width + offsetX + TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION,
      height: worldHeight,
      backgroundColor: '#0b1020',
    },
    characters: level.characters.map((character) => ({
      ...character,
      spawn: move(character.spawn),
    })),
    exit: {
      ...move(level.exit),
      x: level.exit.x + offsetX + TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION,
    },
    staticGeometry: [
      ...level.staticGeometry.map(moveTutorialGeometry),
      move(TUTORIAL_ROOM_03_CONTINUATION_WALL),
      move(TUTORIAL_ROOM_03_PULLEY_PLATFORM),
    ],
    pressurePlates: level.pressurePlates.map((plate) =>
      plate.id === 'weight-plate'
        ? { ...move(plate), x: offsetX + TUTORIAL_ROOM_03_PRESSURE_PLATE_X }
        : move(plate),
    ),
    toggleSwitches: level.toggleSwitches.map(move),
    gates: level.gates.map((gate) =>
      gate.id === 'service-gate'
        ? {
            ...move(gate),
            x: offsetX + TUTORIAL_ROOM_03_DOOR_X,
            y: offsetY + mainDeckY - TUTORIAL_ROOM_03_DOOR_HEIGHT,
            height: TUTORIAL_ROOM_03_DOOR_HEIGHT,
          }
        : move(gate),
    ),
    pushableBlocks: level.pushableBlocks.map((block) => ({
      ...move(block),
      maxPushX: block.maxPushX + offsetX,
    })),
    mechanismConsoles: level.mechanismConsoles.map(move),
    poweredBridges: level.poweredBridges.map(move),
    rangedTargets: level.rangedTargets.map(move),
    growthNodes: level.growthNodes.map(move),
    plantStructures: level.plantStructures.map(move),
    tinkererPlugs: level.tinkererPlugs.map((plug) => ({
      ...plug,
      plugStart: {
        ...move(plug.plugStart),
        // Open floor between the deck end and the reading desk.
        x: offsetX + TUTORIAL_ROOM_03_MAIN_DECK_WIDTH + 100,
      },
      outlet: {
        ...move(plug.outlet),
        x: plug.outlet.x + offsetX + TUTORIAL_ROOM_03_HORIZONTAL_EXTENSION,
      },
    })),
  };
}

function addTutorialRoom021Entry(
  level: LevelData,
  testGatherAtExit = false,
): LevelData {
  const roomX = TUTORIAL_ROOMS[2]!.x;
  const spawnX: Readonly<Record<string, number>> = {
    pilot: 288,
    brute: 360,
    tinkerer: 432,
  };
  const roomCharacters = level.characters.map((character) => {
    const definition = getCharacterDefinition(character.archetype);
    return {
      ...character,
      spawn: {
        x: testGatherAtExit
          ? roomX + TUTORIAL_ROOM_021_EXIT.x + TUTORIAL_ROOM_021_EXIT.width / 2
          : roomX + (spawnX[character.archetype] ?? 288),
        y: TUTORIAL_ROOM_021_START_Y - definition.height / 2,
      },
    };
  });
  const entryGeometry = TUTORIAL_ROOM_021_TERRAIN.map((geometry) => ({
    ...geometry,
    x: roomX + geometry.x,
  }));
  return {
    ...level,
    characters: roomCharacters,
    staticGeometry: [...level.staticGeometry, ...entryGeometry],
  };
}
