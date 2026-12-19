import Phaser from 'phaser';
import {
  standardPads,
  suppressMenuConfirm,
} from '../input/StandardGamepadInput';
import portrait from './pilot-a2.png';
import './pilotIntro.css';

export function showPilotIntro(
  scene: Phaser.Scene,
  updateMusic: () => void,
): void {
  const dialog = document.createElement('dialog');
  dialog.className = 'pilot-intro';
  dialog.setAttribute('aria-labelledby', 'intro-speaker');
  dialog.setAttribute('aria-describedby', 'intro-line');
  dialog.innerHTML = `
 <div class="intro-panel">
 <strong id="intro-speaker">Pilot</strong>
 <p id="intro-line">I can't believe I survived that...
 <em class="intro-whisper">Where am I?</em></p>
 <button type="button" autofocus>Continue <span aria-hidden="true">❯❯</span></button>
 </div>
 <img src="${portrait}" alt="">`;
  runDialogue(scene, dialog, () => false, updateMusic);
}

export function runDialogue(
  scene: Phaser.Scene,
  dialog: HTMLDialogElement,
  next: () => boolean,
  updateMusic: () => void,
): void {
  document.body.append(dialog);
  const held = () =>
    standardPads()
      .slice(0, 2)
      .some((pad) => pad.buttons[0]?.pressed);
  let previous = held();
  function poll() {
    // Scene updates stop during dialogue. Retry playback here after browser audio unlocks.
    updateMusic();
    const down = held();
    if (down && !previous) finish();
    previous = down;
  }
  function key(event: KeyboardEvent) {
    event.stopImmediatePropagation();
    if (event.key === 'Tab') return;
    event.preventDefault();
    if (!event.repeat && event.key === 'Enter') finish();
  }
  // Space also jumps. Keep its auto-repeat inside the modal until release.
  function release(event: KeyboardEvent) {
    if (event.key === ' ') finish();
  }
  function cleanup() {
    scene.game.events.off(Phaser.Core.Events.PRE_STEP, poll);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, cleanup);
    window.removeEventListener('keydown', key, true);
    window.removeEventListener('keyup', release, true);
    dialog.remove();
  }
  function finish() {
    if (next()) return;
    suppressMenuConfirm();
    dialog.close();
    cleanup();
    scene.sys.resume();
  }
  dialog.oncancel = (e) => e.preventDefault();
  dialog.querySelector('button')!.onclick = finish;
  window.addEventListener('keydown', key, true);
  window.addEventListener('keyup', release, true);
  scene.game.events.on(Phaser.Core.Events.PRE_STEP, poll);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
  scene.sys.pause();
  updateMusic();
  dialog.showModal();
}
