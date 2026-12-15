import { parseSync } from 'oxc-parser';

export interface SourceComment {
  kind: 'line' | 'block';
  text: string;
  start: number;
  end: number;
  line: number;
}

export interface SourceExport {
  name: string;
  kind: 'value' | 'type';
  line: number;
}

export interface SourceImport {
  specifier: string;
  line: number;
}

export interface ParsedSource {
  comments: SourceComment[];
  exportStarts: number[];
  exports: SourceExport[];
  imports: SourceImport[];
}

interface Node {
  type: string;
  start: number;
  exportKind?: 'type' | 'value';
  source?: { value: string };
  declaration?: Node & { id?: { name: string }; declarations?: Array<{ id: { name?: string } }> };
  specifiers?: Array<{ exported: { name: string } }>;
}

const TYPE_DECLARATIONS = new Set(['TSTypeAliasDeclaration', 'TSInterfaceDeclaration']);

const lineOf = (source: string, offset: number) => source.slice(0, offset).split('\n').length;

const declaredNames = ({ declaration }: Node) => {
  if (!declaration) return [];
  if (declaration.declarations) return declaration.declarations.flatMap(({ id }) => (id.name ? [id.name] : []));
  return declaration.id ? [declaration.id.name] : [];
};

const exportsOf = (node: Node, source: string): SourceExport[] => {
  const line = lineOf(source, node.start);
  if (node.type === 'ExportDefaultDeclaration') return [{ name: 'default', kind: 'value', line }];
  if (node.type !== 'ExportNamedDeclaration') return [];
  const isType = node.exportKind === 'type' || TYPE_DECLARATIONS.has(node.declaration?.type ?? '');
  const names = node.specifiers?.length ? node.specifiers.map(({ exported }) => exported.name) : declaredNames(node);
  return names.map(name => ({ name, kind: isType ? 'type' : 'value', line }));
};

const parsed = new Map<string, ParsedSource>();

const parse = (source: string, filename: string): ParsedSource => {
  const { program, comments } = parseSync(filename, source);
  const statements = program.body as unknown as Node[];
  const exportStatements = statements.filter(node => node.type.startsWith('Export'));
  const importStatements = statements.filter(node => node.source);
  return {
    comments: comments.map(({ type, value, start, end }) => ({
      kind: type === 'Line' ? 'line' : 'block',
      text: value,
      start,
      end,
      line: lineOf(source, start),
    })),
    exportStarts: exportStatements.map(node => node.start),
    exports: exportStatements.flatMap(node => exportsOf(node, source)),
    imports: importStatements.map(node => ({ specifier: node.source!.value, line: lineOf(source, node.start) })),
  };
};

/** Reads the comments, imports and top-level exports of a TypeScript source, hiding the parser behind plain data; each file is parsed once. */
export const parseSource = (source: string, filename = 'file.ts'): ParsedSource => {
  const key = `${filename}\0${source}`;
  const known = parsed.get(key);
  if (known) return known;
  const result = parse(source, filename);
  parsed.set(key, result);
  return result;
};
