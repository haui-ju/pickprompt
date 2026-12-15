import { session } from '../session/session';
import { threadStore } from '../thread/threadStore';
import { dropRequest } from './dropRequest';

export const cancelRequest = async (id: string) => {
  if (!(await session.connection.remove(id).catch(() => false))) return;
  dropRequest(id);
  threadStore.getState().removeEntry(id);
};
