import type { RawPlayerInput } from './PlayerIntent';

// Physical button positions in the browser's standard gamepad mapping.
const CROSS = 0;
const SQUARE = 2;
const TRIANGLE = 3;
const L1 = 4;
const R1 = 5;
const DPAD_UP = 12;
const DPAD_DOWN = 13;
const DPAD_LEFT = 14;
const DPAD_RIGHT = 15;
const STICK_DEAD_ZONE = 0.28;

interface GamepadIntent {
  readonly connected: boolean;
  readonly menuPressed: boolean;
  readonly movement: RawPlayerInput;
  readonly primaryHeld: boolean;
  readonly primaryPressed: boolean;
  readonly cycleDirection: -1 | 0 | 1;
  readonly grabPressed: boolean;
  readonly climbAxis: -1 | 0 | 1;
}

export function standardPads(): Gamepad[] {
  try {
    return Array.from(navigator.getGamepads?.() ?? []).filter(
      (pad): pad is Gamepad =>
        pad !== null && pad.connected && pad.mapping === 'standard',
    );
  } catch {
    return [];
  }
}

const confirmHeld = new Set<number>();
export function suppressMenuConfirm(): void {
  standardPads().forEach((pad, slot) => {
    if (pad.buttons[0]?.pressed) confirmHeld.add(slot);
  });
}

export class StandardGamepadInput {
  public constructor(private readonly slot = 0) {}

  private previous = {
    menu: false,
    primary: false,
    previousCharacter: false,
    nextCharacter: false,
    grab: false,
  };

  public sample(): GamepadIntent {
    const pad = standardPads()[this.slot];
    const pressed = (index: number) => pad?.buttons[index]?.pressed ?? false;
    const left = pressed(DPAD_LEFT);
    const right = pressed(DPAD_RIGHT);
    const axis = pad?.axes[0] ?? 0;
    const verticalAxis = pad?.axes[1] ?? 0;
    const up = pressed(DPAD_UP) || verticalAxis < -STICK_DEAD_ZONE;
    const down = pressed(DPAD_DOWN) || verticalAxis > STICK_DEAD_ZONE;
    const current = {
      menu: pressed(9),
      primary: pressed(SQUARE),
      previousCharacter: pressed(L1),
      nextCharacter: pressed(R1),
      grab: pressed(TRIANGLE),
    };
    const previous = this.previous;
    this.previous = current;
    if (!pressed(CROSS)) confirmHeld.delete(this.slot);

    const previousCharacter =
      current.previousCharacter && !previous.previousCharacter;
    const nextCharacter = current.nextCharacter && !previous.nextCharacter;
    return {
      connected: pad !== undefined,
      menuPressed: current.menu && !previous.menu,
      movement: {
        moveLeft: left || (!right && axis < -STICK_DEAD_ZONE),
        moveRight: right || (!left && axis > STICK_DEAD_ZONE),
        jump: pressed(CROSS) && !confirmHeld.has(this.slot),
      },
      primaryHeld: current.primary,
      primaryPressed: current.primary && !previous.primary,
      cycleDirection:
        previousCharacter === nextCharacter ? 0 : previousCharacter ? -1 : 1,
      grabPressed: current.grab && !previous.grab,
      climbAxis: up === down ? 0 : up ? -1 : 1,
    };
  }
}
