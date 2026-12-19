import { showCrewDialogue } from '../../ui/CrewDialogue';
import { addUpperCavern } from '../../rendering/UpperCavern';
import { TutorialCity } from '../../rendering/TutorialCity';
import { audioMix } from '../../audio/AudioMix';
import { CrewLandingAudio } from '../../audio/CrewLandingAudio';
import { Room02Audio } from '../../audio/Room02Audio';
import { SceneAudioLoop } from '../../audio/SceneAudioLoop';
import jungleAmbience from '../../assets/audio/tutorial/jungle-quiet.wav';
import jungleMusic from '../../assets/audio/areas/forest.mp3';
import Phaser from 'phaser';
import { addAmbientMotes } from '../../rendering/AmbientMotes';

import forestFarUrl from '../../assets/tutorial/forest-far.png';
import forestMidgroundUrl from '../../assets/tutorial/forest-midground.png';
import mossStoneUrl from '../../assets/tutorial/moss-stone.png';
import passageMountainUrl from '../../assets/tutorial/passage/mountain.png';
import passageLightUrl from '../../assets/tutorial/passage/inner-light.png';
import passageSpillUrl from '../../assets/tutorial/passage/light-spill.png';
import passageRockUrl from '../../assets/tutorial/passage/near-rock.png';
import traversalArt from '../../assets/tutorial/traversal/placement.json';
import statueRingUrl from '../../assets/tutorial/statue-ring.png';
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
import { StandardGamepadInput } from '../../input/StandardGamepadInput';
import { TutorialCoop, playerControls } from '../TutorialCoop';
import { TutorialView } from '../TutorialView';
import { showPilotIntro } from '../../ui/PilotIntro';
import { showTutorialControls } from '../../ui/TutorialControls';
import { PauseMenu } from '../../ui/PauseMenu';
import {
  NEUTRAL_PLAYER_INTENT,
  type PlayerIntent,
} from '../../input/PlayerIntent';
import { RopeLadder } from '../../environment/RopeLadder';
import {
  TUTORIAL_CAMERA_PAN_MS,
  TUTORIAL_LAB_NAME,
  TUTORIAL_ROOM_02_BRUTE_SPAWN_X,
  TUTORIAL_ROOM_02_EXIT,
  TUTORIAL_ROOM_01_EXIT,
  TUTORIAL_ROOM_03_HANDOFF_Y,
  TUTORIAL_ROOM_03_LAB_OFFSET_X,
  TUTORIAL_ROOM_03_LAB_OFFSET_Y,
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
  TUTORIAL_ROOM_02_PIT_FLOOR_Y,
  TUTORIAL_ROOM_02_PRESSURE_PLATE,
  TUTORIAL_ROOM_02_SPIKE_HAZARD,
  TUTORIAL_ROOM_02_START_Y,
  TUTORIAL_ROOM_02_STORAGE_CRATES,
  TUTORIAL_ROOM_02_TERRAIN,
  TUTORIAL_ROOM_02_WEIGHT,
} from '../../levels/tutorialRoom02';
import type { StaticGeometryData, SurfaceKind } from '../../levels/LevelSchema';
import { FixedStepClock, GAMEPLAY_STEP_SECONDS } from '../FixedStepClock';
import {
  getPlatformCameraOffsetY,
  PLATFORM_CAMERA_LOOK_ABOVE_PX,
  startPlatformCameraFollow,
} from '../PlatformCamera';
import { publishTestState } from '../TestProbe';
import {
  createTutorialDropCliff,
  createTutorialForestDepth,
} from '../../rendering/TutorialForestDepth';
import { SpeechBubble } from '../../ui/SpeechBubble';
import crewAbilitiesLab from '../../levels/data/crew-abilities-lab.json';
import {
  TUTORIAL_ROOM_021_EXIT,
  TUTORIAL_ROOM_021_FALL_TRIGGER_Y,
  TUTORIAL_ROOM_021_START_Y,
  TUTORIAL_ROOM_021_TERRAIN,
} from '../../levels/tutorialRoom021';

