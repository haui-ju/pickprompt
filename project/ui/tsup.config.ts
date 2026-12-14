import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { transform, type Plugin } from 'esbuild';
import { defineConfig } from 'tsup';

const NAMESPACE = 'minified-css';
const SUFFIX = '?minified';

const minifiedCss: Plugin = {
  name: NAMESPACE,
  setup: build => {
    build.onResolve({ filter: /\.css$/ }, ({ path, resolveDir }) => ({
      path: join(resolveDir, path) + SUFFIX,
      namespace: NAMESPACE,
    }));
    build.onLoad({ filter: /.*/, namespace: NAMESPACE }, async ({ path }) => {
      const source = await readFile(path.slice(0, -SUFFIX.length), 'utf8');
      const { code } = await transform(source, { loader: 'css', minify: true });
      return { contents: code, loader: 'text' };
    });
  },
};

const shared = {
  format: ['iife' as const],
  platform: 'browser' as const,
  minify: true,
  noExternal: [/.*/],
  outExtension: () => ({ js: '.js' }),
};

export default defineConfig([
  { ...shared, entry: { overlay: 'src/loader/loader.ts' }, tsconfig: 'tsconfig.loader.json' },
  { ...shared, entry: { app: 'src/main.ts' }, esbuildPlugins: [minifiedCss] },
  { ...shared, entry: { capture: 'src/capture/capture.ts' } },
  { ...shared, entry: { markdown: 'src/markdown/markdown.ts' }, esbuildPlugins: [minifiedCss] },
  { ...shared, entry: { pause: 'src/pause/pause.ts' }, esbuildPlugins: [minifiedCss] },
  { ...shared, entry: { selection: 'src/selection/selection.ts' } },
  { ...shared, entry: { dialogs: 'src/dialogs/dialogs.ts' }, esbuildPlugins: [minifiedCss] },
]);
