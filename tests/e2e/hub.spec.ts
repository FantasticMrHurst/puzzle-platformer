import { expect, test } from '@playwright/test';
import hub from '../../src/levels/data/hub.json' with { type: 'json' };

test('0-3 waits for the whole crew and delivers them to the HUB arrival', async ({
  page,
}) => {
  await page.goto('/?level=tutorial-lab&testHandoff=0-3&testHubExit=1');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.exit.arrivedCount === 2,
  );
  expect(
    await page.evaluate(() => window.__PUZZLE_PLATFORMER_TEST__?.scene),
  ).toBe('test-room');
  await page.keyboard.down('d');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.exit.arrivedCount === 3,
  );
  await page.keyboard.up('d');
  // The ready doorway stays visible before the HUB loads.
  expect(
    await page.evaluate(() => window.__PUZZLE_PLATFORMER_TEST__?.scene),
  ).toBe('test-room');
  await expect(page.locator('.level-card')).toContainText('HUB', {
    timeout: 10000,
  });
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.scene === 'hub',
  );
  const arrived = await page.evaluate(
    () => window.__PUZZLE_PLATFORMER_TEST__!.roster,
  );
  expect(arrived.map((c) => c.id)).toEqual(['pilot', 'brute', 'tinkerer']);
  const arrival = hub.staticGeometry.find((piece) => piece.id === 'arrival')!;
  for (const actor of arrived) {
    expect(actor.position.x).toBeGreaterThan(arrival.x);
    expect(actor.position.x).toBeLessThan(arrival.x + arrival.width);
    expect(actor.position.y).toBeCloseTo(
      hub.characters.find((c) => c.id === actor.id)!.spawn.y,
      6,
    );
  }
});

test('hub opens with three playable characters and resets to the one-way arrival', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'HUB', exact: true }).click();
  await expect(page).toHaveURL(/\?level=hub$/);
  await page.waitForFunction(
    () =>
      window.__PUZZLE_PLATFORMER_TEST__?.scene === 'hub' &&
      window.__PUZZLE_PLATFORMER_TEST__.movement.contacts.grounded,
  );
  const positions = () =>
    page.evaluate(() =>
      window.__PUZZLE_PLATFORMER_TEST__!.roster.map(({ id, position }) => ({
        id,
        ...position,
      })),
    );
  const start = await positions();
  expect(start.map((c) => c.id)).toEqual(['pilot', 'brute', 'tinkerer']);
  await page.keyboard.down('d');
  await page.waitForFunction(
    () => (window.__PUZZLE_PLATFORMER_TEST__?.movement.position.x ?? 0) > 510,
  );
  await page.keyboard.up('d');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Reset Room' }).click();
  await expect.poll(positions).toEqual(
    start.map(({ id, x, y }) => ({
      id,
      x: expect.closeTo(x, 6),
      y: expect.closeTo(y, 6),
    })),
  );
});
