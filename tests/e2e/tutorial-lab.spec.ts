import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    secondPad: Window['tutorialPad'];
    tutorialPad: {
      connected: boolean;
      buttons: { pressed: boolean }[];
      axes: number[];
    };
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

async function startTwoPlayerTutorial(page: Page) {
  await page.addInitScript(() => {
    const makePad = () => ({
      connected: true,
      mapping: 'standard',
      axes: [0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    });
    window.tutorialPad = makePad();
    window.secondPad = makePad();
    Object.defineProperty(navigator, 'getGamepads', {
      value: () => [window.tutorialPad, window.secondPad],
    });
  });
  await page.goto('/?level=tutorial-lab&startRoom=0-2.1');
  await advanceMeeting(page, ['Brute', 'Tinkerer', 'Pilot', 'Tinkerer']);
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
  );
  const toggle = page.getByRole('checkbox', { name: 'Two Players' });
  await page.keyboard.press('Escape');
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await page.keyboard.press('Escape');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.partnerId === 'brute',
  );
  return toggle;
}

test('two pads split diagonally, pause and regroup', async ({ page }) => {
  // CI renders two full-height cameras in software during the return trip.
  test.setTimeout(test.info().config.metadata.ci ? 150_000 : 90_000);
  const toggle = await startTwoPlayerTutorial(page);
  const start = await readTutorialProbe(page);
  await page.evaluate(() => {
    window.tutorialPad.axes[0] = -1;
    window.secondPad.axes[0] = 1;
  });
  await page.waitForFunction(() => {
    const progress = window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.splitProgress;
    return progress !== undefined && progress > 0 && progress < 1;
  });
  await page.evaluate(() => {
    window.tutorialPad.axes[0] = window.secondPad.axes[0] = 0;
  });
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.splitProgress === 1,
  );
  const apart = await readTutorialProbe(page);
  // Sample the rendered divider above and below the players, away from labels.
  const frame = await page.locator('canvas').screenshot();
  const crossings = await page.evaluate(async (png) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + png;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    return [0.12, 0.88].map((row) => {
      const pixels = context.getImageData(
        0,
        row * image.height,
        image.width,
        1,
      ).data;
      for (let x = Math.floor(image.width * 0.3); x < image.width * 0.7; x++) {
        const i = x * 4;
        if (pixels[i]! > 150 && pixels[i + 2]! > 205 && pixels[i + 1]! < 190)
          return x / image.width;
      }
      return -1;
    });
  }, frame.toString('base64'));
  expect(Math.min(...crossings)).toBeGreaterThan(0.3);
  expect(Math.abs(crossings[0]! - crossings[1]!)).toBeGreaterThan(0.15);
  await page.evaluate(() => {
    window.secondPad.buttons[9]!.pressed = true;
  });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(toggle).toBeChecked();
  await page.evaluate(() => {
    window.secondPad.buttons[9]!.pressed = false;
  });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(apart.roster[0]!.position.x).toBeLessThan(start.roster[0]!.position.x);
  expect(apart.roster[1]!.position.x).toBeGreaterThan(
    start.roster[1]!.position.x,
  );
  await page.evaluate(() => {
    window.tutorialPad.axes[0] = 1;
    window.secondPad.axes[0] = -1;
  });
  await page.waitForFunction(() => {
    const progress = window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.splitProgress;
    return progress !== undefined && progress < 1;
  });
  await page.evaluate(() => {
    window.tutorialPad.axes[0] = window.secondPad.axes[0] = 0;
  });
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.splitProgress === 0,
  );
  const reunited = await readTutorialProbe(page);
  expect(reunited.roster[0]!.position.x).toBeGreaterThan(
    apart.roster[0]!.position.x,
  );
  expect(reunited.roster[1]!.position.x).toBeLessThan(
    apart.roster[1]!.position.x,
  );
});

