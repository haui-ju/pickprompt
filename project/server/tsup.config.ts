import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/startServer.ts', 'src/session/readSession.ts'],
  format: ['esm'],
  clean: true,
});
