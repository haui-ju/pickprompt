import { join } from 'node:path';

import { resolveProjectFile } from '../files/resolveProjectFile';

export type LaunchEditor = (
  file: string,
  editor?: string,
  onError?: (file: string, message: string | null) => void,
) => void;

export class EditorService {
  constructor(
    private readonly root: string,
    private readonly launch: LaunchEditor,
  ) {}

  async open(file: string, line = 1) {
    const found = await resolveProjectFile(this.root, file).catch(() => undefined);
    if (!found) return 'not_found' as const;
    let failed = false;
    this.launch(`${join(this.root, found)}:${line}:1`, undefined, () => {
      failed = true;
    });
    return failed ? ('no_editor' as const) : ('opened' as const);
  }
}
