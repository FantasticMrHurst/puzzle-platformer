import Phaser from 'phaser';
import {
  standardPads,
  suppressMenuConfirm,
} from '../input/StandardGamepadInput';
import './tutorialControls.css';

export function showTutorialControls(
  scene: Phaser.Scene,
  onConfirm: () => void,
): void {
  const dialog = document.createElement('dialog');
  dialog.className = 'tutorial-controls';
  dialog.setAttribute('aria-labelledby', 'tutorial-controls-title');
  dialog.innerHTML = `
    <h1 id="tutorial-controls-title">Controls</h1>
    <table>
      <thead><tr><th scope="col">Action</th><th scope="col">Keyboard</th><th scope="col">Xbox Controller</th></tr></thead>
      <tbody>
        <tr><th scope="row">Move</th><td><span class="control-keys"><kbd>←</kbd> <kbd>→</kbd></span> or <span class="control-keys"><kbd>A</kbd> <kbd>D</kbd></span></td><td>Left stick or D-pad</td></tr>
        <tr><th scope="row">Jump</th><td><kbd>↑</kbd>, <kbd>W</kbd> or <kbd>Space</kbd></td><td><kbd>A</kbd></td></tr>
        <tr><th scope="row">Use ability</th><td><kbd>F</kbd></td><td><kbd>X</kbd></td></tr>
        <tr><th scope="row">Climb rope</th><td><span class="control-keys"><kbd>↑</kbd> <kbd>↓</kbd></span> or <span class="control-keys"><kbd>W</kbd> <kbd>S</kbd></span></td><td>Left stick or D-pad up/down</td></tr>
        <tr><th scope="row">Switch crew</th><td><span class="control-keys"><kbd>Q</kbd> <kbd>E</kbd></span> or <span class="control-keys"><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd></span></td><td><span class="control-keys"><kbd>LB</kbd> <kbd>RB</kbd></span></td></tr>
        <tr><th scope="row">Pause</th><td><kbd>Esc</kbd></td><td><kbd>Menu</kbd></td></tr>
        <tr><th scope="row">Reset room</th><td><kbd>R</kbd></td><td>Pause → Reset Room</td></tr>
      </tbody>
    </table>
    <button type="button" autofocus>
      Continue <span><kbd>Enter</kbd> or <kbd>A</kbd></span>
    </button>`;
  const button = dialog.querySelector('button')!;
  const input = new AbortController();

  function cleanup(): void {
    input.abort();
    scene.game.events.off(Phaser.Core.Events.PRE_STEP, poll);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, cleanup);
    dialog.remove();
  }

  function confirm(): void {
    suppressMenuConfirm();
    cleanup();
    onConfirm();
  }

  const confirmHeld = () =>
    standardPads()
      .slice(0, 2)
      .map((pad) => pad.buttons[0]?.pressed ?? false);
  let previous = confirmHeld();
  function poll(): void {
    const current = confirmHeld();
    const pressed = current.some((down, index) => down && !previous[index]);
    previous = current;
    if (pressed) confirm();
  }

  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Tab') return;
      event.stopImmediatePropagation();
      event.preventDefault();
      if (event.key === 'Enter' && !event.repeat) confirm();
    },
    { capture: true, signal: input.signal },
  );
  dialog.addEventListener('cancel', (event) => event.preventDefault());
  button.addEventListener('click', confirm);
  document.body.append(dialog);
  scene.game.events.on(Phaser.Core.Events.PRE_STEP, poll);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
  dialog.showModal();
}
