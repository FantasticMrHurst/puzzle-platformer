import { expect, test } from '@playwright/test';

test('0-3 uses the shared ability to grab, connect and unplug', async ({
  page,
}) => {
  // Carry the plug across the power chamber, which takes longer on software rendering.
  test.setTimeout(60_000);
  await page.goto('/?level=tutorial-lab&testHandoff=0-3&testPlug=1');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
  );
  await page.keyboard.press('3');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.activeCharacterId === 'tinkerer',
  );
  await page.keyboard.down('f');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.carryingPlug,
  );
  await page.keyboard.up('f');

  // The socket is 850 px right of the plug. Start 48 px behind it.
  // Connect with the prongs about 20 px shy of the socket, outside the old window.
  await page.evaluate(
    (distance) => {
      const start = window.__PUZZLE_PLATFORMER_TEST__!.movement.position.x;
      const pad = {
        connected: true,
        mapping: 'standard',
        axes: [0, 0],
        buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
      };
      Object.defineProperty(navigator, 'getGamepads', {
        configurable: true,
        value: () => {
          const x = window.__PUZZLE_PLATFORMER_TEST__!.movement.position.x;
          if (x >= start + distance) pad.buttons[2]!.pressed = true;
          pad.buttons[15]!.pressed = !pad.buttons[2]!.pressed;
          return [pad];
        },
      });
    },
    850 + 48 - 61 - 20,
  );
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.plugPowered,
  );
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.movement.velocity.x === 0,
  );
  expect(
    await page.evaluate(() => window.__PUZZLE_PLATFORMER_TEST__?.plugPowered),
  ).toBe(true);
  await page.evaluate(() => Reflect.deleteProperty(navigator, 'getGamepads'));
  await page.keyboard.press('f');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.carryingPlug,
  );
  expect(
    await page.evaluate(() => window.__PUZZLE_PLATFORMER_TEST__?.plugPowered),
  ).toBe(false);
});
