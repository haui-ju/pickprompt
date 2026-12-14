import { LOOKS } from '@pickprompt/common/look';
import { THEMES } from '@pickprompt/common/theme';
import { z } from 'zod';

export const DEFAULT_PORT = 4300;
export const DEFAULT_ORIGINS = ['http://localhost:*', 'http://127.0.0.1:*'];

const ORIGIN_PATTERN = /^(\*|https?:\/\/[^\s:/*]+(:(\d+|\*))?)$/;

export const configSchema = z.object({
  port: z.number().int().min(1).max(65535).default(DEFAULT_PORT),
  origins: z
    .array(z.string().regex(ORIGIN_PATTERN, 'usa esquema://host:puerto, con * solo como puerto o como valor completo'))
    .default(DEFAULT_ORIGINS),
  theme: z.enum(THEMES).default('system'),
  look: z.enum(LOOKS).default('default'),
  deliverQueued: z.boolean().default(false),
  history: z
    .object({ retentionDays: z.number().int().positive().nullable().default(null) })
    .default({ retentionDays: null }),
});

export type Config = z.infer<typeof configSchema>;
