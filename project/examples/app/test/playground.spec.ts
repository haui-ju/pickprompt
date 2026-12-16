import { expect, test } from '@playwright/test';

import { launcher, minimizeButton, minimizeDock, pickElement } from './support/dockHelpers.ts';

test('el playground carga el overlay y permite elegir un elemento y enviar un pedido', async ({ page }) => {
  await page.goto('/');
  await pickElement(page, '#save');
  await page.getByPlaceholder('¿Qué quieres cambiar?').fill('Hazlo más grande');
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(page.locator('.highlight-done')).toBeVisible({ timeout: 15_000 });
});

test('se puede elegir un botón deshabilitado', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pick', exact: true }).click();
  await page.locator('#disabled').click({ force: true });
  await expect(page.getByPlaceholder('¿Qué quieres cambiar?')).toBeVisible();
  await expect(page.locator('.target-label')).toContainText('app/page.tsx');
});

test('la lista del multi-pick trae el mensaje al pie con el foco y el origen con su archivo', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.click('#cancel');
  const list = page.getByRole('dialog', { name: 'Picks' });
  const message = list.getByPlaceholder('Mensaje');
  await expect(message).toBeFocused();
  await expect(list.locator('.target-label').first()).toContainText('app/page.tsx', { timeout: 10_000 });
});

test('un tipo para todos por defecto y uno por elemento con un mensaje por elemento', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.click('#cancel');
  const list = page.getByRole('dialog', { name: 'Picks' });
  await expect(list.getByRole('button', { name: 'Normal' })).toHaveCount(1);
  await list.getByText('Un mensaje por elemento').click();
  await expect(list.getByRole('button', { name: 'Normal' })).toHaveCount(2);
});

test('el botón minimizado respeta el tema oscuro', async ({ page }) => {
  await page.goto('/');
  const themeButton = page.getByRole('button', { name: /^Tema: / });
  for (let turn = 0; turn < 3 && (await themeButton.getAttribute('aria-label')) !== 'Tema: oscuro'; turn++) {
    await themeButton.click();
  }
  await page.getByRole('button', { name: 'Tema: oscuro' }).waitFor();
  await minimizeDock(page);
  const background = await launcher(page).evaluate(element => getComputedStyle(element).backgroundColor);
  expect(background).toBe('rgb(26, 26, 26)');
});

test('la lista y la caja de un pick se mueven con su asa', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.click('#cancel');
  const list = page.getByRole('dialog', { name: 'Picks' });
  const before = await list.boundingBox();
  const grip = list.getByRole('button', { name: 'Mover' });
  const handle = (await grip.boundingBox())!;
  await page.mouse.move(handle.x + 5, handle.y + 5);
  await page.mouse.down();
  await page.mouse.move(handle.x - 195, handle.y - 95, { steps: 4 });
  await page.mouse.up();
  const after = await list.boundingBox();
  expect(before!.x - after!.x).toBeCloseTo(200, -0.5);
  expect(before!.y - after!.y).toBeCloseTo(100, -0.5);
  await page.getByRole('button', { name: 'Pick 1', exact: true }).hover();
  const composer = page.getByRole('group', { name: 'Pedido' });
  const start = await composer.boundingBox();
  const composerGrip = (await composer.getByRole('button', { name: 'Mover' }).boundingBox())!;
  expect(composerGrip.width).toBeGreaterThan(300);
  await page.mouse.move(composerGrip.x + 10, composerGrip.y + 3);
  await page.mouse.down();
  await page.mouse.move(composerGrip.x + 40, composerGrip.y + 23, { steps: 4 });
  await page.mouse.up();
  const end = await composer.boundingBox();
  expect(end!.x - start!.x).toBeGreaterThan(15);
  expect(end!.y - start!.y).toBeGreaterThan(10);
});

test('vaciar borra el mensaje escrito', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.getByRole('button', { name: 'Pick 1', exact: true }).hover();
  await page.getByPlaceholder('¿Qué quieres cambiar?').fill('hola');
  await page.getByRole('button', { name: 'Guardar pick' }).click();
  await page.getByRole('button', { name: 'Vaciar' }).click();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#cancel');
  await expect(page.getByRole('dialog', { name: 'Picks' }).getByPlaceholder('Mensaje')).toHaveValue('');
});

test('el tooltip del origen en la lista sale a la izquierda del panel y pegado a su fila', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.click('#cancel');
  const list = page.getByRole('dialog', { name: 'Picks' });
  await list.locator('.target-label').nth(1).hover();
  const tooltip = list.locator('.tooltip-rich').nth(1);
  await expect(tooltip).toBeVisible();
  const panel = (await list.boundingBox())!;
  const shown = (await tooltip.boundingBox())!;
  const row = (await list.locator('li').nth(1).boundingBox())!;
  expect(shown.x + shown.width).toBeLessThanOrEqual(panel.x);
  expect(panel.x - (shown.x + shown.width)).toBeLessThan(24);
  expect(Math.abs(shown.y - row.y)).toBeLessThan(40);
});

