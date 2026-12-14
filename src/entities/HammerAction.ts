import { hammerClips, type Strike } from '../rendering/HammerClip';

interface Swing {
  kind: Strike;
  direction: -1 | 1;
  onContact?: () => void;
}

export interface HammerPose {
  kind: Strike;
  direction: -1 | 1;
  elapsedMs: number;
  contact: boolean;
}

// Simulation owns the clock so the break and the pose share one fixed step,
// even when several steps run between two rendered frames.
export class HammerAction {
  private current?: Swing;
  private queued?: Swing;
  private elapsedMs = 0;
  private hit = false;

  public start(swing: Swing): void {
    if (this.current) this.queued = swing;
    else this.current = swing;
  }

  public reset(): void {
    this.current = undefined;
    this.queued = undefined;
    this.elapsedMs = 0;
    this.hit = false;
  }

  public advance(
    seconds: number,
    grounded: boolean,
    interrupted: boolean,
  ): HammerPose | undefined {
    if (!this.current) return;
    // Falling through the smashed hatch should leave the follow-through intact.
    if (interrupted || (!grounded && !this.hit)) {
      this.reset();
      return;
    }
    if (this.elapsedMs >= hammerClips[this.current.kind].duration) {
      const next = this.queued;
      this.reset();
      if (!grounded || !next) return;
      this.start(next);
    }
    const { kind, direction, onContact } = this.current;
    const elapsedMs = this.elapsedMs;
    const contact = !this.hit && elapsedMs >= hammerClips[kind].contact.start;
    this.elapsedMs += seconds * 1000;
    if (contact) {
      this.hit = true;
      onContact?.();
    }
    return { kind, direction, elapsedMs, contact };
  }
}
