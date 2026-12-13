import type { ServerMessage } from '@pickprompt/common/serverMessage';
import type { Theme } from '@pickprompt/common/theme';

export type BusMessage =
  ServerMessage | { type: 'reconnected' } | { type: 'theme'; theme: Theme } | { type: 'rejected'; origin: string };
