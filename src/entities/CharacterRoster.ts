export interface RosterMember {
  readonly id: string;
}

export class CharacterRoster<T extends RosterMember> {
  private readonly members: readonly T[];
  private activeIndex = 0;

  public constructor(members: readonly T[]) {
    if (members.length < 1 || members.length > 3) {
      throw new RangeError(
        'A character roster must contain between 1 and 3 members',
      );
    }
    if (new Set(members.map((member) => member.id)).size !== members.length) {
      throw new Error('Character roster member IDs must be unique');
    }

    this.members = [...members];
  }

  public getMembers(): readonly T[] {
    return this.members;
  }

  public getActive(): T {
    return this.members[this.activeIndex]!;
  }

  public getActiveIndex(): number {
    return this.activeIndex;
  }

  public selectSlot(index: number, reserved?: T): boolean {
    if (!Number.isInteger(index) || index < 0 || index >= this.members.length) {
      return false;
    }
    if (index === this.activeIndex || this.members[index] === reserved) {
      return false;
    }

    this.activeIndex = index;
    return true;
  }

  public cycle(direction: -1 | 1, reserved?: T): boolean {
    const count = this.members.length;
    for (let step = 1; step < count; step++) {
      const slot = (this.activeIndex + step * direction + count) % count;
      if (this.selectSlot(slot, reserved)) return true;
    }
    return false;
  }
}
