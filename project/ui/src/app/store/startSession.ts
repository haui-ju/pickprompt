import { pickStore } from './pickStore';
import { requestStore } from './requestStore';
import { session, type Session } from './session';
import { threadStore } from './threadStore';

export const startSession = (next: Session) => {
  Object.assign(session, next);
  clearTimeout(requestStore.getState().markTimer);
  pickStore.setState(pickStore.getInitialState(), true);
  threadStore.setState(threadStore.getInitialState(), true);
  requestStore.setState({ ...requestStore.getInitialState(), inflight: new Map(), earlyReplies: new Map() }, true);
};
