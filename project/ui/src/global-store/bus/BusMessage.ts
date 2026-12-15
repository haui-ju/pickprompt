import type { ServerMessage } from '@pickprompt/common/serverMessage';
import type { ShortcutsView } from '@pickprompt/common/shortcutKeys';
import type { Theme } from '@pickprompt/common/theme';

export type BusMessage =
  | ServerMessage
  | { type: 'reconnected' }
  | { type: 'server'; up: boolean }
  | { type: 'theme'; theme: Theme }
  | { type: 'shortcuts'; shortcuts: ShortcutsView }
  | { type: 'rejected'; origin: string };
