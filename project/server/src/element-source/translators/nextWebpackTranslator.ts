import { z } from 'zod';

import type { LocalReader } from '../reader/LocalReader';
import type { PositionTranslator } from './PositionTranslator';

const responseSchema = z.array(
  z.object({
    value: z.object({
      originalStackFrame: z.object({ file: z.string(), line1: z.number().int().positive() }),
    }),
  }),
);

const SCHEME = 'webpack-internal:';
const MODULE_PATH = /\/\.\/([^?]+)/;

export const nextWebpackTranslator = (reader: LocalReader, origin: string | undefined): PositionTranslator => ({
  name: 'nextWebpack',
  accepts: url => url.includes(SCHEME),
  translate: async ({ file, line = 1, column = 1 }, component) => {
    const fallback = MODULE_PATH.exec(file)?.[1];
    const known = fallback ? { file: fallback } : undefined;
    if (!origin) return known;
    const body = {
      frames: [{ file, methodName: component ?? '<unknown>', arguments: [], line1: line, column1: column }],
      isServer: file.includes('(rsc)') || file.includes('about://React/Server'),
      isEdgeServer: false,
      isAppDirectory: !file.includes('(pages-dir'),
    };
    const response = await reader.post(`${origin}/__nextjs_original-stack-frames`, body).catch(() => undefined);
    const frame = responseSchema.safeParse(response).data?.[0]?.value.originalStackFrame;
    return frame ? { file: frame.file, line: frame.line1 } : known;
  },
});
