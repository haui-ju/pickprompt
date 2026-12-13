import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { HistoryEntry } from '../../src/history/entry/HistoryEntry';
import { scheduleRetention } from '../../src/history/lifecycle/scheduleRetention';
import { entryDir } from '../../src/history/store/entryDir';
import { writeEntry } from '../../src/history/store/writeEntry';

const DAY = 86_400_000;
let cwd: string;

const entryAt = (id: string, createdAt: number): HistoryEntry => ({
  id,
  createdAt,
  template: 'standard',
  state: 'done',
  exchanges: [{ id, prompt: id, state: 'done', createdAt, steps: [], files: [] }],
});

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), 'pickprompt-retention-'));
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  rmSync(cwd, { recursive: true, force: true });
});

describe('retención del historial', () => {
  it('sin valor no programa nada ni borra', () => {
    const entry = entryAt('a', 0);
    writeEntry(cwd, entry);
    const stop = scheduleRetention(cwd, null, () => 100 * DAY);
    vi.advanceTimersByTime(5 * DAY);
    expect(existsSync(entryDir(cwd, entry))).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
    stop();
  });

  it('borra al arrancar y una vez al día, y se detiene al cerrar', () => {
    let now = 20 * DAY;
    const old = entryAt('viejo', 5 * DAY);
    const later = entryAt('luego', 26 * DAY);
    writeEntry(cwd, old);
    writeEntry(cwd, later);
    const stop = scheduleRetention(cwd, 10, () => now);
    expect(existsSync(entryDir(cwd, old))).toBe(false);
    expect(existsSync(entryDir(cwd, later))).toBe(true);
    now = 40 * DAY;
    vi.advanceTimersByTime(DAY);
    expect(existsSync(entryDir(cwd, later))).toBe(false);
    stop();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('el temporizador no retiene el proceso', () => {
    const unref = vi.fn();
    const spy = vi.spyOn(globalThis, 'setInterval').mockReturnValue({ unref } as unknown as NodeJS.Timeout);
    scheduleRetention(cwd, 10, () => 0);
    expect(unref).toHaveBeenCalled();
    spy.mockRestore();
  });
});
