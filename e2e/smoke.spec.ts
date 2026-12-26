import { expect, test, type Page } from '@playwright/test';

const LOCALE_KEY = 'physics-intuition-locale';

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

async function smallTapTargets(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('button, a, input[type=range]')]
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ text: el.textContent?.trim() || el.tagName, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.height < 44 || r.width < 44)
      .map(({ text, r }) => `${text} (${Math.round(r.width)}×${Math.round(r.height)})`),
  );
}

test.describe('English', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(
      (key) => localStorage.setItem(key, JSON.stringify({ state: { locale: 'en' }, version: 1 })),
      LOCALE_KEY,
    );
  });

  test('home → topic → question renders without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /build your physics intuition/i }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.getByRole('link', { name: /1D Kinematics/ }).click();
    await page.getByRole('link', { name: /Stone Thrown Upward/ }).click();
    await expect(page.getByRole('img', { name: /simulation/i })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test('prediction loop runs the real simulation and persists the score', async ({ page }) => {
    await page.goto('/#/topic/kinematics-1d/stone-thrown-upward');
    await page.getByRole('radio', { name: /twice/i }).click();
    await page.getByRole('button', { name: /lock in/i }).click();

    // Let the simulation play out on its own (≈4.5 s flight), no skipping.
    await expect(page.getByText(/\+10 pts/)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('total-score')).toHaveText('10');

    await page.reload();
    await expect(page.getByTestId('total-score')).toHaveText('10');
  });

  test('touch targets are at least 44px', async ({ page }) => {
    await page.goto('/#/topic/kinematics-1d/stone-thrown-upward');
    expect(await smallTapTargets(page)).toEqual([]);
  });

  test('Vectors opens from home, runs naturally and updates the diagram in debrief', async ({
    page,
  }) => {
    // Capture the diagram's current labels, including those drawn by the canvas.
    await page.addInitScript(() => {
      const prototype = CanvasRenderingContext2D.prototype;
      const fillText = prototype.fillText;
      const clearFrame = prototype.fillRect;
      const labels = new WeakMap<HTMLCanvasElement, string[]>();
      prototype.fillRect = function (...args) {
        if (args[0] === 0 && args[1] === 0) labels.set(this.canvas, []);
        clearFrame.apply(this, args);
      };
      prototype.fillText = function (...args) {
        const frame = labels.get(this.canvas);
        if (frame) {
          frame.push(args[0]);
          this.canvas.dataset.drawnLabels = frame.join('|');
        }
        fillText.apply(this, args);
      };
    });

    await page.goto('/');
    await page.getByRole('link', { name: /^Vectors/ }).click();
    await expect(page.getByRole('heading', { name: 'Vectors', exact: true })).toBeVisible();
    await expect(page.locator('ol li')).toHaveCount(6);
    await page.getByRole('link', { name: /Drone Pushed by Crosswind/ }).click();

    const canvas = page.locator('canvas');
    const windAngle = page.getByRole('slider', { name: /Wind angle/ });
    await expect(windAngle).toBeDisabled();
    await expect(canvas).toHaveAttribute('data-drawn-labels', /Pilot thrust/);
    await expect(canvas).not.toHaveAttribute('data-drawn-labels', /Combined push/);
    await page.getByRole('radio', { name: /shorter than twice/ }).click();
    await page.getByRole('button', { name: /lock in/i }).click();

    await expect(page.getByText(/\+10 pts/)).toBeVisible({ timeout: 15_000 });
    await expect(canvas).toHaveAttribute('data-drawn-labels', /Combined push: 14\.1 N/);
    await expect(windAngle).toBeEnabled();
    await windAngle.press('End');
    await expect(canvas).toHaveAttribute('data-drawn-labels', /Combined push: 0\.0 N/);
    await expectNoHorizontalOverflow(page);

    await page.reload();
    await expect(page.getByTestId('total-score')).toHaveText('10');
    await expect(page.getByRole('radio', { name: '180°', exact: true })).toBeVisible();
  });
});

