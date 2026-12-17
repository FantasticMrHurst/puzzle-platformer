import './style.css';

import {
  CREW_ABILITIES_LAB_ID,
  HUB_ID,
  TUTORIAL_LAB_ID,
  VERDANT_RUINS_ID,
} from './levels/LevelIds';

const params = new URLSearchParams(window.location.search);
const levelId = params.get('level');
const gameContainer = document.querySelector<HTMLElement>('#game')!;
const isPlaying =
  params.has('level') ||
  (params.get('pilotArt') ?? params.get('scoutArt')) === '1';

let disposeTitle: (() => void) | undefined;
let disposeGame: (() => void) | undefined;
let cancelled = false;

async function startApplication(): Promise<void> {
  if (
    import.meta.env.DEV &&
    levelId === CREW_ABILITIES_LAB_ID &&
    params.get('tune') === '1'
  ) {
    const [{ CREW_ARCHETYPES }, { enableCharacterArt }] = await Promise.all([
      import('./entities/CharacterCatalog'),
      import('./rendering/CharacterArt'),
    ]);
    enableCharacterArt(params, CREW_ARCHETYPES);
    const url = new URL(window.location.href);
    url.search = params.toString();
    window.history.replaceState(window.history.state, '', url);
  }

  if (!isPlaying) {
    gameContainer.removeAttribute('aria-label');
    const { showLabMenu } = await import('./ui/LabMenu');
    if (!cancelled) showLabMenu(gameContainer);
    return;
  }

  if (cancelled) return;
  const showTitle =
    levelId === TUTORIAL_LAB_ID &&
    !params.has('startRoom') &&
    !(import.meta.env.MODE === 'test' && params.has('testHandoff')) &&
    !(import.meta.env.MODE !== 'production' && params.get('skipTitle') === '1');
  if (showTitle) {
    const { showTutorialTitle } = await import('./ui/TutorialTitle');
    if (cancelled) return;
    const navigation = document.querySelector<HTMLElement>('#lab-nav')!;
    showLabNavigation();
    navigation.inert = true;
    disposeTitle = showTutorialTitle(gameContainer, async (onRoomReady) => {
      const { runTutorialLab } = await import('./game/runTutorialLab');
      if (cancelled) return;
      disposeGame = runTutorialLab((start, playWreckMusic) => {
        onRoomReady((twoPlayers) => {
          navigation.inert = false;
          start(twoPlayers);
        }, playWreckMusic);
      });
    });
    return;
  }

  showLabNavigation();
  if (levelId === VERDANT_RUINS_ID) {
    const { runVerdantRuins } = await import('./game/runVerdantRuins');
    if (!cancelled) disposeGame = runVerdantRuins(gameContainer);
    return;
  }
  if (levelId === TUTORIAL_LAB_ID || levelId === HUB_ID) {
    const { runTutorialLab } = await import('./game/runTutorialLab');
    if (!cancelled) disposeGame = runTutorialLab();
    return;
  }

  const { runTestRoom } = await import('./game/runTestRoom');
  if (!cancelled) disposeGame = runTestRoom();
}

function showLabNavigation(): void {
  document.body.classList.add('playing-lab');
  document.querySelector<HTMLElement>('#lab-nav')!.hidden = false;
}

void startApplication();

import.meta.hot?.dispose(() => {
  cancelled = true;
  disposeTitle?.();
  disposeGame?.();
});
