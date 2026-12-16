import type { Mark } from './markPositions';

interface Node {
  type: number;
  tag?: string;
  tagType?: number;
  loc: { start: { offset: number; line: number; column: number } };
  children?: unknown[];
}

export interface VueCompiler {
  parse: (code: string) => { descriptor: { template?: { lang?: string; ast?: unknown } | null } };
}

const ELEMENT = 1;
const PLAIN_TAG = 0;

const collect = (node: Node): Mark[] => {
  const { offset, line, column } = node.loc.start;
  const own =
    node.type === ELEMENT && node.tagType === PLAIN_TAG
      ? [{ offset: offset + 1 + node.tag!.length, line, column }]
      : [];
  const children = (node.children ?? []).filter((child): child is Node => typeof child === 'object');
  return [...own, ...children.flatMap(collect)];
};

export const findVueMarks = (code: string, compiler: VueCompiler) => {
  const { template } = compiler.parse(code).descriptor;
  if (!template?.ast || template.lang) return [];
  return ((template.ast as Node).children ?? []).flatMap(child => collect(child as Node));
};
