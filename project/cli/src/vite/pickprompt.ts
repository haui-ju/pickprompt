import { createRequire } from 'node:module';
import { join, relative } from 'node:path';

import { findJsxMarks } from './findJsxMarks';
import { findVueMarks, type VueCompiler } from './findVueMarks';
import { markPositions } from './markPositions';

const MARKABLE = /\.(jsx|tsx|vue)$/;

const pickprompt = () => {
  let root = process.cwd();
  let vue: VueCompiler | undefined;

  const marksOf = (code: string, extension: string) => {
    if (extension !== 'vue') return findJsxMarks(code, extension === 'tsx');
    vue ??= createRequire(join(root, 'package.json'))('vue/compiler-sfc') as VueCompiler;
    return findVueMarks(code, vue);
  };

  return {
    name: 'pickprompt',
    apply: 'serve' as const,
    enforce: 'pre' as const,
    configResolved: (config: { root: string }) => {
      root = config.root;
    },
    transform: (code: string, id: string) => {
      const extension = MARKABLE.exec(id)?.[1];
      if (!extension || id.includes('/node_modules/') || relative(root, id).startsWith('..')) return undefined;
      const marks = marksOf(code, extension);
      return marks.length ? { code: markPositions(code, id, marks), map: null } : undefined;
    },
  };
};

export default pickprompt;