const ROOM_TOP = 64;
const FINAL_APPROACH_START = 2680;
const PASSAGE_CONCEALMENT_X = 3788;
const PASSAGE_ART = [
  {
    key: 'tutorial-passage-mountain',
    url: passageMountainUrl,
    x: 3376,
    y: 176,
    depth: -0.4,
  },
  {
    key: 'tutorial-passage-light',
    url: passageLightUrl,
    x: 3376,
    y: 176,
    depth: -0.3,
  },
  {
    key: 'tutorial-passage-spill',
    url: passageSpillUrl,
    x: 3576,
    y: 610,
    depth: 1,
  },
  {
    key: 'tutorial-passage-rock',
    url: passageRockUrl,
    x: 3376,
    y: 176,
    depth: 9,
  },
] as const;
const FOREST_FAR_TEXTURE = 'tutorial-forest-far';
const FOREST_SCROLL_X = 0.15;
const FOREST_SCROLL_Y = 0.12;
const FOREST_SCALE = 2;
const FOREST_MID_TEXTURE = 'tutorial-forest-midground';
const STATUE_TEXTURE = 'tutorial-statue-ring';
const MOSS_STONE_TEXTURE = 'tutorial-moss-stone';
const MOSS_STONE_TILE_SIZE = 32;
const OPENING_ART_URLS = import.meta.glob<string>(
  '../../assets/tutorial/opening/*.png',
  { eager: true, query: '?url', import: 'default' },
);
const openingTexture = (name: string): string => `tutorial-opening-${name}`;
const TRAVERSAL_ART_DIRECTORY = '../../assets/tutorial/traversal/';
const TRAVERSAL_ART_URLS = import.meta.glob<string>(
  '../../assets/tutorial/traversal/{terrain,props}/*.png',
  { eager: true, query: '?url', import: 'default' },
);
const traversalTexture = (file: string): string => `tutorial-traversal-${file}`;
const FOREST_MID_SCROLL_X = 0.4;
const FOREST_MID_SCROLL_Y = 0.2;
const FOREST_MID_SCALE_Y = 1.25;
const PILOT_LADDER_LINE = 'I should take this';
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
  private readonly gamepadInput = new StandardGamepadInput();
  private readonly coop = new TutorialCoop();
  private view!: TutorialView;
  private forestBackdrop: (
    Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite
  )[] = [];
  private pauseMenu!: PauseMenu;
  private cavernAudio!: Room02Audio;
  private landingAudio!: CrewLandingAudio;
  private jungleAudio!: SceneAudioLoop;
  private jungleMusic!: SceneAudioLoop;
  private controllerHud!: Phaser.GameObjects.Text;
  private abilityInput!: KeyboardAbilityInput;
  private selectionInput!: KeyboardCharacterSelectionInput;
  private roomInput!: KeyboardRoomInput;
  private ropeLadder!: RopeLadder;
  private room01RopeLadder!: RopeLadder;
  private room02RopeLadder!: RopeLadder;
  private room02BreakableFloor!: BreakableBarrier;
  private room02PressurePlate!: PressurePlate;
  private room02Weight!: PushableBlock;
  private city?: TutorialCity;
  private loadingCity = false;
  private room02Gate!: Gate;
  private room01Geometry = TUTORIAL_ROOM_01_TERRAIN;
  private pendingIntent: PlayerIntent = { ...NEUTRAL_PLAYER_INTENT };
  private pendingClimbAxis: -1 | 0 | 1 = 0;
  private abilityPressed = false;
  private abilityHeld = false;
  private exitArrivedCount = 0;
  private roomIndex = 0;
  private transitioning = false;
  private exitPassageActive = false;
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

  private startsInCavern(): boolean {
    return (
      import.meta.env.MODE !== 'production' &&
      new URLSearchParams(location.search).get('startRoom') === '0-2'
    );
  }

  public preload(): void {
    CrewLandingAudio.preload(this);
    if (this.startsInCavern()) TutorialCity.preload(this);
    else if (!this.cache.audio.exists('room01-music'))
      this.load.audio('room01-music', jungleMusic);
    for (const [key, url] of [
      [FOREST_FAR_TEXTURE, forestFarUrl],
      [FOREST_MID_TEXTURE, forestMidgroundUrl],
      [STATUE_TEXTURE, statueRingUrl],
      [MOSS_STONE_TEXTURE, mossStoneUrl],
      ...PASSAGE_ART.map(({ key, url }) => [key, url] as const),
    ] as const) {
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
    for (const [path, url] of Object.entries(OPENING_ART_URLS)) {
      const name = path.slice(path.lastIndexOf('/') + 1, -4);
      const key = openingTexture(name);
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
    for (const [path, url] of Object.entries(TRAVERSAL_ART_URLS)) {
      const key = traversalTexture(path.slice(TRAVERSAL_ART_DIRECTORY.length));
      if (!this.textures.exists(key)) this.load.image(key, url);
    }
  }

  public create(): void {
    this.loadingCity = false;
    this.cavernAudio = new Room02Audio(this);
    this.landingAudio = new CrewLandingAudio(this);
    this.jungleAudio = new SceneAudioLoop(
      this,
      'room01-jungle',
      'effects',
      audioMix.ambience.jungle,
    );
    this.jungleMusic = new SceneAudioLoop(
      this,
      'room01-music',
      'music',
      audioMix.music.forest,
    );
    this.city = this.startsInCavern() ? new TutorialCity(this) : undefined;
    this.fixedStepClock.reset();
    this.totalSimulationSteps = 0;
    this.totalRenderedFrames = 0;
    this.roomIndex = 0;
    this.transitioning = false;
    this.exitPassageActive = false;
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
    addAmbientMotes(
      this,
      'forest',
      { x: 0, y: 0, width: TUTORIAL_ROOM_WIDTH, height: TUTORIAL_ROOM_HEIGHT },
      -0.6,
    );
    const corridor = TUTORIAL_ROOMS[2];
    addAmbientMotes(this, 'machinery', {
      x: corridor.x,
      y: 0,
      width: corridor.width,
      height: TUTORIAL_ROOM_HEIGHT,
    });
    this.createRooms();
    this.createOpeningArt();

    const pilotDefinition = getCharacterDefinition('pilot');
    this.pilot = new PlayerCharacter(
      this,
      'pilot',
      TUTORIAL_ROOM_SPAWN_X,
      TUTORIAL_ROOM_FLOOR_Y - pilotDefinition.height / 2,
      pilotDefinition,
      this.landingAudio.playLanding,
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
    this.coop.reset();
    this.view = new TutorialView(this);
    this.pauseMenu = new PauseMenu(
      this,
      () => this.roster.getMembers().length > 1 && !this.transitioning,
    );
    this.speechBubble = new SpeechBubble(this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.speechBubble.destroy(),
    );
    const params = new URLSearchParams(location.search);
    if (this.startsInCavern()) {
      if (params.get('guide') === 'off') {
        this.roomHud.setVisible(false);
        this.statusHud.setVisible(false);
        this.controllerHud.setAlpha(0);
      }
      this.roomIndex = 1;
      this.room01RopeLadder.reset();
      this.prepareRoom02Crew(TUTORIAL_ROOMS[1].x, pilotDefinition);
      if (params.get('startAt') === 'basement') {
        this.brute?.placeFeetAt(
          TUTORIAL_ROOMS[1].x + 1760,
          TUTORIAL_ROOM_02_PIT_FLOOR_Y,
        );
        this.roster.selectSlot(1);
        this.applyActiveSelection();
      }
      this.ropeLadder = this.room02RopeLadder;
      this.setCameraToRoom(1);
      if (params.get('guide') !== 'off' && !params.has('startAt'))
        this.events.once(Phaser.Scenes.Events.CREATE, () =>
          showCrewDialogue(this, '0-2', () =>
            this.cavernAudio.updateMusic(true),
          ),
        );
      this.updateHud();
      return;
    }
    this.setCameraToRoom(0);
    this.events.once(Phaser.Scenes.Events.CREATE, () => {
      const start = (twoPlayers: boolean, showControls = false) => {
        this.registry.set('twoPlayers', twoPlayers);
        this.registry.set('awaitingSecondPlayer', twoPlayers);
        this.sys.setVisible(true);
        if (showControls)
          showTutorialControls(this, () =>
            showPilotIntro(this, () => this.jungleMusic.update(true)),
          );
        else showPilotIntro(this, () => this.jungleMusic.update(true));
      };
      if (this.game.events.listenerCount('tutorial-ready')) {
        this.sys.setVisible(false);
        this.sys.pause();
        this.game.events.emit(
          'tutorial-ready',
          (twoPlayers: boolean) => start(twoPlayers, true),
          () => this.jungleMusic.update(true),
        );
        return;
      }
      start(false);
    });
  }

  private loadCavernInBackground(): void {
    if (this.city || this.loadingCity) return;
    this.loadingCity = true;
    if (!this.cache.audio.exists('room01-jungle'))
      this.load.audio('room01-jungle', jungleAmbience);
    TutorialCity.preload(this);
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      this.city = new TutorialCity(this);
    });
    this.load.start();
  }

  public override update(_time: number, delta: number): void {
    this.loadCavernInBackground();
    const gamepad = this.gamepadInput.sample();
    this.coop.sample(
      this.roster,
      !this.pauseMenu.twoPlayers || this.transitioning || this.complete,
    );
    if (this.coop.partner && this.registry.get('awaitingSecondPlayer'))
      this.registry.set('awaitingSecondPlayer', false);
    this.controllerHud.setVisible(gamepad.connected);
    const reset =
      this.pauseMenu.takeReset() || this.roomInput.readIntent().resetPressed;
    if (reset) {
      this.coop.reset();
      this.view.reset();
      if (this.roomIndex === 0) this.resetTutorial();
      else this.resetCurrentRoom();
      this.abilityInput.suppressUntilReleased(gamepad.primaryHeld);
    }

    this.captureSelectionInput(
      reset ? 0 : gamepad.cycleDirection,
      gamepad.primaryHeld,
    );
    const sampledIntent = this.keyboardInput.readIntent(gamepad.movement);
    const primaryHeld = this.abilityInput.readPrimaryHeld(gamepad.primaryHeld);
    const primaryPressed = this.abilityInput.readPrimaryPressed(
      gamepad.primaryPressed,
    );
    if (
      this.transitioning ||
      this.complete ||
      this.fallSequenceActive ||
      this.exitPassageActive
    ) {
      this.pendingIntent = {
        ...NEUTRAL_PLAYER_INTENT,
        moveX: this.exitPassageActive ? 1 : 0,
      };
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
      this.pendingClimbAxis = this.keyboardInput.readClimbAxis(
        gamepad.climbAxis,
      );
      this.abilityPressed ||= primaryPressed;
      this.abilityHeld = primaryHeld;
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
    this.ropeLadder.render(
      this.coop.partner === this.pilot ? this.pilot : activeCharacter,
    );

    if (!this.transitioning) {
      this.view.update(this.roster, this.coop.partner, delta);
      const { velocity } = activeCharacter.getDebugState();
      if (this.roomIndex === 0) {
        // Flooring each eased step can stall the small remaining scroll near the exit.
        this.cameras.main.roundPixels =
          activeCharacter.visualObject.x < FINAL_APPROACH_START;
      }
      this.cameras.main.setFollowOffset(
        this.cameraOffsetX(this.roomIndex, activeCharacter.visualObject.x),
        this.cameraOffsetY(this.roomIndex, activeCharacter, velocity.y),
      );
    }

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
    const inJungle = this.roomIndex === 0 && !this.transitioning;
    this.jungleAudio.update(inJungle);
    this.jungleMusic.update(inJungle);
    const inCavern = this.roomIndex === 1 && !this.transitioning;
    this.cavernAudio.updateMusic(this.roomIndex === 1);
    if (!inCavern) this.cavernAudio.stopCues();
    if (this.roomIndex === 1 || this.transitioning) {
      const pressed = this.room02PressurePlate.isPressed();
      const open = this.room02Gate.isOpen();
      const hammerContact = this.city?.update(delta, {
        broken: this.room02BreakableFloor.isBroken(),
        pressed,
        open,
        // The crew is moved to the corridor as soon as the pan begins.
        arrivals:
          this.roomIndex !== 1
            ? 0
            : this.transitioning
              ? 2
              : this.exitArrivedCount,
        weight: this.room02Weight.physicsObject,
      });
      if (inCavern) {
        const distanceToWorkshop = (actor: PlayerCharacter) =>
          Math.hypot(
            actor.physicsObject.x - TUTORIAL_ROOMS[1].x - 370,
            (actor.physicsObject.y - TUTORIAL_ROOM_02_START_Y) * 2,
          );
        const distance = Math.min(
          distanceToWorkshop(activeCharacter),
          this.coop.partner ? distanceToWorkshop(this.coop.partner) : Infinity,
        );
        const proximity = Phaser.Math.Clamp(1 - (distance - 130) / 320, 0, 1);
        this.cavernAudio.updateCues(
          pressed,
          open,
          hammerContact ? proximity : 0,
        );
      }
    }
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
        partnerId: this.coop.partner?.id,
        splitProgress: this.view.splitProgress,
        cameraScrollY: this.cameras.main.scrollY,
        ladderDeployed: this.ropeLadder.isDeployed(),
        bruteCollected: this.roster.getMembers().length > 1,
        doorOpen: this.room02Gate.isOpen(),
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
      (this.exitPassageActive ||
        this.exitArrivedCount === this.getExitRequiredCount())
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
    this.add
      .grid(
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
      )
      .setDepth(-4);
    const { width, height } = this.scale.gameSize;
    const far = this.add
      .tileSprite(
        0,
        0,
        width + Math.ceil(TUTORIAL_ROOM_WIDTH * FOREST_SCROLL_X),
        height + Math.ceil(TUTORIAL_ROOM_HEIGHT * FOREST_SCROLL_Y),
        FOREST_FAR_TEXTURE,
      )
      .setOrigin(0)
      .setScrollFactor(FOREST_SCROLL_X, FOREST_SCROLL_Y)
      .setTileScale(FOREST_SCALE)
      .setDepth(-3);
    const statue = this.add
      .image(328, 310, STATUE_TEXTURE)
      .setOrigin(0)
      .setScrollFactor(FOREST_MID_SCROLL_X, FOREST_MID_SCROLL_Y)
      .setDepth(-2);
    const midground = this.add
      .tileSprite(
        0,
        0,
        width + Math.ceil(TUTORIAL_ROOM_WIDTH * FOREST_MID_SCROLL_X),
        this.textures.getFrame(FOREST_MID_TEXTURE).height * FOREST_MID_SCALE_Y,
        FOREST_MID_TEXTURE,
      )
      .setOrigin(0)
      .setScrollFactor(FOREST_MID_SCROLL_X, FOREST_MID_SCROLL_Y)
      .setTileScale(1, FOREST_MID_SCALE_Y)
      .setDepth(-1);
    const foliage = this.add
      .image(288, 518, openingTexture('statue-apron'))
      .setOrigin(0)
      .setScale(1.2, 1)
      .setScrollFactor(FOREST_MID_SCROLL_X, FOREST_MID_SCROLL_Y)
      .setDepth(-2);
    this.forestBackdrop = [far, statue, foliage, midground];
    for (const layer of this.forestBackdrop) {
      layer.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    this.forestBackdrop.push(
      ...createTutorialForestDepth(
        this,
        openingTexture('statue-apron'),
        FOREST_FAR_TEXTURE,
        TUTORIAL_ROOM_WIDTH,
        TUTORIAL_ROOM_HEIGHT,
        FOREST_MID_SCROLL_X,
        FOREST_MID_SCROLL_Y,
      ),
    );
  }

  private createOpeningArt(): void {
    const addArt = (name: string, x: number, y: number, depth = 0) => {
      const image = this.add
        .image(x, y, openingTexture(name))
        .setOrigin(0)
        .setDepth(depth);
      image.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      return image;
    };

    const floorPatches = [
      'root',
      'quiet',
      'fracture',
      'quiet',
      'repair',
      'quiet',
    ];
    floorPatches.forEach((patch, index) => {
      addArt(`stone-${patch}`, index * 128, TUTORIAL_ROOM_FLOOR_Y + 32).setCrop(
        0,
        0,
        128,
        96,
      );
    });
    addArt('roots', 18, 1280).setCrop(0, 0, 128, 128);
    addArt('moss', 412, 1282);
    addArt('seam', 670, 1310).setCrop(0, 0, 96, 98);
    addArt('arc', 539, 1307);
    const smoke = addArt('smoke', 85, 1213, -0.5)
      .setOrigin(0.5, 1)
      .setAlpha(0.7);
    this.tweens.add({
      targets: smoke,
      alpha: 1,
      y: 1205,
      duration: 1800,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    });
    addArt('pod', 36, 1148, -0.5);
  }

  private createRoom02Mechanics(): void {
    const roomX = TUTORIAL_ROOMS[1]!.x;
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
    this.room02BreakableFloor.hideBlockout();
    this.room02PressurePlate.hideBlockout();
    this.room02Weight.hideBlockout();
    this.room02Gate.hideBlockout();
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
    if (this.coop.partner) return;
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
    return [
      ...TUTORIAL_ROOM_02_TERRAIN,
      ...TUTORIAL_ROOM_02_STORAGE_CRATES,
    ].map((geometry) => ({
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
        this.landingAudio.playLanding,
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
        this.landingAudio.playLanding,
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
      if (index === 1) {
        for (const geometry of this.getRoom02WorldGeometry()) {
          this.createStaticGeometry(geometry, false);
        }
        continue;
      }
      if (index === 2) {
        for (const geometry of TUTORIAL_ROOM_021_TERRAIN) {
          const rectangle = this.createStaticGeometry(
            { ...geometry, x: room.x + geometry.x },
            false,
          );
          if (geometry.id === 'room-021-drop-floor')
            this.room021DropFloor = rectangle;
        }
        continue;
      }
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
          const isStartFloor = geometry.id === 'room-01-start-floor';
          const isPlinth = geometry.id === 'room-01-rope-ledge';
          const hasTraversalArt = traversalArt.some(
            (art) => art.collider === geometry.id,
          );
          this.createStaticGeometry(
            geometry,
            !isStartFloor && !isPlinth && !hasTraversalArt,
          );
          if (isStartFloor) this.createMossStoneTerrain(geometry);
          if (isPlinth) this.createPlinthArt(geometry);
        }
        for (const art of traversalArt) {
          const image = this.add
            .image(art.x, art.y, traversalTexture(art.file))
            .setOrigin(0);
          image.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
          if (art.file === 'props/glow.png') image.setDepth(0.2);
          else if (art.collider === undefined) image.setDepth(-0.25);
          if (art.collider === 'room-01-lower-floor') {
            createTutorialDropCliff(
              this,
              art.x + image.width,
              art.y + image.height,
              ['fracture', 'quiet', 'root', 'repair'].map((patch) =>
                openingTexture(`stone-${patch}`),
              ),
            );
          }
        }
        this.createExitPassageArt();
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
    }
  }

  private createExitPassageArt(): void {
    for (const { key, x, y, depth } of PASSAGE_ART) {
      const image = this.add.image(x, y, key).setOrigin(0).setDepth(depth);
      image.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      if (key === 'tutorial-passage-light') {
        this.tweens.add({
          targets: image.setAlpha(0.72),
          alpha: 1,
          duration: 1600,
          ease: 'Sine.easeInOut',
          yoyo: true,
          repeat: -1,
        });
      }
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

  private createStaticGeometry(
    geometry: StaticGeometryData,
    showBlockout = true,
  ): Phaser.GameObjects.Rectangle {
    const rectangle = this.add.rectangle(
      geometry.x + geometry.width / 2,
      geometry.y + geometry.height / 2,
      geometry.width,
      geometry.height,
      SURFACE_COLORS[geometry.surface],
    );
    rectangle.setStrokeStyle(2, 0xcbd5e1, 0.7).setVisible(showBlockout);
    this.staticGeometry.add(rectangle);

    if (
      showBlockout &&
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

  private createMossStoneTerrain(geometry: StaticGeometryData): void {
    const size = MOSS_STONE_TILE_SIZE;
    const columns = geometry.width / size;
    const rows = geometry.height / size;
    // Indices follow the two authored rows of the terrain sheet.
    const data = Array.from({ length: rows }, (_, row) =>
      Array.from({ length: columns }, (_, column) => {
        const variant = (row * 3 + column + Math.floor(column / 4)) % 4;
        if (row === 0) return column === 0 ? 10 : variant;
        if (row === rows - 1) return column % 5 === 2 ? 15 : 14;
        return 4 + variant;
      }),
    );
    this.textures
      .get(MOSS_STONE_TEXTURE)
      .setFilter(Phaser.Textures.FilterMode.NEAREST);
    const map = this.make.tilemap({ data, tileWidth: size, tileHeight: size });
    const tileset = map.addTilesetImage(MOSS_STONE_TEXTURE);
    if (tileset === null)
      throw new Error('Tutorial moss stone tileset unavailable');
    map.createLayer(0, tileset, geometry.x, geometry.y);
  }

  private createPlinthArt(geometry: StaticGeometryData): void {
    const face = this.add
      .image(geometry.x, geometry.y, openingTexture('plinth'))
      .setOrigin(0);
    face.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);

    // Keep the carved face and dress the buried foundation with wider masonry.
    const patchSize = 128;
    const foundationY = geometry.y + face.height;
    const foundationHeight = geometry.height - face.height;
    const foundationRows = [
      ['quiet', 'fracture', 'root'],
      ['repair', 'quiet', 'fracture'],
    ];
    for (const [row, patches] of foundationRows.entries()) {
      const height = Math.min(patchSize, foundationHeight - row * patchSize);
      for (const [column, patch] of patches.entries()) {
        const offset = column * patchSize;
        const width = Math.min(patchSize, geometry.width - offset);
        const image = this.add
          .image(
            geometry.x + offset,
            foundationY + row * patchSize,
            openingTexture(`stone-${patch}`),
          )
          .setOrigin(0)
          .setCrop(0, 0, width, height);
        image.texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
        if (row > 0) image.setTint(0x8f958b);
      }
    }

    const extensionKey = 'tutorial-opening-plinth-extension';
    const extensionHeight = 96;
    if (!this.textures.exists(extensionKey)) {
      const extension = this.textures.createCanvas(
        extensionKey,
        face.width,
        extensionHeight,
      );
      if (extension === null)
        throw new Error('Tutorial plinth extension texture unavailable');
      const source = face.texture.getSourceImage();
      if (!(source instanceof HTMLImageElement))
        throw new Error('Tutorial plinth must be loaded as an image');
      const context = extension.getContext();
      // Continue the exact lower edge of the carving into the larger stone patches.
      context.imageSmoothingEnabled = false;
      context.save();
      context.translate(0, extensionHeight);
      context.scale(1, -1);
      context.drawImage(
        source,
        0,
        face.height - extensionHeight,
        face.width,
        extensionHeight,
        0,
        0,
        face.width,
        extensionHeight,
      );
      context.restore();
      const blend = context.createLinearGradient(0, 8, 0, extensionHeight);
      blend.addColorStop(0, '#fff');
      blend.addColorStop(1, 'rgba(255, 255, 255, 0)');
      context.globalCompositeOperation = 'destination-in';
      context.fillStyle = blend;
      context.fillRect(0, 0, extension.width, extension.height);
      extension.refresh();
      extension.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    this.add.image(geometry.x, foundationY, extensionKey).setOrigin(0);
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
    this.controllerHud = this.add
      .text(
        24,
        112,
        'Controller · D-pad/stick move and climb · Cross jump · Square ability · L1/R1 switch · Options / Esc pause',
        {
          backgroundColor: '#080b16cc',
          color: '#cbd5e1',
          fontFamily: 'ui-monospace, monospace',
          fontSize: '15px',
          padding: { x: 10, y: 6 },
        },
      )
      .setScrollFactor(0)
      .setDepth(10)
      .setVisible(false);
    this.updateHud();
  }

  private captureSelectionInput(
    gamepadDirection: -1 | 0 | 1,
    primaryHeld: boolean,
  ): void {
    const selection = this.selectionInput.readIntent();
    const direction = selection.cycleDirection || gamepadDirection;
    const changed =
      selection.directSlot === undefined
        ? direction !== 0 && this.roster.cycle(direction, this.coop.partner)
        : this.roster.selectSlot(selection.directSlot, this.coop.partner);
    if (!changed) return;

    this.pendingIntent = { ...NEUTRAL_PLAYER_INTENT };
    this.abilityPressed = false;
    this.abilityHeld = false;
    this.abilityInput.suppressUntilReleased(primaryHeld);
    this.applyActiveSelection();
  }

  private applyActiveSelection(): void {
    const active = this.roster.getActive();
    this.roster
      .getMembers()
      .forEach((character) => character.setActive(character === active));
    if (!this.transitioning && !this.coop.partner) {
      this.followActiveCharacter(this.roomIndex);
    }
  }

  private simulateStep(): void {
    if (this.transitioning || this.complete) return;
    const active = this.roster.getActive();
    const partner = this.coop.partner;
    const useAbility = (actor: PlayerCharacter) => {
      if (this.roomIndex === 1 && this.room02BreakableFloor.canBreak(actor)) {
        actor.swingHammer({
          kind: 'floor',
          x: this.room02BreakableFloor.physicsObject.x,
          onContact: () => {
            if (this.room02BreakableFloor.tryBreak(actor))
              this.statusHud.setText('FLOOR SMASHED · THE PIT IS OPEN');
          },
        });
      } else if (actor === this.brute) {
        if (!this.room02Weight.canStartGrip(true, actor)) actor.swingHammer();
      } else {
        this.ropeLadder.tryUse(actor);
      }
    };
    const first = playerControls(
      active,
      this.ropeLadder,
      this.pendingIntent,
      this.pendingClimbAxis,
      this.abilityPressed,
      useAbility,
    );
    const second =
      partner &&
      playerControls(
        partner,
        this.ropeLadder,
        this.coop.intent,
        this.coop.climbAxis,
        this.coop.primaryPressed,
        useAbility,
      );
    const controlsFor = (character: PlayerCharacter) =>
      character === active ? first : character === partner ? second : undefined;
    this.abilityPressed = false;
    this.coop.clearEdges();

    const members = this.roster.getMembers();
    members.forEach((character) => {
      const controls = controlsFor(character);
      const casting = this.ropeLadder.isCasting(character);
      const characterIntent = controls?.intent ?? NEUTRAL_PLAYER_INTENT;
      const ladderMotion = this.ropeLadder.prepare(
        character,
        controls?.climbAxis ?? 0,
        characterIntent.moveX,
        GAMEPLAY_STEP_SECONDS,
      );
      character.prepareSimulationStep(
        GAMEPLAY_STEP_SECONDS,
        characterIntent,
        ladderMotion,
        casting,
      );
    });

    let gripDirection: -1 | 0 | 1 = 0;
    const mover = partner === this.brute && partner ? partner : active;
    if (this.roomIndex === 1) {
      this.room02Weight.prepareStep(
        true,
        mover,
        mover === partner ? this.coop.primaryHeld : this.abilityHeld,
        GAMEPLAY_STEP_SECONDS,
      );
      gripDirection = this.room02Weight.getGripDirection(mover.id);
    }

    this.ropeLadder.advance(GAMEPLAY_STEP_SECONDS);
    this.physics.world.singleStep();
    if (this.roomIndex === 1) this.room02Weight.completeStep();
    members.forEach((character) =>
      character.completeSimulationStep(
        GAMEPLAY_STEP_SECONDS,
        character === mover ? gripDirection : 0,
        controlsFor(character)?.intent.moveX ?? 0,
      ),
    );
    if (this.roomIndex === 1) {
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
    if (this.roomIndex === 0) {
      if (this.ropeLadder.isDeployed()) {
        this.statusHud.setText(
          'F / Square · STOW THE ROPE LADDER BEFORE LEAVING',
        );
        return;
      }
      if (!this.pilot.getDebugState().contacts.grounded) return;
      if (!this.city) {
        this.statusHud.setText('PREPARING ROOM 0-2…');
        return;
      }
      if (!this.exitPassageActive) {
        this.exitPassageActive = true;
        this.speechBubble.clear();
        this.pilot.setPlayerMarker(undefined);
        this.statusHud.setText('ENTERING THE RUINS…');
      }
      if (this.pilot.visualObject.x < PASSAGE_CONCEALMENT_X) return;
      this.exitPassageActive = false;
    }
    if (this.roomIndex === TUTORIAL_ROOMS.length - 1) {
      this.complete = true;
      this.statusHud.setText('ALL TUTORIAL ROOMS REACHED · PRESS R TO RESTART');
      return;
    }

    this.speechBubble.clear();
    this.transitioning = true;
    this.view.reset();
    this.coop.reset();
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
      this.room021DropFloor?.setVisible(false);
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
    const camera = this.cameras.main;
    const destinationScrollY = camera.clampY(
      this.roster.getActive().visualObject.y -
        camera.height / 2 -
        PLATFORM_CAMERA_LOOK_ABOVE_PX,
    );
    const preview = nextRoomIndex === 2 ? addUpperCavern(this) : undefined;
    preview?.advance(0);
    this.transitionTween = this.tweens.add({
      targets: camera,
      scrollX: nextRoom.x,
      scrollY: destinationScrollY,
      duration: TUTORIAL_CAMERA_PAN_MS,
      ease: 'Sine.easeInOut',
      onUpdate: (tween) => {
        this.city?.clipBackdrop(camera.scrollX);
        if (nextRoomIndex === 1) {
          this.forestBackdrop.forEach((layer) =>
            layer.setAlpha(1 - tween.progress),
          );
        }
      },
      onComplete: () => {
        this.roomIndex = nextRoomIndex;
        if (nextRoomIndex === 2) {
          this.statusHud.setText('ROOM 0-2.1 · THE CREW GATHERS');
          this.scene.start('test-room', {
            tutorialRoom03: true,
            tutorialRoom021Start: true,
            cavernMusic: this.cavernAudio.takeMusic(),
            offsetX: TUTORIAL_ROOM_03_LAB_OFFSET_X,
            worldOffsetX: nextRoom.x,
            offsetY: TUTORIAL_ROOM_03_LAB_OFFSET_Y,
            worldHeight: TUTORIAL_ROOM_HEIGHT,
            cameraScrollX: nextRoom.x,
            cameraScrollY: this.cameras.main.scrollY,
          });
          return;
        }
        this.setCameraToRoom(nextRoomIndex);
        if (nextRoomIndex === 1)
          showCrewDialogue(this, '0-2', () =>
            this.cavernAudio.updateMusic(true),
          );
        this.transitioning = false;
        this.updateHud();
      },
    });
  }

  private setCameraToRoom(roomIndex: number): void {
    const room = TUTORIAL_ROOMS[roomIndex]!;
    this.city?.clipBackdrop(room.x);
    this.forestBackdrop.forEach((layer) =>
      layer.setVisible(roomIndex === 0).setAlpha(1),
    );
    const camera = this.cameras.main;
    camera.stopFollow();
    camera.setBounds(room.x, 0, room.width, TUTORIAL_ROOM_HEIGHT);
    this.followActiveCharacter(roomIndex);
  }

  private followActiveCharacter(roomIndex: number): void {
    const activeCharacter = this.roster.getActive();
    startPlatformCameraFollow(
      this.cameras.main,
      activeCharacter.visualObject,
      this.cameraOffsetY(roomIndex, activeCharacter, 0),
    );
    this.cameras.main.setFollowOffset(
      this.cameraOffsetX(roomIndex, activeCharacter.visualObject.x),
      this.cameraOffsetY(roomIndex, activeCharacter, 0),
    );
  }

  private cameraOffsetX(roomIndex: number, x: number): number {
    if (roomIndex !== 0) return 0;

    const revealAt = 3160;
    const exit = TUTORIAL_ROOM_01_EXIT;
    const halfView = this.cameras.main.width / 2;
    const revealFocus = exit.x + exit.width + 12 - halfView;
    const endFocus = TUTORIAL_ROOM_WIDTH - halfView;
    if (x < revealAt) {
      const approach = Phaser.Math.Clamp(
        (x - FINAL_APPROACH_START) / (revealAt - FINAL_APPROACH_START),
        0,
        1,
      );
      return (revealAt - revealFocus) * Phaser.Math.Easing.Sine.InOut(approach);
    }

    // Keep using the remaining camera travel after the exit enters the frame.
    const finish = Phaser.Math.Clamp(
      (x - revealAt) / (exit.x - revealAt),
      0,
      1,
    );
    return x - Phaser.Math.Linear(revealFocus, endFocus, finish);
  }

  private cameraOffsetY(
    roomIndex: number,
    character: PlayerCharacter,
    fallSpeed: number,
  ): number {
    if (roomIndex !== 0) return getPlatformCameraOffsetY(fallSpeed);

    const { x, y } = character.visualObject;
    // Reveal the landing on the approach to the first drop, before Pilot falls.
    const ledgePreview = Math.min(
      Phaser.Math.Clamp((x - 870) / 160, 0, 1),
      Phaser.Math.Clamp((1_450 - x) / 190, 0, 1),
      Phaser.Math.Clamp((1_200 - y) / 200, 0, 1),
    );
    return getPlatformCameraOffsetY(fallSpeed, ledgePreview);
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
    this.landingAudio.reset();
    this.speechBubble.clear();
    this.transitionTween?.stop();
    this.transitionTween = undefined;
    this.transitioning = false;
    this.exitPassageActive = false;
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
    this.landingAudio.reset();
    this.speechBubble.clear();
    this.transitionTween?.stop();
    this.transitionTween = undefined;
    this.roomIndex = 0;
    this.transitioning = false;
    this.exitPassageActive = false;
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
  }

  private showDialogue(
    speaker: PlayerCharacter,
    message: string,
    durationMilliseconds: number,
  ): void {
    this.speechBubble.show(speaker.visualObject, message, durationMilliseconds);
  }
}