test('el pie de la lista envía los picks y la tarjeta de avance sale junto al elemento', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.click('#cancel');
  const list = page.getByRole('dialog', { name: 'Picks' });
  await list.getByPlaceholder('Mensaje').fill('Hola');
  await list.getByRole('button', { name: 'Enviar picks' }).click();
  const card = page.locator('.element-card');
  await expect(card).toBeVisible();
  const first = (await page.locator('#save').boundingBox())!;
  await expect.poll(async () => Math.abs((await card.boundingBox())!.x - first.x)).toBeLessThan(30);
  expect((await card.boundingBox())!.y).toBeGreaterThanOrEqual(first.y + first.height);
});

test('la bandeja de picks se ajusta a su contenido sin desbordarse', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.click('#cancel');
  const overflow = await page.locator('.pick-tray').evaluate(tray => {
    const box = tray.getBoundingClientRect();
    return [...tray.children].some(child => child.getBoundingClientRect().right > box.right + 0.5);
  });
  expect(overflow).toBe(false);
});

test('el tooltip del botón de enviar de la lista no se corta con el borde del panel', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  await page.click('#save');
  await page.click('#cancel');
  const list = page.getByRole('dialog', { name: 'Picks' });
  await list.getByPlaceholder('Mensaje').fill('Hola');
  await list.getByRole('button', { name: 'Enviar picks' }).hover();
  const tooltip = list
    .locator('.tooltip-text')
    .filter({ hasText: /Enviar/ })
    .last();
  await expect(tooltip).toBeVisible();
  const shown = (await tooltip.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(shown.x).toBeGreaterThanOrEqual(0);
  expect(shown.x + shown.width).toBeLessThanOrEqual(viewport.width);
  const button = (await list.getByRole('button', { name: 'Enviar picks' }).boundingBox())!;
  expect(Math.abs(shown.y + shown.height - button.y)).toBeLessThan(16);
  expect(Math.abs(shown.x + shown.width / 2 - (button.x + button.width / 2))).toBeLessThan(shown.width);
});

test('el ojo de los pines se tacha al ocultarlos y no queda con fondo de activo', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  const visible = page.getByRole('button', { name: 'Ocultar pines' });
  const idle = await visible.evaluate(node => getComputedStyle(node).backgroundImage);
  const openPath = await visible.locator('path').first().getAttribute('d');
  await visible.click();
  const hidden = page.getByRole('button', { name: 'Mostrar pines' });
  await hidden.hover({ position: { x: 1, y: 1 } });
  await page.mouse.move(0, 0);
  await expect
    .poll(() => hidden.evaluate(node => getComputedStyle(node).backgroundColor))
    .toBe(
      await page.getByRole('button', { name: 'Historial' }).evaluate(node => getComputedStyle(node).backgroundColor),
    );
  expect(await hidden.evaluate(node => getComputedStyle(node).backgroundImage)).toBe(idle);
  expect(
    await hidden.locator('path').evaluateAll(paths => paths.map(path => path.getAttribute('d')).join(' ')),
  ).toContain('M3 3l18 18');
  expect(openPath).not.toContain('M3 3l18 18');
});

test('un archivo adjunto con nombre muy largo se corta con puntos suspensivos dentro del compositor', async ({
  page,
}) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Pick', exact: true }).click();
  await page.click('#save');
  const composer = page.locator('.composer');
  const name = `${'S16_s01-CMMI_DATA_Detalle_Gestion_Analisis_'.repeat(3)}Software.txt`;
  await composer
    .locator('input[type=file]')
    .setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from('hola') });
  const label = composer.locator('.attachment-name');
  await expect(label).toBeVisible();
  const panel = (await composer.boundingBox())!;
  const chip = (await composer.locator('.attachments .chip').boundingBox())!;
  expect(chip.x + chip.width).toBeLessThanOrEqual(panel.x + panel.width);
  expect(await label.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true);
});

test('el tooltip del dock sale pegado a su botón', async ({ page }) => {
  await page.goto('/');
  await minimizeButton(page).waitFor();
  await page.getByRole('button', { name: 'Multi-pick' }).click();
  const eye = page.getByRole('button', { name: 'Ocultar pines' });
  await eye.hover();
  const tooltip = page.locator('.tooltip-text').filter({ hasText: 'Ocultar pines' });
  await expect(tooltip).toBeVisible();
  const shown = (await tooltip.boundingBox())!;
  const button = (await eye.boundingBox())!;
  expect(Math.abs(shown.y + shown.height - button.y)).toBeLessThan(16);
  expect(Math.abs(shown.x + shown.width / 2 - (button.x + button.width / 2))).toBeLessThan(4);
});

test('un clic sobre un texto sigue siendo el pick del elemento completo', async ({ page }) => {
  await page.goto('/');
  await pickElement(page, '#subtitle');
  const composer = page.getByRole('group', { name: 'Pedido' });
  await expect(composer.getByText('p', { exact: true })).toBeVisible();
  await expect(page.locator('.highlight-text')).toHaveCount(0);
});
