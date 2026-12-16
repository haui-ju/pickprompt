import { parse } from '@babel/parser';

import type { Mark } from './markPositions';

interface Node {
  type?: string;
  name?: { type: string; name: string; end: number };
  loc?: { start: { line: number; column: number } };
  [key: string]: unknown;
}

const HOST_TAG = /^[a-z]/;

const childrenOf = (node: Node) =>
  Object.values(node)
    .flat()
    .filter((value): value is Node => typeof value === 'object' && value !== null);

const collect = (node: Node): Mark[] => {
  const own =
    node.type === 'JSXOpeningElement' && node.name?.type === 'JSXIdentifier' && HOST_TAG.test(node.name.name)
      ? [{ offset: node.name.end, line: node.loc!.start.line, column: node.loc!.start.column + 1 }]
      : [];
  return [...own, ...childrenOf(node).flatMap(collect)];
};

export const findJsxMarks = (code: string, typescript: boolean) => {
  const plugins = typescript ? (['jsx', 'typescript'] as const) : (['jsx'] as const);
  const tree = parse(code, { sourceType: 'module', errorRecovery: true, plugins: [...plugins] });
  return collect(tree.program as unknown as Node);
};
