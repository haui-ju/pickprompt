import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { gallery: 'gallery/main.tsx' },
  format: ['iife'],
  platform: 'browser',
  noExternal: [/.*/],
  loader: { '.css': 'text' },
  outDir: 'gallery/dist',
  clean: true,
});
