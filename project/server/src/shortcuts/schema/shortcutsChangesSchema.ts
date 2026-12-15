import { z } from 'zod';

import { shortcutField } from './shortcutField';

export const shortcutsChangesSchema = z
  .object({
    pick: shortcutField,
    through: shortcutField,
    area: shortcutField,
    pause: shortcutField,
    markdown: shortcutField,
  })
  .partial()
  .strict();
