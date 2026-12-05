import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    tutorialFallCameraSamples: { playerY: number; cameraY: number }[];
  }
}

interface TutorialProbe {
  readonly scene: string;
  readonly activeCharacterId: string;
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
    readonly sectionId?: string;
    readonly fallStarted?: boolean;
    readonly landed?: boolean;
    readonly worldHeight?: number;
    readonly landingWalls?: readonly {
      readonly id: string;
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
    }[];
    readonly corridorGeometry?: readonly {
      readonly id: string;
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
    }[];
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

test('keeps 0-2.1 and 0-3 in one scene through the crew fall', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.addInitScript(() => {
    window.tutorialFallCameraSamples = [];
    function sampleFallCamera(): void {
      const probe = window.__PUZZLE_PLATFORMER_TEST__;
      if (probe?.tutorial?.landed) return;
      if (probe?.tutorial?.fallStarted) {
        window.tutorialFallCameraSamples.push({
          playerY: probe.movement.position.y,
          cameraY: probe.tutorial.cameraScrollY,
        });
      }
      requestAnimationFrame(sampleFallCamera);
    }
    requestAnimationFrame(sampleFallCamera);
  });
  await page.goto('/?level=tutorial-lab&startRoom=0-2.1&testDrop=1');
  await page.waitForFunction(
    () =>
      window.__PUZZLE_PLATFORMER_TEST__?.scene === 'test-room' &&
      window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.sectionId === '0-2.1',
  );
  await expect(page.locator('canvas')).toBeVisible();
  await expect
    .poll(async () => (await readTutorialProbe(page)).tutorial?.landed, {
      timeout: 10_000,
    })
    .toBe(true);
  const fallSamples = await page.evaluate(
    () => window.tutorialFallCameraSamples,
  );
  const firstSample = fallSamples[0];
  expect(firstSample).toBeDefined();
  expect(
    fallSamples.some(({ playerY, cameraY }) => {
      const screenY = playerY - cameraY;
      return (
        playerY - firstSample!.playerY > 180 &&
        cameraY - firstSample!.cameraY > 120 &&
        screenY > 0 &&
        screenY < 720
      );
    }),
    'the camera follows the crew before they land',
  ).toBe(true);
  const landed = await readTutorialProbe(page);
  expect(landed.scene).toBe('test-room');
  expect(landed.tutorial?.sectionId).toBe('0-3');
  expect(landed.tutorial?.worldHeight).toBe(2_400);
  // Whole-pixel rounding can leave the damped camera a few pixels off target.
  await expect
    .poll(async () => {
      const { movement, tutorial } = await readTutorialProbe(page);
      return Math.abs(movement.position.y - tutorial!.cameraScrollY - 424);
    })
    .toBeLessThan(10);
  expect(landed.tutorial?.landingWalls).toEqual([
    { id: 'shaft-west', x: 9_008, y: 1_465, width: 208, height: 335 },
    { id: 'shaft-east', x: 9_504, y: 1_440, width: 260, height: 360 },
  ]);
  expect(landed.tutorial?.corridorGeometry).toHaveLength(5);
  for (const piece of landed.tutorial!.corridorGeometry!) {
    expect(piece.y + piece.height, piece.id).toBeLessThanOrEqual(672);
  }
  expect(landed.roster).toHaveLength(3);
  expect(landed.roster.every(({ position }) => position.y > 1_700)).toBe(true);
  expect(
    landed.roster.every(
      ({ position }) => position.x > 9_216 && position.x < 9_504,
    ),
  ).toBe(true);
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
  const pilotScreenY =
    initial.movement.position.y - initial.tutorial!.cameraScrollY;
  expect(pilotScreenY).toBeGreaterThan(400);
  expect(pilotScreenY).toBeLessThan(450);

  await page.keyboard.down('d');
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position.x, {
      timeout: 10_000,
    })
    .toBeGreaterThan(700);
  await page.keyboard.up('d');

  await page.keyboard.down('w');
  await expect
    .poll(
      async () => {
        const { movement } = await readTutorialProbe(page);
        return movement.contacts.grounded && movement.position.y < 880;
      },
      { timeout: 12_000 },
    )
    .toBe(true);
  await page.keyboard.up('w');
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

  const anchor = (await readTutorialProbe(page)).movement.position;
  await page.keyboard.down('f');
  await expect
    .poll(async () => (await readTutorialProbe(page)).tutorial?.ladderDeployed)
    .toBe(true);
  await page.keyboard.up('f');

  // The first movement press only reels the rope, even when held after packing.
  await page.keyboard.down('d');
  await expect
    .poll(
      async () => (await readTutorialProbe(page)).tutorial?.ladderDeployed,
      { timeout: 4_000 },
    )
    .toBe(false);
  await page.waitForTimeout(150);
  expect((await readTutorialProbe(page)).movement.position).toEqual(anchor);
  await page.keyboard.up('d');

  await page.keyboard.down('f');
  await expect
    .poll(async () => (await readTutorialProbe(page)).tutorial?.ladderDeployed)
    .toBe(true);
  await page.keyboard.up('f');
  await page.keyboard.down('Space');
  await expect
    .poll(
      async () => (await readTutorialProbe(page)).tutorial?.ladderDeployed,
      { timeout: 4_000 },
    )
    .toBe(false);
  expect((await readTutorialProbe(page)).movement.position).toEqual(anchor);
  await page.keyboard.up('Space');
  await page.waitForTimeout(100);
  await page.keyboard.down('Space');
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position.y)
    .toBeLessThan(anchor.y - 10);
  await page.keyboard.up('Space');
  await expect
    .poll(
      async () => (await readTutorialProbe(page)).movement.contacts.grounded,
    )
    .toBe(true);

  await page.keyboard.down('d');
  await page.waitForFunction(
    () =>
      (window.__PUZZLE_PLATFORMER_TEST__?.movement.position.x ?? 0) >= 1_000,
    undefined,
    { timeout: 8_000 },
  );
  await page.keyboard.up('d');
  // Stop on the ledge so the visibility check doesn't depend on catching a
  // frame during a brief run past the edge on a slow browser runner.
  await expect
    .poll(
      async () => {
        const { movement, tutorial } = await readTutorialProbe(page);
        return {
          onLedge: movement.contacts.grounded && movement.position.y < 880,
          beforeEdge: movement.position.x < 1_120,
          lowerFloorInView: (tutorial?.cameraScrollY ?? 0) + 720 > 1_280,
        };
      },
      { timeout: 5_000 },
    )
    .toEqual({ onLedge: true, beforeEdge: true, lowerFloorInView: true });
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
