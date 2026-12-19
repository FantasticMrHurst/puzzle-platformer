import './levelCard.css';

const chapters = {
  '0-1': ['0-1', 'Crash Site'],
  '0-2': ['0-2', 'Cavern Village'],
  '0-2.1': ['0-2.1', 'Upper Viaduct'],
  '0-3': ['0-3', 'The Archive'],
  hub: ['0-3 Complete', 'HUB'],
} as const;

export const CARD_FADE_MS = 320;
const CARD_HOLD_MS = 1200;
export const CARD_DURATION_MS = CARD_HOLD_MS + 2 * CARD_FADE_MS;

// One overlay covers both players. Its owner supplies elapsed time so that
// pausing or resetting the room also pauses or cancels its title card.
export class LevelCard {
  private readonly screen = document.createElement('div');
  private readonly title = document.createElement('div');

  constructor(room: keyof typeof chapters) {
    const [number, name] = chapters[room];
    this.screen.className = 'level-card';
    this.screen.setAttribute('role', 'status');
    const label = document.createElement('span');
    label.textContent = number;
    this.title.append(label, name);
    this.screen.append(this.title);
    document.body.append(this.screen);
    this.draw(0);
  }

  public draw(elapsedMs: number): void {
    const edge = Math.min(elapsedMs, CARD_DURATION_MS - elapsedMs);
    this.screen.style.opacity = String(Math.min(1, edge / CARD_FADE_MS));
    this.title.style.opacity = String(
      Math.min(1, Math.max(0, (edge - CARD_FADE_MS) / 160)),
    );
  }

  public remove(): void {
    this.screen.remove();
  }
}
