import type { SourceFrame } from './primitives.js';

export interface SourceLocation {
  file?: string;
  line?: number;
  component?: string;
  precision: 'line' | 'file' | 'component';
}

/** Turns the frames collected in the browser into a file and line of the project at `root`. */
export declare const locateSource: (
  root: string,
  frames: SourceFrame[],
  origin?: string,
) => Promise<SourceLocation | undefined>;
