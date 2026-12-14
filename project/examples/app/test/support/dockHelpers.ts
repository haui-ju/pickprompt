import type { Page } from '@playwright/test';

export const launcher = (page: Page) => page.getByRole('button', { name: 'pickprompt', exact: true });

export const minimizeButton = (page: Page) => page.getByRole('button', { name: 'Minimizar' });

export const openDock = async (page: Page) => {
  await launcher(page).or(minimizeButton(page)).first().waitFor();
  if (await launcher(page).isVisible()) await launcher(page).dblclick();
  await minimizeButton(page).waitFor();
  await page.keyboard.press('Escape');
};

export const minimizeDock = async (page: Page) => {
  await minimizeButton(page).click();
  await launcher(page).waitFor();
};

export const startPicking = async (page: Page) => {
  const pick = page.getByRole('button', { name: 'Pick', exact: true });
  await launcher(page).or(pick).first().waitFor();
  if (await launcher(page).isVisible()) await launcher(page).dblclick();
  else await pick.click();
  await page.getByRole('button', { name: 'Pick', exact: true, pressed: true }).waitFor();
};

export const pickElement = async (page: Page, selector: string) => {
  await startPicking(page);
  await page.click(selector);
};

export const dragAcross = async (page: Page, selector: string, from = 0.05, to = 0.5) => {
  const box = (await page.locator(selector).boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * from, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * to, y, { steps: 6 });
  await page.mouse.up();
};
