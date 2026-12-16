import type { RawFrame } from '@pickprompt/common/rawFrameSchema';
import { ElementSourceService } from '@pickprompt/server/elementSource';
import { isLocalOrigin } from '@pickprompt/server/isLocalOrigin';

/** Turns the frames collected in the browser into a file and line of the project at `root`. */
export const locateSource = (root: string, frames: RawFrame[], origin?: string) =>
  new ElementSourceService(root, fetch, isLocalOrigin).locate(frames, origin);
