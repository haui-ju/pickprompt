import { composerStore } from '../composer/composerStore';
import { pickStore } from '../pick/pickStore';
import type { ThreadEntry } from '../thread/ThreadEntry';
import { openInThread } from './openInThread';
import { outcomeStore } from './outcomeStore';
import { requestStore } from './requestStore';
import type { SentRequest } from './SentRequest';
import { showReply } from './showReply';
import { startLive } from './startLive';

export const trackRequest = (sent: SentRequest, previous?: ThreadEntry) => {
  const { requests, queue, earlyReplies } = requestStore.getState();
  const { text } = composerStore.getState();
  const alone = requests.every(request => request.interrupted);
  requestStore.setState({ requests: [...requests, sent] });
  composerStore.setState({
    text: text === sent.question || sent.picks ? '' : text,
    attachments: [],
    position: undefined,
  });
  outcomeStore.setState({ result: { status: 'sent', message: 'Enviado, esperando a Claude…' } });
  pickStore.setState({ composing: false });
  if (alone || queue.active === sent.id) startLive(sent.id);
  if (previous) openInThread(sent);
  const early = earlyReplies.get(sent.id);
  if (!early) return;
  earlyReplies.delete(sent.id);
  showReply(sent.id, early);
};
