import { z } from 'zod';

export const sessionSchema = z.object({ port: z.number(), token: z.string(), pid: z.number() });

export type Session = z.infer<typeof sessionSchema>;
