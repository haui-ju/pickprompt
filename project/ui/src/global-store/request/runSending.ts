import { outcomeStore } from './outcomeStore';
import { describeSendFailure } from './describeSendFailure';
import { requestStore } from './requestStore';

export const runSending = async (task: () => Promise<void>) => {
  requestStore.setState({ sending: true });
  outcomeStore.setState({ result: { status: 'sending', message: 'Enviando…' } });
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
