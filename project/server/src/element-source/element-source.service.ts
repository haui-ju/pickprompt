import type { Position, RawFrame } from '@pickprompt/common/rawFrameSchema';
import type { SourceLocation } from '@pickprompt/common/sourceLocationSchema';

import { resolveProjectFile } from '../files/resolveProjectFile';
import { createLocalReader } from './reader/createLocalReader';
import { parseStackLine } from './position/parseStackLine';
import type { PositionTranslator } from './translators/PositionTranslator';
import { nextWebpackTranslator } from './translators/nextWebpackTranslator';
import { sourceMapTranslator } from './translators/sourceMapTranslator';

const DEADLINE_MS = 3000;

const LIBRARY = /(^|\/)node_modules\//;

export class ElementSourceService {
  constructor(
    private readonly root: string,
    private readonly fetchFn: typeof fetch,
    private readonly isReadable: (origin: string) => boolean,
    private readonly deadlineMs = DEADLINE_MS,
  ) {}

  async locate(frames: RawFrame[], origin?: string): Promise<SourceLocation | undefined> {
    const signal = AbortSignal.timeout(this.deadlineMs);
    const reader = createLocalReader({ root: this.root, fetchFn: this.fetchFn, signal, isReadable: this.isReadable });
    const translators = [nextWebpackTranslator(reader, origin), sourceMapTranslator(reader)];

    for (const frame of frames) {
      if (signal.aborted) break;
      const position = await this.positionOf(frame, translators);
      if (!position || LIBRARY.test(position.file)) continue;
      return this.toLocation(position, frame.component);
    }

    const component = frames[0]?.component;
    return component ? { component, precision: 'component' } : undefined;
  }

  private async positionOf(frame: RawFrame, translators: PositionTranslator[]): Promise<Position | undefined> {
    if (frame.location) return frame.location;
    const compiled = frame.stack ? parseStackLine(frame.stack) : undefined;
    if (!compiled || LIBRARY.test(compiled.file)) return undefined;
    const translator = translators.find(candidate => candidate.accepts(compiled.file));
    return translator?.translate(compiled, frame.component).catch(() => undefined);
  }

  private async toLocation({ file, line }: Position, component?: string): Promise<SourceLocation | undefined> {
    const projectFile = await resolveProjectFile(this.root, file).catch(() => undefined);
    if (!projectFile) return component ? { component, precision: 'component' } : undefined;
    return { file: projectFile, line, component, precision: line ? 'line' : 'file' };
  }
}
