import clips from '../assets/tutorial/archive/motion.json';

type Clip = Exclude<keyof typeof clips, 'anchor' | 'facing' | 'timing'>;
function pose(clip: Clip, ms: number): string {
  const frames = clips[clip];
  let time = ms % frames.reduce((sum, frame) => sum + Number(frame[1]), 0);
  for (const [name, duration] of frames) {
    if (time < Number(duration)) return String(name);
    time -= Number(duration);
  }
  return String(frames[0]![0]);
}

// All coordinates are local to the archive. The burst contains the first 480 ms of release.
export type ArchiveRescueCue = 'trill' | 'purr';
const DOOR_ARRIVAL_MS = 4510;
const DOOR_CALL_INTERVAL_MS = 8000;

export class ArchiveRescue {
  private elapsed = 0;
  private arrival?: number;
  private skipped = false;
  private nextDoorCallMs = DOOR_ARRIVAL_MS;
  private purred = false;
  public released = false;

  public constructor(
    private readonly playCue?: (cue: ArchiveRescueCue) => void,
  ) {}

  public reset(): void {
    this.elapsed = 0;
    this.arrival = undefined;
    this.skipped = false;
    this.nextDoorCallMs = DOOR_ARRIVAL_MS;
    this.purred = false;
    this.released = false;
  }
  public skip(): void {
    this.skipped = true;
  }
  public advance(ms: number, open: boolean) {
    if (!this.released) return;
    this.elapsed += ms;
    const t = this.elapsed;
    const follow = !this.skipped;
    if (t < 910)
      return {
        x: 2906,
        y: 980,
        frame: pose('release', t),
        burst: t < 480 ? Math.floor(t / 40) : undefined,
        follow,
      };
    if (t < DOOR_ARRIVAL_MS) {
      const frame = pose('scurry', t - 910);
      return {
        x: Math.round(2906 - (1076 * (t - 910)) / 3600),
        y: 980 - (frame === 'stride' ? 4 : frame === 'kick' ? 2 : 0),
        frame,
        follow,
      };
    }
    if (!open) {
      if (t >= this.nextDoorCallMs) {
        this.nextDoorCallMs = t + DOOR_CALL_INTERVAL_MS;
        this.playCue?.('trill');
      }
      return {
        x: 1830,
        y: 980,
        frame: pose('wait', t - DOOR_ARRIVAL_MS),
        follow: follow && t < 4910,
      };
    }
    if (this.arrival === undefined) this.arrival = t;
    const bedTime = t - this.arrival;
    const u = Math.min(1, bedTime / 320);
    if (u === 1 && !this.purred) {
      this.purred = true;
      this.playCue?.('purr');
    }
    return {
      x: Math.round(1830 - 175 * u),
      y: Math.round(980 - 21 * u - 200 * u * (1 - u)),
      frame:
        bedTime < 1840 ? pose('bed', bedTime) : pose('sleep', bedTime - 1840),
      follow: follow && bedTime < 2100,
    };
  }
}
