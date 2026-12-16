import type { InstallTarget } from '../project/InstallTarget';
import { buildOverlayTag, type DevCondition } from './buildOverlayTag';

export const buildSnippet = (target: InstallTarget | undefined, port: number, custom?: DevCondition) => {
  if (!target || target.form === 'jsx-body') return buildOverlayTag(port, custom);
  const condition = custom ? `${target.env}.${custom.name} === ${JSON.stringify(custom.value)}` : target.condition;
  return `if (${condition}) document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'http://localhost:${port}/overlay.js' }));`;
};