test.describe('Hebrew (default)', () => {
  test('opens in Hebrew, right-to-left, without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { name: 'פתחו אינטואיציה פיזיקלית' })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.getByRole('link', { name: /קינמטיקה חד-ממדית/ }).click();
    await page.getByRole('link', { name: /אבן שנזרקת/ }).click();
    await expect(page.getByTestId('sim-stage')).toHaveAttribute('dir', 'ltr');
    await expectNoHorizontalOverflow(page);
    expect(await smallTapTargets(page)).toEqual([]);
  });

  test('language choice persists across reloads', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /switch to english/i }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await page.reload();
    await expect(
      page.getByRole('heading', { name: /build your physics intuition/i }),
    ).toBeVisible();
  });

  test('Vectors is listed in Hebrew with six questions', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /^וקטורים/ }).click();
    await expect(page.getByRole('heading', { name: 'וקטורים', exact: true })).toBeVisible();
    await expect(page.locator('ol li')).toHaveCount(6);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expectNoHorizontalOverflow(page);
  });
});

test.describe('every Vectors question', () => {
  const ids = [
    'drone-crosswind',
    'trail-detour',
    'vector-components',
    'kayaker-crossing',
    'change-in-velocity',
    'three-way-rope-pull',
  ];

  for (const id of ids) {
    test(`${id}: both parts render and reach debrief`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(`/#/topic/vectors/${id}`);
      await expect(page.getByTestId('sim-stage')).toBeVisible();
      await expect(page.getByTestId('sim-stage')).toHaveAttribute('dir', 'ltr');
      await expectNoHorizontalOverflow(page);

      for (const action of [/הבא: סעיף/, /^חזרה לנושא$/]) {
        await page.getByRole('radio').first().click();
        await page.getByRole('button', { name: /נעילה/ }).click();
        await page.getByRole('button', { name: /דילוג לתוצאה/ }).click();
        const next = page.getByRole('button', { name: action });
        await expect(next).toBeVisible();
        await expectNoHorizontalOverflow(page);
        await next.click();
      }
      await expect(page).toHaveURL(/#\/topic\/vectors$/);
      expect(errors).toEqual([]);
    });
  }
});

test('inspect the velocity diagram without revealing the change before prediction', async ({
  page,
}) => {
  await page.goto('/#/topic/vectors/change-in-velocity');
  const stage = page.getByTestId('sim-stage');
  const change = stage.getByRole('button', { name: /Change/ });
  await expect(change).toHaveCount(0);
  await stage.getByRole('button', { name: /Before/ }).tap();
  await expect(stage.locator('[aria-live]')).toContainText('מהירות המכונית');
  await stage.getByRole('button', { name: /איך לקרוא/ }).tap();
  await expect(stage.locator('#diagram-help')).toBeVisible();
  await page.locator('header button').tap();
  await expect(stage.locator('#diagram-help')).toContainText('Starting velocity');
  await stage.getByRole('button', { name: 'Close' }).tap();
  await expect(page.getByRole('button', { name: 'Play' })).toBeDisabled();
  await page.getByRole('radio').first().click();
  await page.getByRole('button', { name: /lock in/i }).click();
  await page.getByRole('button', { name: /skip to result/i }).click();
  await expect(change).toBeVisible();
  const canvas = stage.locator('canvas');
  const box = (await canvas.boundingBox())!;
  await canvas.tap({ position: { x: box.width * 0.7, y: box.height / 2 + 40 } });
  await expect(change).toHaveAttribute('aria-pressed', 'true');
});

const QUESTION_IDS = [
  'stone-thrown-upward',
  'two-cars-passing',
  'speeding-up-slowing-down',
  'strobe-dot-spacing',
  'dropped-vs-thrown',
  'doubling-launch-speed',
  'chasing-the-bus',
  'heavy-vs-light',
  'reading-vt-graph',
  'valley-track-race',
  'thrown-sideways',
  'newtons-cannon',
];

test.describe('every Topic 1 question', () => {
  for (const id of QUESTION_IDS) {
    test(`${id}: renders, fits the viewport and runs to a debrief`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`/#/topic/kinematics-1d/${id}`);
      await expect(page.getByTestId('sim-stage')).toBeVisible();
      await expectNoHorizontalOverflow(page);
      expect(await smallTapTargets(page)).toEqual([]);

      await page.getByRole('radio').first().click();
      await page.getByRole('button', { name: /נעילה/ }).click();
      await page.getByRole('button', { name: /דילוג לתוצאה/ }).click();
      // Debrief: a correct pick offers the next part, a wrong one offers a retry.
      await expect(
        page.getByRole('button', { name: /הבא: סעיף|שינוי וניסיון חוזר/ }).first(),
      ).toBeVisible();
      await expectNoHorizontalOverflow(page);
      expect(errors).toEqual([]);
    });
  }
});
