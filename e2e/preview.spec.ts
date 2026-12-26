import { expect, test } from '@playwright/test';

test('inspect a vector, change language and compare the paused preview', async ({ page }) => {
  await page.goto('/#/preview/visualization');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible();
  const box = (await canvas.boundingBox())!;
  await canvas.tap({ position: { x: 90, y: box.height / 2 + 6 } });
  await expect(page.getByRole('button', { name: /After/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[aria-live="polite"]')).toContainText('החץ הכתום');
  await page.locator('header button').tap();
  await expect(page.locator('[aria-live="polite"]')).toContainText('orange arrow');
  await page.getByRole('button', { name: 'How to read the diagram' }).tap();
  await expect(page.locator('#diagram-help')).toContainText('purple arrow');
  await page.getByText('Turn 90°').tap();
  await page.getByRole('button', { name: /Step/ }).tap();
  const paused = await canvas.screenshot();
  await page.getByText('Current', { exact: true }).tap();
  await expect(page.locator('#diagram-help')).toBeHidden();
  await page.getByText('Improved', { exact: true }).tap();
  expect(await canvas.screenshot()).toEqual(paused);
  await page.getByText('Reverse', { exact: true }).tap();
  await expect(page.getByRole('slider').last()).toHaveValue('180');
  await expect(page.getByTestId('total-score')).toHaveText('0');
});
