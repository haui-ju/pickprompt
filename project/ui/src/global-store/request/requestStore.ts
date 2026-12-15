import { createStore } from 'zustand/vanilla';

import type { Reply } from './Reply';
import type { SentRequest } from './SentRequest';

interface RequestState {
  requests: SentRequest[];
  sending: boolean;
  queue: { active?: string; waiting: string[] };
  earlyReplies: Map<string, Reply>;
}

export const requestStore = createStore<RequestState>()(() => ({
  requests: [],
  sending: false,
  queue: { waiting: [] },
  earlyReplies: new Map(),
}));
