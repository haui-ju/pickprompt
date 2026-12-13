import type { ServerMessage } from '@pickprompt/common/serverMessage';
import type { Theme } from '@pickprompt/common/theme';

export type BusMessage =
  | ServerMessage
  | { type: 'reconnected' }
  | { type: 'server'; up: boolean }
  | { type: 'theme'; theme: Theme }
  | { type: 'rejected'; origin: string };
