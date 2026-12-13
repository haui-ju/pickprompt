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

export default defineConfig({
  entry: { overlay: 'src/main.ts' },
  format: ['iife'],
  platform: 'browser',
  minify: true,
  noExternal: [/.*/],
  outExtension: () => ({ js: '.js' }),
  esbuildPlugins: [minifiedCss],
  clean: true,
});
