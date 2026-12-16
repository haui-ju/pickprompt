import { expect, test, type Page } from '@playwright/test';

import { minimizeButton, pickElement } from './support/dockHelpers.ts';

const send = async (page: Page, text: string) => {
  await page.getByPlaceholder('¿Qué quieres cambiar?').fill(text);
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
};

test('un pedido con un archivo adjunto lo muestra y queda hecho', async ({ page }) => {
  await page.goto('/');
  await pickElement(page, '#save');
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'ejemplo.json', mimeType: 'application/json', buffer: Buffer.from('{"precio":10}') });
  await expect(page.getByText('ejemplo.json')).toBeVisible();
  await send(page, 'usa este ejemplo');
  await expect(page.locator('.highlight-done')).toBeVisible({ timeout: 15_000 });
});

test('cuando el agente responde con error el elemento queda marcado en error', async ({ page }) => {
  await page.goto('/');
  await pickElement(page, '#save');
  await send(page, 'provoca un error');
  await expect(page.locator('.highlight-error')).toBeVisible({ timeout: 15_000 });
});

test('una tanda marca como hechos todos sus elementos', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.click('#cancel');
  const list = page.getByRole('dialog', { name: 'Picks' });
  await list.getByPlaceholder('Mensaje').fill('más grandes');
  await list.getByRole('button', { name: 'Enviar picks' }).click();
  await expect(page.locator('.highlight-done')).toHaveCount(2, { timeout: 15_000 });
});
