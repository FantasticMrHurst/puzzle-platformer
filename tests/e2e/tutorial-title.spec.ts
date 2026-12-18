import { expect, test } from '@playwright/test';

test('starts tutorial co-op from the title screen with a standard gamepad', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const pad = {
      connected: true,
      mapping: 'standard',
      axes: [0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] });
    document.addEventListener('title-pad', (event) => {
      const { index, pressed } = (event as CustomEvent).detail;
      pad.buttons[index]!.pressed = pressed;
    });
  });
  await page.goto('/?level=tutorial-lab');
  await expect(page.getByRole('button', { name: '1 Player' })).toBeFocused({
    timeout: 15_000,
  });
  const press = async (index: number, pressed: boolean) => {
    await page.evaluate(
      (detail) =>
        document.dispatchEvent(new CustomEvent('title-pad', { detail })),
      { index, pressed },
    );
  };
  await press(13, true);
  await expect(page.getByRole('button', { name: '2 Player' })).toBeFocused();
  await press(13, false);
  await press(0, true);
  await expect(
    page.getByRole('group', { name: 'Player selection' }),
  ).toBeHidden();
  const guide = page.getByRole('dialog', { name: 'Controls' });
  const intro = page.getByRole('dialog', { name: 'Pilot' });
  await expect(guide).toBeVisible({ timeout: 20_000 });
  await expect(intro).toBeHidden();
  await press(0, false);
  await page.waitForFunction(
    () => navigator.getGamepads()[0]?.buttons[0]?.pressed === false,
  );
  await page.evaluate(() => new Promise(requestAnimationFrame));
  await press(0, true);
  await expect(guide).toBeHidden();
  await expect(intro).toBeVisible();
  await press(0, false);
  await page.keyboard.press('Enter');
  await expect(intro).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('checkbox', { name: 'Two Players' }),
  ).toBeChecked();
});
