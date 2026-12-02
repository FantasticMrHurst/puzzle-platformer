import { expect, test, type Page } from '@playwright/test';

interface TutorialProbe {
  readonly scene: string;
  readonly roster: readonly {
    readonly id: string;
    readonly position: { readonly x: number; readonly y: number };
  }[];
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

test('loads the 0-3 handoff scene and lands the crew on its deck', async ({
  page,
}) => {
  await page.goto('/?level=tutorial-lab&testHandoff=0-3');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.scene === 'test-room',
  );
  await expect(page.locator('canvas')).toBeVisible();
  await expect
    .poll(async () => {
      const probe = await readTutorialProbe(page);
      return (
        probe.roster.length === 3 &&
        probe.movement.contacts.grounded &&
        probe.roster.every(
          ({ position }) => position.y > 1_600 && position.y < 1_800,
        )
      );
    })
    .toBe(true);
});

test('frames Pilot low and takes him from the starter rope to the shaft', async ({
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
