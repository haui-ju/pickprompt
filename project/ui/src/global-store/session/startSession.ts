import { composerStore } from '../composer/composerStore';
import { dockStore } from '../dock/dockStore';
import { draftStore } from '../draft/draftStore';
import { pickStore } from '../pick/pickStore';
import { outcomeStore } from '../request/outcomeStore';
import { requestStore } from '../request/requestStore';
import { serverStore } from '../server/serverStore';
import { templateStore } from '../template/templateStore';
import { threadStore } from '../thread/threadStore';
import { resetStore } from './resetStore';
import { session, type Session } from './session';

export const startSession = (next: Session) => {
  Object.assign(session, next);
  clearTimeout(outcomeStore.getState().markTimer);
  pickStore.getState().stop?.();
  resetStore(pickStore);
  resetStore(dockStore);
  draftStore.setState({ drafts: [], editing: undefined, message: '' });
  resetStore(threadStore);
  resetStore(serverStore);
  resetStore(templateStore);
  resetStore(composerStore);
  resetStore(outcomeStore);
  resetStore(requestStore);
  requestStore.setState({ earlyReplies: new Map() });
};
