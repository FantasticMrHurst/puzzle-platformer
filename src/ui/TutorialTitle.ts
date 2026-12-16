import {
  standardPads,
  suppressMenuConfirm,
} from '../input/StandardGamepadInput';
import {
  loadTitleArt,
  menuRevealSeconds,
  paintTitle,
  spacePoster,
  titleSize,
  wreckCutSeconds,
  wreckPoster,
} from './TutorialTitleArt';
import './tutorialTitle.css';

export function showTutorialTitle(
  container: HTMLElement,
  start: (twoPlayers: boolean, revealGame: () => void) => void,
): () => void {
  const screen = document.createElement('section');
  screen.className = 'tutorial-title';
  screen.setAttribute(
    'aria-label',
    'The Magnificent Miscalculations of Dr. Moonbottom',
  );
  screen.innerHTML = `
    <canvas width="${titleSize.width}" height="${titleSize.height}" aria-hidden="true"></canvas>
    <div class="tutorial-title-menu" aria-label="Player selection" role="group" hidden>
      <button type="button">1 Player</button>
      <button type="button">2 Player</button>
      <button type="button">Quit</button>
    </div>
    <p role="status" class="tutorial-title-status" hidden>You can close this tab.</p>`;
  container.append(screen);
  document.body.classList.add('showing-tutorial-title');

  const canvas = screen.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  const menu = screen.querySelector<HTMLElement>('.tutorial-title-menu')!;
  const status = screen.querySelector<HTMLElement>('[role=status]')!;
  const buttons = [...menu.querySelectorAll('button')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abort = new AbortController();
  let frame = 0;
  let layers: Awaited<ReturnType<typeof loadTitleArt>> | undefined;
  let begin: number | undefined;
  let selection: { at: number; twoPlayers: boolean } | undefined;
  let focused = 0;
  let quit = false;
  let previous = new Set<string>();

  canvas.style.backgroundImage = `url("${spacePoster}")`;

  const dispose = (): void => {
    abort.abort();
    cancelAnimationFrame(frame);
    screen.remove();
    document.body.classList.remove('showing-tutorial-title');
  };

  function focus(index: number): void {
    focused = (index + buttons.length) % buttons.length;
    buttons.forEach((button, i) => {
      button.dataset.focused = String(i === focused);
    });
    buttons[focused]?.focus({ preventScroll: true });
  }

  function select(index: number): void {
    if (menu.hidden || selection || quit) return;
    menu.hidden = true;
    if (index === 2) {
      quit = true;
      status.hidden = false;
      window.close();
      return;
    }
    selection = { at: performance.now(), twoPlayers: index === 1 };
    if ((!context || !layers) && !reducedMotion) {
      canvas.style.backgroundImage = `url("${wreckPoster}")`;
    }
  }

  buttons.forEach((button, index) => {
    button.addEventListener('focus', () => {
      focused = index;
      buttons.forEach((item, i) => {
        item.dataset.focused = String(i === index);
      });
    });
    button.addEventListener('pointerenter', () => focus(index));
    button.addEventListener('click', () => select(index));
  });

  window.addEventListener(
    'keydown',
    (event) => {
      if (
        menu.hidden ||
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(event.key)) {
        event.preventDefault();
        focus(
          focused + (event.key === 'ArrowUp' || event.key === 'w' ? -1 : 1),
        );
      }
    },
    { signal: abort.signal },
  );

  function pollController(): void {
    const held = new Set<string>();
    for (const pad of standardPads().slice(0, 2)) {
      if (pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.55)
        held.add('up');
      if (pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.55)
        held.add('down');
      if (pad.buttons[0]?.pressed) held.add('confirm');
    }
    if (!menu.hidden) {
      if (held.has('up') && !previous.has('up')) focus(focused - 1);
      else if (held.has('down') && !previous.has('down')) focus(focused + 1);
      else if (held.has('confirm') && !previous.has('confirm')) select(focused);
    }
    previous = held;
  }

  function animate(now: number): void {
    const elapsed = begin === undefined ? 0 : (now - begin) / 1000;
    const time = reducedMotion ? menuRevealSeconds : elapsed;
    pollController();
    if (time >= menuRevealSeconds && menu.hidden && !selection && !quit) {
      menu.hidden = false;
      focus(0);
    }
    const launch = selection && Math.max(0, (now - selection.at) / 1000);
    if (context && layers) {
      paintTitle(
        context,
        layers,
        time,
        reducedMotion && selection ? wreckCutSeconds + 0.3 : launch,
      );
    }
    if (
      selection &&
      launch !== undefined &&
      launch >= (reducedMotion ? 0.6 : 5.35)
    ) {
      suppressMenuConfirm();
      screen.classList.add('is-handing-off');
      document.body.classList.remove('showing-tutorial-title');
      start(selection.twoPlayers, dispose);
      return;
    }
    if (!quit) frame = requestAnimationFrame(animate);
  }

  void loadTitleArt()
    .then((loaded) => {
      layers = loaded;
      begin = performance.now();
    })
    .catch(() => {
      begin = performance.now() - menuRevealSeconds * 1000;
    });
  frame = requestAnimationFrame(animate);
  return dispose;
}
