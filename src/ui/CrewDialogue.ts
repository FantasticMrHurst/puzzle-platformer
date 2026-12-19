import type Phaser from 'phaser';
import { runDialogue } from './PilotIntro';
import lines from './dialogue/lines.json';
import './crewDialogue.css';

const art = import.meta.glob<string>('./dialogue/*.png', {
  eager: true,
  import: 'default',
});
const url = (key: string) => art['./dialogue/' + key + '.png']!;
export function showCrewDialogue(
  scene: Phaser.Scene,
  room: '0-2' | '0-3',
  updateMusic: () => void,
): void {
  const script = lines.filter((l) => l.room === room);
  const dialog = document.createElement('dialog');
  dialog.className = 'crew-dialogue';
  dialog.setAttribute('aria-label', 'Crew dialogue');
  dialog.innerHTML =
    '<button type="button" autofocus><img alt="" class="backdrop"><img alt=""><img alt=""><img alt=""><span id="panel" aria-live="polite" aria-atomic="true"><span id="name"></span><span id="speech"></span><span id="hint">Continue ❯</span></span></button>';
  const images = dialog.querySelectorAll('img');
  images[0]!.src = url(room === '0-2' ? 'city' : 'archive');
  const name = dialog.querySelector<HTMLElement>('#name')!;
  const pet = images[3]!;
  let index = 0;
  function render() {
    const row = script[index]!;
    name.textContent = row.speaker;
    dialog.querySelector('#speech')!.textContent = row.text
      .replace(' We detected', '\nWe detected')
      .replace(' Greetings,', '\nGreetings,');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wake = index === 1 && room === '0-3' && !reduced;
    function pose(
      img: HTMLImageElement,
      parts: (string | number)[],
      active: boolean,
    ) {
      const [key, x, y, w] = parts;
      img.src = url(String(key));
      Object.assign(img.style, {
        left: Number(x) / 16 + '%',
        top: Number(y) / 9 + '%',
        width: Number(w) / 16 + '%',
        opacity: active ? '1' : '.69',
        zIndex: active ? '2' : '1',
      });
    }
    for (const side of ['left', 'right'] as const) {
      const active = String(row[side][0]).startsWith(row.speaker.toLowerCase());
      if (active) name.style.left = side === 'left' ? '2.4%' : '79%';
      pose(
        images[side === 'left' ? 1 : 2]!,
        wake && side === 'right' ? script[0]!.right : row[side],
        active,
      );
    }
    pet.hidden = !row.companion;
    if (!row.companion) return;
    pose(pet, row.companion, row.speaker === 'Tinkerer');
    pet.style.zIndex = '3';
    pet.className = index ? 'hover' : '';
    if (wake) {
      pet.src = url('sidekick-launch');
      pet.animate(
        [
          { left: '70.31%', top: '5.89%' },
          { left: '58%', top: '0%' },
          { left: '46.375%', top: '6%' },
        ],
        { duration: 740, easing: 'ease-out' },
      );
      const current = index;
      window.setTimeout(() => {
        if (dialog.open && index === current) pet.src = url('sidekick-awake');
      }, 100);
      window.setTimeout(() => {
        if (dialog.open && index === current) pose(images[2]!, row.right, true);
      }, 420);
    }
  }
  render();
  runDialogue(
    scene,
    dialog,
    () => {
      if (++index >= script.length) return false;
      render();
      return true;
    },
    updateMusic,
  );
}
