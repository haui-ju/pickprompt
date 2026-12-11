import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  noExternal: ['@pickprompt/server'],
  banner: { js: '#!/usr/bin/env node' },
  clean: true,
});
