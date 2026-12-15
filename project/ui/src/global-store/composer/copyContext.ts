import { attachedLogs } from '../logs/attachedLogs';
import { pickStore } from '../pick/pickStore';
import { session } from '../session/session';
import { composerStore } from './composerStore';

export const copyContext = () => {
  const { target } = pickStore.getState();
  if (!target) return;
  void session.copyMarkdown?.({ message: composerStore.getState().text, target, logs: attachedLogs() });
};
