import Phaser from 'phaser';
import {
  getAudioVolume,
  setAudioVolume,
  type AudioChannel,
} from '../audio/AudioSettings';
import {
  standardPads,
  suppressMenuConfirm,
} from '../input/StandardGamepadInput';
import './pause.css';

// Run outside the paused scene so both halves of a split view share one menu.
export class PauseMenu {
  private readonly dialog = document.createElement('dialog');
  private readonly buttons: HTMLButtonElement[];
  private readonly volumes: HTMLInputElement[];
  private readonly hint: HTMLElement;
  private previous = new Set<string>();
  private reset = false;

  public constructor(
    private readonly scene: Phaser.Scene,
    private readonly hasPartner: () => boolean,
  ) {
    this.dialog.className = 'pause-menu';
    this.dialog.setAttribute('aria-labelledby', 'pause-heading');
    this.dialog.innerHTML = `
      <h1 id="pause-heading">Pause</h1>
      <button>Resume</button>
      <button>Reset Room</button>
      <button role="checkbox" aria-checked="false" aria-describedby="join-hint">Two Players<span aria-hidden="true"></span></button>
      <button>Quit Game</button>
      <p id="join-hint"></p>
      <div class="pause-audio">
        <label>Music volume<input type="range" min="0" max="100" step="5" data-channel="music"></label>
        <label>Effects volume<input type="range" min="0" max="100" step="5" data-channel="effects"></label>
      </div>`;
    this.buttons = Array.from(this.dialog.querySelectorAll('button'));
    this.hint = this.dialog.querySelector('p')!;
    this.volumes = Array.from(
      this.dialog.querySelectorAll('input[type="range"]'),
    );
    for (const volume of this.volumes) {
      const channel = volume.dataset.channel as AudioChannel;
      volume.valueAsNumber = getAudioVolume(channel) * 100;
      volume.oninput = () =>
        setAudioVolume(channel, volume.valueAsNumber / 100);
    }
    this.buttons.forEach((button, index) => {
      button.onclick = () => this.select(index);
      button.onpointermove = () => button.focus();
    });
    this.dialog.oncancel = (event) => {
      event.preventDefault();
      this.close();
    };
    document.body.append(this.dialog);
    window.addEventListener('keydown', this.key, true);
    scene.game.events.on(Phaser.Core.Events.PRE_STEP, this.poll);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.game.events.off(Phaser.Core.Events.PRE_STEP, this.poll);
      window.removeEventListener('keydown', this.key, true);
      this.dialog.remove();
    });
  }

  public get twoPlayers(): boolean {
    return this.scene.registry.get('twoPlayers') === true;
  }

  public takeReset(): boolean {
    const requested = this.reset;
    this.reset = false;
    return requested;
  }

  private refresh(): void {
    const ready = this.hasPartner() && standardPads().length >= 2;
    const toggle = this.buttons[2]!;
    toggle.disabled = !ready && !this.twoPlayers;
    toggle.setAttribute('aria-checked', String(this.twoPlayers));
    const message = !this.hasPartner()
      ? 'A second character must be available.'
      : !ready
        ? 'Connect a second controller and press a button.'
        : this.twoPlayers
          ? 'Two players enabled. Uncheck to play solo.'
          : 'Check Two Players to bring in 2P.';
    if (this.hint.textContent !== message) this.hint.textContent = message;
    if (!this.focusable().some((item) => item === document.activeElement))
      this.buttons[0]!.focus();
  }

  private toggle(): void {
    if (this.dialog.open) return this.close();
    this.scene.sys.pause();
    this.dialog.showModal();
    this.buttons[0]!.focus();
    this.refresh();
  }

  private close(): void {
    suppressMenuConfirm();
    this.dialog.close();
    this.scene.sys.resume();
  }

  private select(index: number): void {
    if (index === 2) {
      this.scene.registry.set('twoPlayers', !this.twoPlayers);
      this.scene.registry.set('awaitingSecondPlayer', false);
      this.refresh();
      return;
    }
    if (index === 3) {
      const fromTitle = this.scene.registry.get('fromTitle');
      this.scene.game.destroy(true);
      window.location.assign(fromTitle ? '?level=tutorial-lab' : '?');
      return;
    }
    this.reset = index === 1;
    this.close();
  }

  private focusable(): (HTMLButtonElement | HTMLInputElement)[] {
    return [
      ...this.buttons.filter((button) => !button.disabled),
      ...this.volumes,
    ];
  }

  private move(direction: number): void {
    const items = this.focusable();
    const current = items.findIndex((item) => item === document.activeElement);
    items[(current + direction + items.length) % items.length]!.focus();
  }

  private readonly key = (event: KeyboardEvent): void => {
    if (!this.dialog.open && this.scene.sys.isPaused()) return;
    if (!this.dialog.open && event.key !== 'Escape') return;
    event.stopImmediatePropagation();
    if (event.key === 'Tab') return;
    const rangeFocused = this.volumes.some(
      (range) => range === document.activeElement,
    );
    if (
      rangeFocused &&
      ['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(
        event.key,
      )
    )
      return;
    event.preventDefault();
    if (event.repeat) return;
    switch (event.key) {
      case 'Escape':
        this.toggle();
        break;
      case 'ArrowUp':
      case 'w':
        this.move(-1);
        break;
      case 'ArrowDown':
      case 's':
        this.move(1);
        break;
      case 'Enter':
      case ' ':
        this.buttons.find((b) => b === document.activeElement)?.click();
        break;
    }
  };

  private readonly poll = (): void => {
    const pads = standardPads().slice(0, 2);
    if (
      pads.length < 2 &&
      this.twoPlayers &&
      !this.scene.registry.get('awaitingSecondPlayer')
    )
      this.scene.registry.set('twoPlayers', false);
    const held = new Set<string>();
    for (const pad of pads) {
      if (pad.buttons[9]?.pressed) held.add('pause');
      if (pad.buttons[1]?.pressed) held.add('back');
      if (pad.buttons[0]?.pressed) held.add('confirm');
      if (pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.55)
        held.add('up');
      if (pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.55)
        held.add('down');
      if (pad.buttons[14]?.pressed || (pad.axes[0] ?? 0) < -0.55)
        held.add('left');
      if (pad.buttons[15]?.pressed || (pad.axes[0] ?? 0) > 0.55)
        held.add('right');
    }
    const previous = this.previous;
    this.previous = held;
    const pressed = (key: string) => held.has(key) && !previous.has(key);
    if (!this.dialog.open && this.scene.sys.isPaused()) return;
    if (pressed('pause')) return this.toggle();
    if (!this.dialog.open) return;
    this.refresh();
    if (pressed('back')) this.close();
    else if (pressed('up')) this.move(-1);
    else if (pressed('down')) this.move(1);
    else if (pressed('left') || pressed('right')) {
      const range = this.volumes.find(
        (item) => item === document.activeElement,
      );
      if (range) {
        if (pressed('right')) range.stepUp();
        else range.stepDown();
        range.dispatchEvent(new Event('input'));
      }
    } else if (pressed('confirm'))
      this.buttons.find((b) => b === document.activeElement)?.click();
  };
}
