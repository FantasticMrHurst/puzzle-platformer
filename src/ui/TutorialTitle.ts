import { LevelCard, CARD_DURATION_MS, CARD_FADE_MS } from './LevelCard';
import { audioMix } from '../audio/AudioMix';
import { getAudioPlaybackVolume } from '../audio/AudioSettings';
import titleMusicUrl from '../assets/audio/areas/title.mp3';
import panelPopUrl from '../assets/audio/tutorial/ship-panel-pop.wav';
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
  wreckHoldSeconds,
  wreckPoster,
} from './TutorialTitleArt';
import './tutorialTitle.css';

export function showTutorialTitle(
  container: HTMLElement,
  prepare: (
    ready: (
      start: (twoPlayers: boolean) => void,
      playWreckMusic: () => void,
    ) => void,
  ) => Promise<void>,
): () => void {
  const screen = document.createElement('section');
  screen.className = 'tutorial-title';
  screen.setAttribute(
    'aria-label',
    'The Magnificent Miscalculations of Dr. Moonbottom',
  );
  screen.innerHTML = `
    <div class="tutorial-title-stage">
    <canvas width="${titleSize.width}" height="${titleSize.height}" aria-hidden="true"></canvas>
    <div class="tutorial-title-menu" aria-label="Player selection" role="group" hidden>
      <button type="button">1 Player</button>
      <button type="button">2 Player</button>
      <button type="button">Quit</button>
    </div>
    <p role="status" class="tutorial-title-status" hidden></p>
    </div>`;
  container.append(screen);

  const canvas = screen.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  const menu = screen.querySelector<HTMLElement>('.tutorial-title-menu')!;
  const status = screen.querySelector<HTMLElement>('[role=status]')!;
  const buttons = [...menu.querySelectorAll('button')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abort = new AbortController();
  const titleMusic = new Audio(titleMusicUrl);
  const panelPop = new Audio(panelPopUrl);
  titleMusic.loop = true;

  const startTitleMusic = (): void => {
    if (selectedAt !== undefined || quit || !titleMusic.paused) return;
    titleMusic.volume = getAudioPlaybackVolume('music', audioMix.music.title);
    // A gesture retries playback when the browser blocks autoplay.
    if (titleMusic.volume > 0) void titleMusic.play().catch(() => {});
  };
  let frame = 0;
  let layers: Awaited<ReturnType<typeof loadTitleArt>> | undefined;
  let begin: number | undefined;
  let selectedAt: number | undefined;
  let startTutorial: ((twoPlayers: boolean) => void) | undefined;
  let playWreckMusic: (() => void) | undefined;
  let twoPlayers = false;
  let wreckTimer: number | undefined;
  let openingCard: LevelCard | undefined;
  let focused = 0;
  let quit = false;
  let previous = new Set<string>();

  canvas.style.backgroundImage = `url("${spacePoster}")`;

  const dispose = (): void => {
    abort.abort();
    titleMusic.pause();
    panelPop.pause();
    cancelAnimationFrame(frame);
    window.clearTimeout(wreckTimer);
    openingCard?.remove();
    screen.remove();
  };

  function focus(index: number): void {
    focused = (index + buttons.length) % buttons.length;
    buttons.forEach((button, i) => {
      button.dataset.focused = String(i === focused);
    });
    buttons[focused]?.focus({ preventScroll: true });
  }

  function select(index: number): void {
    if (menu.hidden || !startTutorial || selectedAt !== undefined || quit)
      return;
    menu.hidden = true;
    if (index === 2) {
      quit = true;
      titleMusic.pause();
      status.textContent = 'You can close this tab.';
      status.hidden = false;
      window.close();
      return;
    }
    twoPlayers = index === 1;
    selectedAt = performance.now();
    // Selection starts the panel blast in the next animation frame.
    panelPop.volume = getAudioPlaybackVolume('effects', audioMix.panelPop);
    if (!reducedMotion && panelPop.volume > 0)
      void panelPop.play().catch(() => {});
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

  window.addEventListener('pointerdown', startTitleMusic, {
    signal: abort.signal,
  });
  window.addEventListener('keydown', startTitleMusic, {
    signal: abort.signal,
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
    if (
      time >= menuRevealSeconds &&
      menu.hidden &&
      selectedAt === undefined &&
      !quit &&
      startTutorial
    ) {
      menu.hidden = false;
      focus(0);
    }
    const launch =
      selectedAt === undefined
        ? undefined
        : Math.max(0, (now - selectedAt) / 1000);
    if (launch !== undefined && (reducedMotion || launch >= wreckCutSeconds)) {
      screen.dataset.phase = 'wreck';
      titleMusic.pause();
      playWreckMusic?.();
      if (context && layers) paintTitle(context, layers, time, wreckCutSeconds);
      else canvas.style.backgroundImage = `url("${wreckPoster}")`;
      wreckTimer = window.setTimeout(
        () => {
          const card = new LevelCard('0-1');
          openingCard = card;
          const start = performance.now();
          function reveal(now: number): void {
            if (now - start < CARD_DURATION_MS - CARD_FADE_MS) {
              card.draw(now - start);
              frame = requestAnimationFrame(reveal);
              return;
            }
            suppressMenuConfirm();
            dispose();
            startTutorial?.(twoPlayers);
          }
          frame = requestAnimationFrame(reveal);
        },
        (reducedMotion ? 0.6 : wreckHoldSeconds) * 1000,
      );
      return;
    }
    if (context && layers) paintTitle(context, layers, time, launch);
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
  void prepare((start, playMusic) => {
    startTutorial = start;
    playWreckMusic = playMusic;
  }).catch(() => {
    status.textContent = 'The tutorial could not load. Reload to try again.';
    status.hidden = false;
  });
  startTitleMusic();
  frame = requestAnimationFrame(animate);
  return dispose;
}
