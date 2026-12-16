import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts', 'src/vite/pickprompt.ts', 'src/library/locateSource.ts'],
  format: ['esm'],
  noExternal: ['@pickprompt/server', '@pickprompt/common'],
  external: ['@babel/parser', 'ws', 'hono', '@hono/node-server', 'zod', 'marked', 'launch-editor', 'yaml'],
  banner: { js: '#!/usr/bin/env node' },
  clean: true,
});
