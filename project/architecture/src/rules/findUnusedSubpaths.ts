import type { Violation } from '../Violation';

const RULE = 'unused-subpath';

/** Lists the subpaths of a package's `exports` that no source imports. */
export const findUnusedSubpaths = (
  packageName: string,
  exportsMap: Record<string, string>,
  sources: string[],
): Violation[] =>
  Object.keys(exportsMap)
    .filter(subpath => !sources.some(source => source.includes(`${packageName}/${subpath.slice(2)}'`)))
    .map(subpath => ({
      rule: RULE,
      file: `${packageName}/package.json`,
      message: `el subpath "${subpath}" no lo importa nadie`,
    }));
