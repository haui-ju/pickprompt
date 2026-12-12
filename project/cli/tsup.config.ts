import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  noExternal: ['@pickprompt/server', '@pickprompt/common'],
  external: ['ws', 'hono', '@hono/node-server', 'zod'],
  banner: { js: '#!/usr/bin/env node' },
  clean: true,
});
