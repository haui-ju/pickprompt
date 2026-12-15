import { expect, test, type Page } from '@playwright/test';

import { minimizeButton, minimizeDock } from './support/dockHelpers.ts';

const DIALOGS = ['mui-dialog', 'radix-dialog', 'shadcn-dialog', 'native-dialog'];
const POPOVERS = ['mui-popover', 'shadcn-popover'];
const MENUS = ['mui-menu', 'shadcn-menu'];

const prompt = (page: Page) => page.getByPlaceholder('¿Qué quieres cambiar?');
const shown = (page: Page, id: string) => page.getByTestId(id).filter({ visible: true });
const content = (page: Page) => shown(page, 'content');

const open = async (page: Page, kind: string) => {
  await page.goto('/dialogs');
  await minimizeButton(page).waitFor();
  await page.locator(`#open-${kind}`).click();
  await expect(content(page)).toBeVisible();
};

const pickTarget = async (page: Page) => {
  await page.locator('[data-pickprompt] button[aria-label="Pick"]').click();
  await shown(page, 'target').click();
  await expect(page.locator('[data-pickprompt] textarea')).toBeVisible();
};

for (const kind of [...DIALOGS, ...POPOVERS, ...MENUS]) {
  test(`${kind}: se elige dentro, se escribe en el panel y sigue abierto`, async ({ page }) => {
    await open(page, kind);
    await pickTarget(page);
    const field = page.locator('[data-pickprompt] textarea');
    await field.click();
    await page.keyboard.type('Hazlo más grande');
    await page.waitForTimeout(300);
    await expect(field).toHaveValue('Hazlo más grande');
    await expect(field).toBeFocused();
    await expect(content(page)).toBeVisible();
    await page.locator('[data-pickprompt] button[aria-label="Enviar"]').click();
    await expect(page.locator('[data-pickprompt] .highlight-done')).toBeVisible({ timeout: 15_000 });
    await expect(content(page)).toBeVisible();
  });

  test(`${kind}: Escape en el panel no cierra el de la app`, async ({ page }) => {
    await open(page, kind);
    await pickTarget(page);
    await page.locator('[data-pickprompt] textarea').click();
    await page.keyboard.press('Escape');
    await expect(prompt(page)).toHaveCount(0);
    await expect(content(page)).toBeVisible();
  });

  test(`${kind}: Escape cancela el Pick sin cerrar y después cierra con normalidad`, async ({ page }) => {
    await open(page, kind);
    await page.locator('[data-pickprompt] button[aria-label="Pick"]').click();
    await page.keyboard.press('Escape');
    await expect(content(page)).toBeVisible();
    await shown(page, 'target').hover();
    await page.keyboard.press('Escape');
    await expect(content(page)).toBeHidden();
  });

  test(`${kind}: Alt+P activa Pick con el foco dentro`, async ({ page }) => {
    await open(page, kind);
    await page.keyboard.press('Alt+KeyP');
    await expect(page.locator('[data-pickprompt] button[aria-label="Pick"][aria-pressed="true"]')).toBeVisible();
    await expect(content(page)).toBeVisible();
  });

  test(`${kind}: el botón minimizado abre la barra sin cerrar`, async ({ page }) => {
    await page.goto('/dialogs');
    await minimizeDock(page);
    await page.locator(`#open-${kind}`).click();
    await expect(content(page)).toBeVisible();
    if (kind === 'native-dialog') return;
    await page.locator('button[title="pickprompt"]').dblclick();
    await expect(page.locator('[data-pickprompt] button[aria-label="Pick"]')).toBeVisible();
    await expect(content(page)).toBeVisible();
  });
}

for (const kind of DIALOGS.filter(name => name !== 'native-dialog')) {
  test(`${kind}: un campo de la app vuelve a escribirse después de usar el panel`, async ({ page }) => {
    await open(page, kind);
    await pickTarget(page);
    await page.locator('[data-pickprompt] textarea').click();
    const field = shown(page, 'field').locator('xpath=descendant-or-self::input');
    await field.focus();
    await page.keyboard.type('hola');
    await expect(field).toHaveValue('hola');
  });
}

for (const kind of [...DIALOGS, ...POPOVERS, ...MENUS]) {
  test(`${kind}: el panel queda por encima aunque la app use el z-index máximo`, async ({ page }) => {
    await open(page, kind);
    await page.addStyleTag({ content: 'body > :not([data-pickprompt]), dialog { z-index: 2147483647 !important }' });
    const pick = page.locator('[data-pickprompt] button[aria-label="Pick"]');
    const box = (await pick.boundingBox())!;
    const onTop = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.hasAttribute('data-pickprompt'),
      [box.x + box.width / 2, box.y + box.height / 2],
    );
    expect(onTop).toBe(true);
  });
}

test('el botón minimizado queda abajo, donde lo deja su posición por defecto', async ({ page }) => {
  await page.goto('/dialogs');
  await minimizeDock(page);
  const box = (await page.locator('button[title="pickprompt"]').boundingBox())!;
  expect(page.viewportSize()!.height - (box.y + box.height)).toBeCloseTo(22, 0);
});
