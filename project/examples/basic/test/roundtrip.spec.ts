import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect, test, type Page } from '@playwright/test';
import { startServer } from '@pickprompt/server';

import { startStaticServer } from '../src/startStaticServer.ts';
import { startFakeAgent } from './startFakeAgent.ts';

let cwd: string;
let server: Awaited<ReturnType<typeof startServer>>;
let app: Awaited<ReturnType<typeof startStaticServer>>;
const stops: (() => void)[] = [];

const origin = () => `http://localhost:${server.port}`;

test.beforeEach(async () => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-e2e-'));
  server = await startServer({ cwd, port: 0, timeoutMs: 60_000 });
  app = await startStaticServer(origin());
});

test.afterEach(async () => {
  stops.splice(0).forEach(stop => stop());
  await app.close();
  await server.close();
  rmSync(cwd, { recursive: true, force: true });
});

const listen = async (reply: string | null = 'listo') => {
  const agent = await startFakeAgent(origin(), server.token, () => (reply ? { status: 'done', message: reply } : undefined));
  stops.push(agent.stop);
  return agent;
};

const pickAndType = async (page: Page, selector: string, text: string) => {
  await page.getByRole('button', { name: 'Pick', exact: true }).click();
  await page.click(selector);
  await page.getByPlaceholder('¿Qué quieres cambiar?').fill(text);
};

const sendAndTime = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>(resolve => {
        const shadow = document.querySelector('[data-pickprompt]')!.shadowRoot!;
        const send = [...shadow.querySelectorAll('button')].find(b => b.textContent === 'Enviar')!;
        const started = performance.now();
        const observer = new MutationObserver(() => {
          if (!shadow.querySelector('.mark')) return;
          observer.disconnect();
          resolve(performance.now() - started);
        });
        observer.observe(shadow, { childList: true, subtree: true });
        send.click();
      }),
  );

const fullCycle = async (page: Page, path: string) => {
  const problems: string[] = [];
  page.on('console', message => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', error => problems.push(error.message));
  await listen();
  await page.goto(`${app.url}${path}`);
  await expect(page.getByText('Sin agente conectado')).toHaveCount(0);
  let appClicks = 0;
  await page.exposeFunction('countClick', () => appClicks++);
  await page.evaluate(() => document.getElementById('save')!.addEventListener('click', () => (window as never as { countClick(): void }).countClick()));
  await pickAndType(page, '#save', 'cámbiale el color');
  expect(appClicks).toBe(0);
  const before = await page.locator('#save').evaluate(element => element.outerHTML);
  const latency = await sendAndTime(page);
  await expect(page.getByText('Hecho: listo')).toBeVisible();
  await expect(page.locator('.mark.done')).toBeVisible();
  expect(await page.locator('#save').evaluate(element => element.outerHTML)).toBe(before);
  await expect(page.locator('.mark')).toHaveCount(0, { timeout: 6000 });
  expect(problems).toEqual([]);
  return latency;
};

test('ciclo completo: Pick, envío, respuesta y marca verde', async ({ page }, info) => {
  const latency = await fullCycle(page, '/');
  info.annotations.push({ type: 'latency_ms', description: latency.toFixed(1) });
  console.log(`LATENCIA clic en Enviar hasta marca visible (agente simulado): ${latency.toFixed(1)} ms`);
});

test('R7: el ciclo completo funciona con CSP estricta', async ({ page }, info) => {
  const latency = await fullCycle(page, '/strict');
  info.annotations.push({ type: 'latency_ms_csp', description: latency.toFixed(1) });
});

test('muestra "Sin agente conectado" y lo retira cuando aparece el oyente', async ({ page }) => {
  await page.goto(app.url);
  await expect(page.getByText('Sin agente conectado')).toBeVisible();
  await listen();
  await expect(page.getByText('Sin agente conectado')).toHaveCount(0);
});

test('R8: tras reiniciar el servidor el overlay se recupera y el evento en vuelo termina en error', async ({ page }) => {
  await listen(null);
  await page.goto(app.url);
  await pickAndType(page, '#cancel', 'esto se quedará en vuelo');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText(/Enviado/)).toBeVisible();

  const port = server.port;
  stops.splice(0).forEach(stop => stop());
  await server.close();
  server = await startServer({ cwd, port, timeoutMs: 60_000 });

  await expect(page.getByText('Error: Servidor reiniciado')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Sin agente conectado')).toBeVisible();
  await listen();
  await expect(page.getByText('Sin agente conectado')).toHaveCount(0);
});
