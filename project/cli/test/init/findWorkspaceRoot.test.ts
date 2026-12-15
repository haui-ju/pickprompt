import { describe, expect, it } from 'vitest';

import { findWorkspaceRoot } from '../../src/init/findWorkspaceRoot';

const filesystem = (files: Record<string, string>) => (path: string) => files[path];

describe('findWorkspaceRoot', () => {
  it('encuentra la raíz de un workspace pnpm', () => {
    const readFile = filesystem({ '/repo/pnpm-workspace.yaml': 'packages:\n  - apps/*\n' });
    expect(findWorkspaceRoot('/repo/apps/shell', readFile)).toBe('/repo');
  });

  it('encuentra la raíz de un workspace declarado en package.json', () => {
    const readFile = filesystem({ '/repo/package.json': '{"workspaces":["apps/*"]}' });
    expect(findWorkspaceRoot('/repo/apps/shell', readFile)).toBe('/repo');
  });

  it('ignora un package.json sin workspaces o inválido', () => {
    const readFile = filesystem({ '/repo/apps/package.json': '{"name":"x"}', '/repo/package.json': '{' });
    expect(findWorkspaceRoot('/repo/apps/shell', readFile)).toBeUndefined();
  });

  it('devuelve undefined fuera de un workspace', () => {
    expect(findWorkspaceRoot('/repo/app', filesystem({}))).toBeUndefined();
  });
});
