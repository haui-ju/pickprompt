import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  noExternal: ['@pickprompt/server', '@pickprompt/common'],
  external: ['ws', 'hono', '@hono/node-server', 'zod', 'marked', 'launch-editor', 'yaml'],
  banner: { js: '#!/usr/bin/env node' },
  clean: true,
});
