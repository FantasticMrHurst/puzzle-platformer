import type { CharacterRoster } from '../entities/CharacterRoster';
import type { PlayerCharacter } from '../entities/PlayerCharacter';
import type { RopeLadder } from '../environment/RopeLadder';
import {
  NEUTRAL_PLAYER_INTENT,
  type PlayerIntent,
} from '../input/PlayerIntent';
import { PlayerIntentMapper } from '../input/PlayerIntentMapper';
import { StandardGamepadInput } from '../input/StandardGamepadInput';

export function playerControls(
  character: PlayerCharacter,
  ladder: RopeLadder | undefined,
  intent: PlayerIntent,
  climbAxis: -1 | 0 | 1,
  primaryPressed: boolean,
  grabPressed: boolean,
  useAbility: (character: PlayerCharacter) => void,
) {
  if (character.isShocked()) return undefined;
  const controls = ladder?.filterControls(
    character,
    intent,
    climbAxis,
    primaryPressed || grabPressed,
  );
  if (primaryPressed && !controls?.locked) useAbility(character);
  if (ladder?.isCasting(character)) return undefined;
  return {
    intent: controls?.intent ?? intent,
    climbAxis: controls?.climbAxis ?? climbAxis,
    grabPressed,
  };
}

export class TutorialCoop {
  private readonly pad = new StandardGamepadInput(1);
  private readonly mapper = new PlayerIntentMapper();
  private suppressAbility = false;
  public partner?: PlayerCharacter;
  public intent: PlayerIntent = NEUTRAL_PLAYER_INTENT;
  public climbAxis: -1 | 0 | 1 = 0;
  public primaryHeld = false;
  public primaryPressed = false;
  public grabPressed = false;

  public sample(
    roster: CharacterRoster<PlayerCharacter>,
    paused = false,
  ): void {
    const input = this.pad.sample();
    const members = roster.getMembers();
    const first = roster.getActive();
    const previous = this.partner;
    if (!input.connected || members.length < 2 || paused) {
      this.reset();
      return;
    }
    if (!previous || !members.includes(previous) || previous === first) {
      this.partner = members.find((member) => member !== first);
    } else if (input.cycleDirection) {
      const index = members.indexOf(previous);
      for (let step = 1; step < members.length; step++) {
        const next =
          members[
            (index + step * input.cycleDirection + members.length) %
              members.length
          ];
        if (next !== first) {
          this.partner = next;
          break;
        }
      }
    }
    const changed = previous !== this.partner;
    if (changed) {
      this.clearEdges();
      this.suppressAbility = input.primaryHeld;
    }
    if (!input.primaryHeld) this.suppressAbility = false;
    const motion = this.mapper.map(input.movement);
    this.intent = {
      ...motion,
      jumpPressed: this.intent.jumpPressed || (!changed && motion.jumpPressed),
      jumpReleased: this.intent.jumpReleased || motion.jumpReleased,
    };
    this.climbAxis = input.climbAxis;
    this.primaryHeld = input.primaryHeld && !this.suppressAbility;
    this.primaryPressed ||= input.primaryPressed && !this.suppressAbility;
    this.grabPressed ||= input.grabPressed && !changed;
  }

  public clearEdges(): void {
    this.intent = { ...this.intent, jumpPressed: false, jumpReleased: false };
    this.primaryPressed = false;
    this.grabPressed = false;
  }

  public reset(): void {
    this.partner = undefined;
    this.intent = NEUTRAL_PLAYER_INTENT;
    this.primaryPressed = this.primaryHeld = this.grabPressed = false;
    this.climbAxis = 0;
    this.mapper.reset();
  }
}
