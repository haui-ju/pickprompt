import { attachedLogs } from './logStore';
import { pickStore } from './pickStore';
import { requestStore } from './requestStore';
import { session } from './session';

export const copyContext = () => {
  const { target } = pickStore.getState();
  if (!target) return;
  void session.copyMarkdown?.({ message: requestStore.getState().text, target, logs: attachedLogs() });
};
