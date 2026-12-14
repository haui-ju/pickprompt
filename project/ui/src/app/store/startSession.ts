import { dockStore } from './dockStore';
import { draftStore } from './draftStore';
import { pickStore } from './pickStore';
import { requestStore } from './requestStore';
import { serverStore } from './serverStore';
import { session, type Session } from './session';
import { templateStore } from './templateStore';
import { threadStore } from './threadStore';

export const startSession = (next: Session) => {
  Object.assign(session, next);
  clearTimeout(requestStore.getState().markTimer);
  pickStore.getState().stop?.();
  pickStore.setState(pickStore.getInitialState(), true);
  dockStore.setState(dockStore.getInitialState(), true);
  draftStore.setState({ drafts: [], editing: undefined, message: '' });
  threadStore.setState(threadStore.getInitialState(), true);
  serverStore.setState(serverStore.getInitialState(), true);
  templateStore.setState(templateStore.getInitialState(), true);
  requestStore.setState({ ...requestStore.getInitialState(), earlyReplies: new Map() }, true);
};
