import { CREW_ARCHETYPES } from '../entities/CharacterCatalog';
import { getLabEntries } from '../levels/LevelCatalog';
import hub from '../levels/data/hub.json';
import { CREW_ABILITIES_LAB_ID } from '../levels/crewAbilitiesLab';
import { TUTORIAL_LAB_ID, TUTORIAL_LAB_NAME } from '../levels/tutorialLab';
import { VERDANT_RUINS_ID, VERDANT_RUINS_NAME } from '../levels/verdantRuins';
import { enableCharacterArt } from '../rendering/CharacterArt';

export function showLabMenu(container: HTMLElement): void {
  container.setAttribute('aria-labelledby', 'lab-menu-title');
  container.classList.add('lab-menu');

  const title = document.createElement('h1');
  title.id = 'lab-menu-title';
  title.textContent = 'Puzzle Platformer';

  const intro = document.createElement('p');
  intro.textContent = 'Choose a play lab.';

  const list = document.createElement('ul');
  list.className = 'lab-list';
  list.append(labLink(VERDANT_RUINS_NAME, { level: VERDANT_RUINS_ID }));
  list.append(labLink(TUTORIAL_LAB_NAME, { level: TUTORIAL_LAB_ID }));
  if (import.meta.env.MODE !== 'production') {
    list.append(
      labLink('Room 0-2 · Cavern Village', {
        level: TUTORIAL_LAB_ID,
        startRoom: '0-2',
        guide: 'off',
      }),
    );
  }
  list.append(labLink(hub.name, { level: hub.id }));
  for (const { id, name } of getLabEntries()) {
    const params = new URLSearchParams({ level: id });
    if (id === 'relay-station' || id === CREW_ABILITIES_LAB_ID) {
      enableCharacterArt(params, CREW_ARCHETYPES);
    }
    list.append(labLink(name, params));
  }
  if (import.meta.env.DEV) {
    list.append(
      labLink('Crew Tuning', { level: CREW_ABILITIES_LAB_ID, tune: '1' }),
    );
  }
  list.append(
    labLink('Pilot Animation Preview', {
      level: 'pilot-brute-ranger-lab',
      pilotArt: '1',
    }),
    labLink('Brute Animation Preview', {
      level: 'pilot-brute-ranger-lab',
      pilotArt: '1',
      bruteArt: '1',
    }),
  );

  container.replaceChildren(title, intro, list);
}

function labLink(
  name: string,
  params: Record<string, string> | URLSearchParams,
): HTMLLIElement {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = `?${new URLSearchParams(params)}`;
  link.textContent = name;
  item.append(link);
  return item;
}
