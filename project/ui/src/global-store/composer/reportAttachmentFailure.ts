import { outcomeStore } from '../request/outcomeStore';

export const reportAttachmentFailure = (message: string) =>
  outcomeStore.setState({ result: { status: 'failed', message } });
