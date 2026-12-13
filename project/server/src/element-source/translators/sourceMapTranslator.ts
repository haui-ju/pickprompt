import { SourceMap, type SourceMapPayload } from 'node:module';

import type { LocalReader } from '../reader/LocalReader';
import type { PositionTranslator } from './PositionTranslator';

interface IndexMap {
  sections: { offset: { line: number; column: number }; map: SourceMapPayload }[];
}

const SOURCE_MAP_COMMENT = /\/\/# sourceMappingURL=(\S+)/g;
const JSX_FILE_NAME = /var _jsxFileName = ("(?:[^"\\]|\\.)*")/;

const trace = (map: SourceMapPayload | IndexMap, line: number, column: number): ReturnType<SourceMap['findEntry']> => {
  if (!('sections' in map)) return new SourceMap(map).findEntry(line, column);
  const section = map.sections.findLast(
    ({ offset }) => offset.line < line || (offset.line === line && offset.column <= column),
  );
  if (!section) return {};
  const columnOffset = line === section.offset.line ? section.offset.column : 0;
  return trace(section.map, line - section.offset.line, column - columnOffset);
};

const decodeDataUrl = (url: string) => {
  const [header, data] = url.split(/,(.*)/s);
  if (header.endsWith(';base64')) return Buffer.from(data, 'base64').toString('utf8');
  return decodeURIComponent(data);
};

export const sourceMapTranslator = (reader: LocalReader): PositionTranslator => {
  const readMap = async (code: string, url: string) => {
    const reference = [...code.matchAll(SOURCE_MAP_COMMENT)].at(-1)?.[1];
    if (reference?.startsWith('data:')) return JSON.parse(decodeDataUrl(reference));
    return JSON.parse(await reader.read(new URL(reference ?? `${url}.map`, url).href));
  };

  return {
    name: 'sourceMap',
    accepts: url => /^(file|https?):/.test(url),
    translate: async ({ file: url, line = 1, column = 1 }) => {
      const code = await reader.read(url);
      const entry = trace(await readMap(code, url), line - 1, column - 1);
      if (!('originalSource' in entry)) return undefined;
      const declared = JSX_FILE_NAME.exec(code)?.[1];
      const file = declared && url.startsWith('http') ? JSON.parse(declared) : new URL(entry.originalSource, url).href;
      return { file, line: entry.originalLine + 1, column: entry.originalColumn + 1 };
    },
  };
};
