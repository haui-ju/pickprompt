import { collectFrames } from '../../lib/element-source';
import { session } from '../session/session';

export const locateSource = (element: Element) => {
  const frames = collectFrames(element);
  if (!frames.length) return undefined;
  return session.connection.locate(frames).catch(() => undefined);
};