test('two pads switch only to free characters and support drop-out and rejoin', async ({
  page,
}) => {
  if (test.info().config.metadata.ci) test.setTimeout(60_000);
  const toggle = await startTwoPlayerTutorial(page);
  await page.evaluate(() => {
    window.secondPad.buttons[5]!.pressed = true;
  });
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.partnerId === 'tinkerer',
  );
  await page.evaluate(() => {
    window.tutorialPad.buttons[4]!.pressed = true;
  });
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.activeCharacterId === 'brute',
  );
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(toggle).not.toBeChecked();
  await page.keyboard.press('Escape');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.partnerId === undefined,
  );
  expect((await readTutorialProbe(page)).activeCharacterId).toBe('brute');
  await page.keyboard.press('Escape');
  await toggle.click();
  await page.keyboard.press('Escape');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.partnerId === 'pilot',
  );
  await page.evaluate(() => {
    window.secondPad.connected = false;
  });
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.partnerId === undefined,
  );
  expect((await readTutorialProbe(page)).activeCharacterId).toBe('brute');
});

test('pause freezes an airborne player, resumes and quits to the labs', async ({
  page,
}) => {
  await page.goto('/?level=tutorial-lab&skipTitle=1');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
  );
  await page.keyboard.down('Space');
  await page.waitForFunction(
    () =>
      window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded === false,
  );
  await page.keyboard.press('Escape');
  await page.keyboard.up('Space');
  await expect(page.getByRole('dialog')).toBeVisible();
  const frozen = await readTutorialProbe(page);
  await page.waitForTimeout(500);
  expect(await readTutorialProbe(page)).toEqual(frozen);
  await page.keyboard.press('Enter');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
  );
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Quit Game' }).click();
  await expect(page.locator('.lab-menu')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('accepts controller input in 0-1 and keyboard after disconnect', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.tutorialPad = {
      connected: true,
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
      axes: [0, 0],
    };
    Object.defineProperty(navigator, 'getGamepads', {
      value: () => [{ ...window.tutorialPad, mapping: 'standard' }],
    });
  });
  await page.goto('/?level=tutorial-lab&skipTitle=1');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
  );
  const start = (await readTutorialProbe(page)).movement.position;
  await page.evaluate(() => {
    window.tutorialPad.axes[0] = 1;
  });
  await page.waitForFunction(
    (startX) =>
      (window.__PUZZLE_PLATFORMER_TEST__?.movement.position.x ?? 0) >
      startX + 60,
    start.x,
  );
  await page.evaluate(() => {
    window.tutorialPad.axes[0] = 0;
    window.tutorialPad.buttons[0]!.pressed = true;
  });
  await page.waitForFunction(
    (startY) =>
      (window.__PUZZLE_PLATFORMER_TEST__?.movement.position.y ?? Infinity) <
      startY - 30,
    start.y,
  );
  await page.evaluate(() => {
    window.tutorialPad.buttons[0]!.pressed = false;
    window.tutorialPad.buttons[9]!.pressed = true;
  });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('checkbox')).toBeDisabled();
  await page.evaluate(() => {
    window.tutorialPad.buttons[9]!.pressed = false;
    window.tutorialPad.buttons[13]!.pressed = true;
  });
  await expect(page.getByRole('button', { name: 'Reset Room' })).toBeFocused();
  await page.evaluate(() => {
    window.tutorialPad.buttons[13]!.pressed = false;
    window.tutorialPad.buttons[0]!.pressed = true;
  });
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position)
    .toEqual(start);
  await page.evaluate(() => {
    window.tutorialPad.connected = false;
  });
  await page.keyboard.down('d');
  await expect
    .poll(async () => (await readTutorialProbe(page)).movement.position.x)
    .toBeGreaterThan(start.x + 30);
  await page.keyboard.up('d');
});

test('the cavern shortcut starts Pilot and Brute in room 0-2', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Room 0-2 · Cavern Village' }).click();
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.roomId === '0-2',
  );
  await expect(page.getByRole('dialog', { name: 'Crew dialogue' })).toHaveCount(
    0,
  );
  const probe = await readTutorialProbe(page);
  expect(probe.roster.map(({ id }) => id)).toEqual(['pilot', 'brute']);
  await page.keyboard.press('2');
  await expect
    .poll(async () => (await readTutorialProbe(page)).activeCharacterId)
    .toBe('brute');
});

