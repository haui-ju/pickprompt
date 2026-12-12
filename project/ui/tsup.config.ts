import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { overlay: 'src/main.ts' },
  format: ['iife'],
  platform: 'browser',
  minify: true,
  noExternal: [/.*/],
  outExtension: () => ({ js: '.js' }),
  loader: { '.css': 'text' },
  clean: true,
});
