import { z } from 'zod';

export const hookSchema = z.object({
  hook_event_name: z.string(),
  cwd: z.string(),
  tool_name: z.string().optional(),
  notification_type: z.string().optional(),
  message: z.string().optional(),
  tool_input: z
    .object({
      file_path: z.string().optional(),
      pattern: z.string().optional(),
      command: z.string().optional(),
      description: z.string().optional(),
      model: z.string().optional(),
    })
    .optional(),
});

export type Hook = z.infer<typeof hookSchema>;
