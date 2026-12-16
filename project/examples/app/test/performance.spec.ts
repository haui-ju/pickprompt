import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { expect, test, type Page } from '@playwright/test';

import { minimizeButton, startPicking } from './support/dockHelpers.ts';

const BUDGETS = { 'overlay.js': 1946, 'app.js': 32448 };
const FRAME_BUDGET_MS = 17.5;

for (const [file, budget] of Object.entries(BUDGETS)) {
  test(`${file} no pasa de ${budget} bytes comprimido`, () => {
    const bundle = readFileSync(join(import.meta.dirname, '../../../ui/dist', file));
    expect(gzipSync(bundle, { level: 9 }).length).toBeLessThanOrEqual(budget);
  });
}

const longTasks = (page: Page, during: number) =>
  page.evaluate(
    duration =>
      new Promise<number>(resolve => {
        let count = 0;
        new PerformanceObserver(list => (count += list.getEntries().length)).observe({ type: 'longtask' });
        setTimeout(() => resolve(count), duration);
      }),
    during,
  );

test('en reposo no hay tareas largas', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.waitForLoadState('networkidle');
  expect(await longTasks(page, 3000)).toBe(0);
});

test('resaltar siguiendo al cursor va a 60 fotogramas por segundo', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.waitForLoadState('networkidle');
  await startPicking(page);
  await page.evaluate(() => {
    const frames: number[] = [];
    Object.assign(window, { frames_: frames });
    let last = performance.now();
    const tick = (now: number) => {
      frames.push(now - last);
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  for (let step = 0; step < 90; step++) await page.mouse.move(100 + step * 6, 100 + (step % 30) * 12);
  await expect(page.locator('.highlight-label')).toBeVisible();
  const frames = await page.evaluate(() => (window as never as { frames_: number[] }).frames_);
  const median = [...frames].sort((a, b) => a - b)[Math.floor(frames.length / 2)];
  expect(median).toBeLessThanOrEqual(FRAME_BUDGET_MS);
});
