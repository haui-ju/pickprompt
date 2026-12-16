import type { Measurable } from '../../lib/geometry';
import { outcomeStore } from './outcomeStore';
import { describeSendFailure } from './describeSendFailure';
import { requestStore } from './requestStore';

export const runSending = async (target: Measurable, task: () => Promise<void>) => {
  const { live } = outcomeStore.getState();
  const busy = live && !live.endedAt;
  requestStore.setState({ sending: true });
  outcomeStore.setState({ result: { status: 'sending', message: 'Enviando…' }, ...(!busy && { cardTarget: target }) });
  try {
    await task();
    return true;
  } catch (error) {
    outcomeStore.setState({ result: { status: 'failed', message: describeSendFailure(error) } });
    return false;
  } finally {
    requestStore.setState({ sending: false });
  }
};
