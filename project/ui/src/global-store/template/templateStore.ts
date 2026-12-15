import type { TemplateSummary } from '@pickprompt/common/templateSummary';
import { createStore } from 'zustand/vanilla';

import { session } from '../session/session';

export interface TemplateState {
  templates: TemplateSummary[];
  chosen?: string;
  load: () => Promise<void>;
}

export const templateStore = createStore<TemplateState>()(set => ({
  templates: [],
  load: async () => {
    const templates = await session.connection.templates().catch(() => undefined);
    if (templates) set({ templates });
  },
}));
