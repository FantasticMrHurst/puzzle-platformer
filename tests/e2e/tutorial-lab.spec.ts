import { expect, test, type Page } from '@playwright/test';

interface TutorialProbe {
  readonly scene: string;
  readonly tutorial?: {
    readonly roomId: string;
    readonly transitioning: boolean;
    readonly cameraScrollX: number;
    readonly cameraScrollY: number;
    readonly ladderDeployed: boolean;
    readonly cameraBounds: { readonly x: number; readonly width: number };
  };
  readonly movement: {
    readonly position: { readonly x: number; readonly y: number };
    readonly contacts: {
      readonly grounded: boolean;
      readonly wallDirection: -1 | 0 | 1;
    };
  };
}

test('lists Tutorial Lab and opens at room 0-1', async ({ page }) => {
  await page.goto('/');

  const tutorialLink = page.getByRole('link', {
    name: 'Tutorial · Rooms 0-1 to 0-3',
  });
  await expect(tutorialLink).toHaveAttribute('href', '?level=tutorial-lab');
  await tutorialLink.click();
  await page.waitForFunction(
    () =>
      window.__PUZZLE_PLATFORMER_TEST__?.scene === 'tutorial-lab' &&
      window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.roomId === '0-1',
  );
  await expect(page.locator('canvas')).toBeVisible();
});

test('frames Pilot low in room 0-1 and lets him climb and stow the starter rope', async ({
  page,
}) => {
  test.setTimeout(40_000);
  await page.goto('/?level=tutorial-lab');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.scene === 'tutorial-lab',
  );

  const initial = await readTutorialProbe(page);
  expect(initial.tutorial).toMatchObject({
    roomId: '0-1',
    transitioning: false,
    ladderDeployed: true,
    cameraBounds: { x: 0, width: 3_840 },
  });
  expect(initial.tutorial?.cameraScrollY).toBeGreaterThan(500);

  await page.keyboard.down('d');
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position.x, {
      timeout: 10_000,
    })
    .toBeGreaterThan(700);
  await page.keyboard.up('d');

  await page.keyboard.down('w');
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position.y, {
      timeout: 12_000,
    })
    .toBeLessThan(880);
  await page.keyboard.up('w');

  await expect
    .poll(async () => {
      const probe = await readTutorialProbe(page);
      return (
        probe.movement.contacts.grounded && probe.movement.position.y < 880
      );
    })
    .toBe(true);
  await page.keyboard.down('f');
  await page.waitForTimeout(100);
  await page.keyboard.up('f');
  await expect
    .poll(
      async () => (await readTutorialProbe(page)).tutorial?.ladderDeployed,
      {
        timeout: 4_000,
      },
    )
    .toBe(false);

  await page.keyboard.down('d');
  await expect
    .poll(
      async () => {
        const probe = await readTutorialProbe(page);
        return (
          probe.movement.contacts.grounded &&
          probe.movement.position.y > 1_200 &&
          probe.movement.position.x > 1_152
        );
      },
      { timeout: 15_000 },
    )
    .toBe(true);
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position.x, {
      timeout: 8_000,
    })
    .toBeGreaterThan(1_650);

  await page.keyboard.up('d');
  await expect
    .poll(
      async () => {
        const probe = await readTutorialProbe(page);
        return (
          probe.movement.contacts.grounded && probe.movement.position.x > 1_600
        );
      },
      { timeout: 5_000 },
    )
    .toBe(true);
  await page.keyboard.down('d');
  await page.keyboard.down('w');
  await page.waitForTimeout(450);
  await page.keyboard.up('w');
  await expect
    .poll(
      async () => {
        const probe = await readTutorialProbe(page);
        return (
          probe.movement.contacts.grounded && probe.movement.position.x > 1_900
        );
      },
      { timeout: 8_000 },
    )
    .toBe(true);
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position.x, {
      timeout: 8_000,
    })
    .toBeGreaterThan(2_300);

  await page.keyboard.up('d');
  await expect
    .poll(
      async () => (await readTutorialProbe(page)).movement.contacts.grounded,
      {
        timeout: 5_000,
      },
    )
    .toBe(true);
  await wallJumpToContact(page, 'a', -1);
  await wallJumpToContact(page, 'd', 1);
  await wallJumpToContact(page, 'a', -1);
  await expect
    .poll(
      async () => {
        const probe = await readTutorialProbe(page);
        return (
          probe.movement.contacts.wallDirection === -1 ||
          probe.movement.position.y < 606
        );
      },
      { timeout: 3_000 },
    )
    .toBe(true);
  await page.keyboard.up('a');
  const atLeftBeam = await readTutorialProbe(page);
  await page.keyboard.down('d');
  if (
    atLeftBeam.movement.contacts.wallDirection === -1 &&
    atLeftBeam.movement.position.y >= 606
  ) {
    await page.keyboard.down('w');
    await expect
      .poll(async () => (await readTutorialProbe(page)).movement.position.y, {
        timeout: 2_000,
      })
      .toBeLessThan(atLeftBeam.movement.position.y - 32);
    await page.keyboard.up('w');
  }
  await expect
    .poll(
      async () => {
        const probe = await readTutorialProbe(page);
        return (
          probe.movement.position.x > 2_480 && probe.movement.position.y < 820
        );
      },
      { timeout: 5_000 },
    )
    .toBe(true);
  await page.keyboard.up('d');
  await expect
    .poll(
      async () => {
        const probe = await readTutorialProbe(page);
        return (
          probe.movement.contacts.grounded &&
          probe.movement.position.x > 2_480 &&
          probe.movement.position.x < 2_784 &&
          probe.movement.position.y < 834
        );
      },
      { timeout: 4_000 },
    )
    .toBe(true);
});

async function readTutorialProbe(page: Page): Promise<TutorialProbe> {
  return page.evaluate(() => {
    const probe = window.__PUZZLE_PLATFORMER_TEST__;
    if (probe === undefined) {
      throw new Error('Tutorial test probe is not available');
    }
    return probe;
  });
}

async function wallJumpToContact(
  page: Page,
  direction: 'a' | 'd',
  expectedWall: -1 | 1,
): Promise<void> {
  await page.keyboard.up('w');
  await page.keyboard.up(direction === 'a' ? 'd' : 'a');
  const beforeJump = await readTutorialProbe(page);
  await page.keyboard.down(direction);
  await page.keyboard.down('w');
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position.y, {
      timeout: 2_000,
    })
    .toBeLessThan(beforeJump.movement.position.y - 32);
  await page.keyboard.up('w');
  await expect
    .poll(
      async () =>
        (await readTutorialProbe(page)).movement.contacts.wallDirection,
      { timeout: 5_000 },
    )
    .toBe(expectedWall);
}