test('prepares room 0-1 and shows the controls after the wreck', async ({
  page,
}) => {
  test.setTimeout(60_000);
  let releaseForest!: () => void;
  const forestLoad = new Promise<void>((resolve) => {
    releaseForest = resolve;
  });
  page.once('close', releaseForest);
  await page.route('**/assets/forest-far-*.png', async (route) => {
    await forestLoad;
    await route.continue();
  });
  let releaseCavern!: () => void;
  const cavernLoad = new Promise<void>((resolve) => {
    releaseCavern = resolve;
  });
  page.once('close', releaseCavern);
  let cavernRequested = false;
  await page.route('**/assets/waterfall-village-*.png', async (route) => {
    cavernRequested = true;
    await cavernLoad;
    await route.continue();
  });
  await page.goto('/');

  const tutorialLink = page.getByRole('link', {
    name: 'Tutorial · Rooms 0-1 to 0-3',
  });
  await expect(tutorialLink).toHaveAttribute('href', '?level=tutorial-lab');
  await tutorialLink.click();
  const solo = page.getByRole('button', { name: '1 Player' });
  try {
    const title = page.getByRole('region', {
      name: 'The Magnificent Miscalculations of Dr. Moonbottom',
    });
    await expect(title.locator('canvas')).toBeVisible();
    await expect(
      title.getByRole('status', { includeHidden: true }),
    ).toBeEmpty();
    await expect(
      title.getByRole('status', { includeHidden: true }),
    ).toBeHidden();
    await expect(solo).toBeHidden();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Pilot' })).toBeHidden();
  } finally {
    releaseForest();
  }

  await expect(solo).toBeFocused({ timeout: 20_000 });
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-phase="wreck"] canvas')).toBeVisible({
    timeout: 12_000,
  });
  await expect(page.locator('.level-card')).toContainText('Crash Site', {
    timeout: 10000,
  });
  await expect(page.locator('#lab-nav')).toBeHidden();
  const guide = page.getByRole('dialog', { name: 'Controls' });
  const intro = page.getByRole('dialog', { name: 'Pilot' });
  await expect(guide).toBeVisible({ timeout: 10_000 });
  await expect(
    guide.getByRole('columnheader', { name: 'Keyboard' }),
  ).toBeVisible();
  await expect(
    guide.getByRole('columnheader', { name: 'Xbox Controller' }),
  ).toBeVisible();
  await expect(intro).toBeHidden();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Space');
  await expect(guide).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(guide).toBeHidden();
  await expect(intro).toContainText("I can't believe I survived that...", {
    timeout: 10_000,
  });
  await expect(intro.locator('em')).toHaveText('Where am I?');
  await expect(page.locator('.tutorial-title')).toBeHidden();
  expect(cavernRequested).toBe(false);
  await page.keyboard.press('Enter');
  try {
    await expect(intro).toBeHidden();
    await page.waitForFunction(
      () =>
        window.__PUZZLE_PLATFORMER_TEST__?.scene === 'tutorial-lab' &&
        window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.roomId === '0-1',
    );
    await expect(page.locator('canvas')).toBeVisible();
    await expect.poll(() => cavernRequested).toBe(true);
  } finally {
    releaseCavern();
  }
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

