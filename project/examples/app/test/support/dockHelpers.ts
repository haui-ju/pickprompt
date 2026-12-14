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

export const pickElement = async (page: Page, selector: string) => {
  const pick = page.getByRole('button', { name: 'Pick', exact: true });
  await launcher(page).or(pick).first().waitFor();
  if (await launcher(page).isVisible()) await launcher(page).dblclick();
  else await pick.click();
  await page.getByRole('button', { name: 'Pick', exact: true, pressed: true }).waitFor();
  await page.click(selector);
};
