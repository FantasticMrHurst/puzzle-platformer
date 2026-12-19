import { expect, test } from '@playwright/test';

declare global {
  interface Window {
    crewLandingDurations: number[];
  }
}

const crew = {
  pilot: { slot: 'Digit1', duration: 0.235 },
  brute: { slot: 'Digit2', duration: 0.285 },
  tinkerer: { slot: 'Digit3', duration: 0.165 },
} as const;

test('crew landing audio follows the characters across rooms and shortcuts', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => {
    window.crewLandingDurations = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer) window.crewLandingDurations.push(this.buffer.duration);
      return start.apply(this, args);
    };
  });

  const rooms = [
    {
      id: '0-1',
      query: 'level=tutorial-lab&skipTitle=1',
      characters: ['pilot'],
    },
    {
      id: '0-2',
      query: 'level=tutorial-lab&startRoom=0-2',
      characters: ['pilot', 'brute'],
    },
    {
      id: '0-2.1',
      query: 'level=tutorial-lab&startRoom=0-2.1',
      characters: ['pilot'],
    },
    {
      id: '0-3',
      query: 'level=tutorial-lab&testHandoff=0-3',
      characters: ['pilot', 'brute', 'tinkerer'],
    },
    { id: 'hub', query: 'level=hub', characters: ['pilot', 'tinkerer'] },
  ] as const;

  for (const { id, query, characters } of rooms) {
    await test.step(id, async () => {
      await page.goto('/?' + query);
      if (id === '0-2' || id === '0-2.1') {
        const dialog = page.getByRole('dialog', { name: 'Crew dialogue' });
        for (let i = 0; i < (id === '0-2' ? 3 : 4); i++)
          await dialog.getByRole('button').click();
      }
      if (id === '0-1')
        await page.getByRole('button', { name: 'Continue' }).click();
      await page.locator('#game canvas').click();
      await page.waitForFunction(
        () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
      );
      for (const character of characters) {
        const { slot, duration } = crew[character];
        await page.keyboard.down(slot);
        await page.waitForFunction(
          (name) =>
            window.__PUZZLE_PLATFORMER_TEST__?.activeCharacterId === name,
          character,
        );
        await page.keyboard.up(slot);
        await page.waitForFunction(
          () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
        );
        await page.evaluate(() => (window.crewLandingDurations.length = 0));

        await page.keyboard.down('Space');
        await page.waitForFunction(
          () => !window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
        );
        await page.keyboard.up('Space');
        await page.waitForFunction(
          () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
        );

        // Each character's buffer has a distinct duration in the game mix.
        await expect
          .poll(() =>
            page.evaluate(
              (expected) =>
                window.crewLandingDurations.filter(
                  (actual) => Math.abs(actual - expected) < 0.001,
                ).length,
              duration,
            ),
          )
          .toBe(1);
      }
    });
  }
});
