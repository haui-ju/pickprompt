import type { PickedElement } from '@pickprompt/common/pickedElement';
import { createStore } from 'zustand/vanilla';

import type { Rect } from '../../components/Highlight';
import { rectOf } from '../../pick/rectOf';
import type { ThreadEntry } from '../AnswerPanel/ThreadEntry';
import { session } from './session';

export interface Thread {
  element: Element;
  target: PickedElement;
  rect: Rect;
  open: boolean;
  entries: ThreadEntry[];
}

interface ThreadState {
  thread?: Thread;
  addQuestion: (entry: ThreadEntry, element: Element, target: PickedElement) => void;
  showAnswer: (id: string, answer: Partial<ThreadEntry>) => void;
  removeEntry: (id: string) => void;
  close: () => void;
  openFile: (file: string, line?: number) => Promise<boolean>;
}

export const threadStore = createStore<ThreadState>()((set, get) => ({
  addQuestion: (entry, element, target) => {
    const previous = get().thread?.element === element ? get().thread!.entries : [];
    const entries = [...previous, entry];
    set({ thread: { element, target, rect: rectOf(element), open: previous.length > 0, entries } });
  },
  showAnswer: (id, answer) => {
    const { thread } = get();
    if (!thread?.entries.some(entry => entry.id === id)) return;
    const entries = thread.entries.map(entry => (entry.id === id ? { ...entry, ...answer } : entry));
    set({ thread: { ...thread, rect: rectOf(thread.element), open: true, entries } });
  },
  removeEntry: id => {
    const { thread } = get();
    if (!thread) return;
    set({ thread: { ...thread, entries: thread.entries.filter(entry => entry.id !== id) } });
  },
  close: () => {
    const { thread } = get();
    if (thread) set({ thread: { ...thread, open: false } });
  },
  openFile: (file, line) => session.connection.open(file, line).catch(() => false),
}));
