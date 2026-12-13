import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { readConfig } from '@pickprompt/server/readConfig';

import { findLayout, LAYOUTS } from '../../init/findLayout';
import { OVERLAY_TAG } from '../../init/overlayTagPattern';
import type { CheckResult } from './CheckResult';

const configuredPort = (root: string) => {
  try {
    return readConfig(root).port;
  } catch {
    return undefined;
  }
};

export const checkLayout = (root: string): CheckResult => {
  const layout = findLayout(root);
  if (!layout) return { ok: false, message: `No encontré ${LAYOUTS.join(' ni ')}` };
  const source = readFileSync(join(root, layout), 'utf8');
  if (!source.includes('/overlay.js')) {
    return { ok: false, message: `${layout} no carga overlay.js: ejecuta pickprompt init` };
  }
  const tag = OVERLAY_TAG.exec(source);
  if (!tag) {
    return { ok: false, message: `${layout} carga overlay.js sin la condición de desarrollo que escribe init` };
  }
  const [, name, value, port] = tag;
  const expected = configuredPort(root);
  if (expected !== undefined && Number(port) !== expected) {
    return { ok: false, message: `${layout} usa el puerto ${port} y config.yaml el ${expected}` };
  }
  return { ok: true, message: `${layout} carga el overlay solo con ${name} === "${value}" en el puerto ${port}` };
};
