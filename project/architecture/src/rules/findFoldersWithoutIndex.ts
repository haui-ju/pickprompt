import type { Violation } from '../Violation';

const RULE = 'folder-index';
const ANY_INDEX = /^index\.tsx?$/;
const COMPONENT_INDEX = /^index\.tsx$/;
const SHARED_INDEX = /^index\.ts$/;
const SHARED_FOLDER = 'common';

const KINDS = [
  { root: 'ui/src/lib/', accepts: () => ANY_INDEX, description: 'index.ts o index.tsx' },
  {
    root: 'ui/src/components/',
    accepts: (folder: string) => (folder === SHARED_FOLDER ? SHARED_INDEX : COMPONENT_INDEX),
    description: 'index.tsx (index.ts en common)',
  },
  {
    root: 'ui/src/components-app/',
    accepts: (folder: string) => (folder === SHARED_FOLDER ? SHARED_INDEX : COMPONENT_INDEX),
    description: 'index.tsx (index.ts en common)',
  },
];

/** Lists the first-level folders of `ui/src/lib`, `components` and `components-app` that lack the `index` file that is their single exit or their component. */
export const findFoldersWithoutIndex = (paths: string[]): Violation[] =>
  KINDS.flatMap(({ root, accepts, description }) => {
    const folders = new Map<string, boolean>();
    paths
      .filter(path => path.startsWith(root))
      .forEach(path => {
        const [folder, ...inner] = path.slice(root.length).split('/');
        if (inner.length)
          folders.set(folder, folders.get(folder) || (inner.length === 1 && accepts(folder).test(inner[0])));
      });
    return [...folders]
      .filter(([, hasIndex]) => !hasIndex)
      .map(([folder]) => ({ rule: RULE, file: `${root}${folder}`, message: `la carpeta no tiene ${description}` }));
  });
