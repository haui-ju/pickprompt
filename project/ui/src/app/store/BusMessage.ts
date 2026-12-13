import type { ServerMessage } from '@pickprompt/common/serverMessage';

export type BusMessage = ServerMessage | { type: 'reconnected' };