test('a running arrival at the hatch lip releases the whole crew together', async ({
  page,
}) => {
  test.setTimeout(test.info().config.metadata.ci ? 90_000 : 60_000);
  await page.goto('/?level=tutorial-lab&startRoom=0-2.1&guide=off');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.movement.contacts.grounded,
  );
  // Use the real approach. Staging all three over the middle hides the lip bug.
  for (const [slot, id] of [
    ['1', 'pilot'],
    ['2', 'brute'],
  ] as const) {
    await page.keyboard.press(slot);
    await page.waitForFunction(
      (id) => window.__PUZZLE_PLATFORMER_TEST__?.activeCharacterId === id,
      id,
    );
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction(
      () =>
        (window.__PUZZLE_PLATFORMER_TEST__?.movement.position.x ?? 0) > 9300,
    );
    await page.keyboard.up('ArrowRight');
    expect((await readTutorialProbe(page)).tutorial?.fallStarted).toBe(false);
  }
  await page.keyboard.press('3');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.activeCharacterId === 'tinkerer',
  );
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.fallStarted,
  );
  // Keep steering and try a jump through the drop. Neither can split the party.
  await page.keyboard.press('Space');
  await page.waitForFunction(
    () => (window.__PUZZLE_PLATFORMER_TEST__?.movement.position.y ?? 0) > 1000,
  );
  const falling = await readTutorialProbe(page);
  await page.keyboard.up('ArrowRight');
  expect(falling.tutorial?.landed).toBe(false);
  const feet = falling.roster.map(
    ({ id, position }) => position.y + (id === 'pilot' ? 34 : 36),
  );
  expect(Math.max(...feet) - Math.min(...feet)).toBeLessThan(0.01);
  for (const { position } of falling.roster) {
    expect(position.x - 24).toBeGreaterThan(9216);
    expect(position.x + 24).toBeLessThan(9504);
  }
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.landed,
  );
  const landed = await readTutorialProbe(page);
  expect(landed.roster.map(({ position }) => position.y)).toEqual([
    1766, 1764, 1764,
  ]);
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(
    (x) =>
      (window.__PUZZLE_PLATFORMER_TEST__?.movement.position.x ?? 0) > x + 12,
    landed.movement.position.x,
  );
  await page.keyboard.up('ArrowRight');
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
  // A slow renderer can spread the simulation-clock card across many seconds.
  await expect(page.locator('.level-card')).toContainText('The Archive', {
    timeout: 10_000,
  });
  await expect(page.locator('.level-card')).toHaveCount(0, { timeout: 20_000 });
  await page.waitForFunction(
    () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.landed,
    undefined,
    { timeout: 20_000 },
  );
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
  // The full traversal and rope checks can take over 40 seconds on hosted Chromium.
  test.setTimeout(90_000);
  await page.goto('/?level=tutorial-lab&skipTitle=1');
  await page.getByRole('button', { name: 'Continue' }).click();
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

test('saves independent music and effects levels from the pause menu', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto('/?level=tutorial-lab&startRoom=0-2');
  const waitForCavern = () =>
    page.waitForFunction(
      () => window.__PUZZLE_PLATFORMER_TEST__?.tutorial?.roomId === '0-2',
    );
  await advanceMeeting(page, ['Brute', 'Pilot', 'Brute']);
  await waitForCavern();
  await page.keyboard.press('Escape');
  const music = page.getByRole('slider', { name: 'Music volume' });
  const effects = page.getByRole('slider', { name: 'Effects volume' });
  await expect(music).toHaveValue('25');
  await expect(effects).toHaveValue('100');
  await music.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(music).toHaveValue('20');
  await effects.fill('55');
  await expect(music).toHaveValue('20');
  await page.reload();
  await advanceMeeting(page, ['Brute', 'Pilot', 'Brute']);
  await waitForCavern();
  await page.keyboard.press('Escape');
  await expect(music).toHaveValue('20');
  await expect(effects).toHaveValue('55');
});
async function advanceMeeting(page: Page, speakers: string[]) {
  const modal = page.getByRole('dialog', { name: 'Crew dialogue' });
  for (const speaker of speakers) {
    await expect(modal.locator('#name')).toHaveText(speaker);
    if (speaker === 'Tinkerer')
      await expect(modal.locator('img').last()).toHaveAttribute(
        'src',
        /sidekick-awake/,
      );
    await expect
      .poll(() =>
        modal
          .locator('img:visible')
          .evaluateAll((images) =>
            images.every(
              (img) => img instanceof HTMLImageElement && img.naturalWidth > 0,
            ),
          ),
      )
      .toBe(true);
    await page.keyboard.press('Enter');
  }
  await expect(modal).toBeHidden();
}
