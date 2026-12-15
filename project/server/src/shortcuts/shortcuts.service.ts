import { SHORTCUT_KEYS, type ShortcutsView } from '@pickprompt/common/shortcutKeys';

import { ConfigError } from '../config/ConfigError';
import { readShortcuts } from './file/readShortcuts';
import { shortcutSignature } from './schema/shortcutSignature';
import { DEFAULT_SHORTCUTS } from './schema/defaultShortcuts';
import { shortcutsSchema, type Shortcuts } from './schema/shortcutsSchema';
import { writeShortcuts } from './file/writeShortcuts';

export class ShortcutsService {
  private shortcuts: Shortcuts;

  constructor(private readonly cwd: string) {
    this.shortcuts = readShortcuts(cwd);
  }

  view() {
    return Object.fromEntries(
      SHORTCUT_KEYS.map(key => [
        key,
        { name: this.shortcuts[key], signature: shortcutSignature(this.shortcuts[key])! },
      ]),
    ) as ShortcutsView;
  }

  save(changes: Partial<Shortcuts>) {
    const result = shortcutsSchema.safeParse({ ...this.shortcuts, ...changes });
    if (!result.success) throw new ConfigError(result.error.issues[0].message);
    return this.persist(result.data);
  }

  reset() {
    return this.persist(DEFAULT_SHORTCUTS);
  }

  private persist(shortcuts: Shortcuts) {
    writeShortcuts(this.cwd, shortcuts);
    this.shortcuts = shortcuts;
    return this.view();
  }
}
