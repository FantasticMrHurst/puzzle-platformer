import { test } from '@playwright/test';

test('Tinkerer can steer into the cutaway beside the lift while falling', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const pad = {
      connected: true,
      mapping: 'standard',
      axes: [0, 0],
      buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 14 })),
    };
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => [pad],
    });
    const sample = () => {
      const probe = window.__PUZZLE_PLATFORMER_TEST__;
      const position = probe?.movement.position;
      // The previous deck ended at x=3708 with a 200 px full-height wall.
      // Tinkerer's 48 px body must enter that former wall before clearing
      // its bottom at y=2000.
      if (
        probe?.activeCharacterId === 'tinkerer' &&
        position &&
        position.x < 3726 &&
        position.y < 1964 &&
        !probe.movement.contacts.grounded
      ) {
        document.documentElement.dataset.deckCutawayEntered = 'true';
        pad.buttons[14]!.pressed = false;
        return;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto(
    '/?level=tutorial-lab&testHandoff=0-3&testDeckDrop=1&guide=off',
  );
  await page.waitForFunction(
    () => document.documentElement.dataset.deckCutawayEntered === 'true',
  );
  await page.waitForFunction(() => {
    const movement = window.__PUZZLE_PLATFORMER_TEST__?.movement;
    return movement?.contacts.grounded && movement.position.y > 2100;
  });
});
