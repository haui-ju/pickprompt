import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { readConfig } from '@pickprompt/server/readConfig';

import { MODULE_TAG, OVERLAY_TAG } from '../../init/overlayTagPattern';
import { detectTarget } from '../../project/detectTarget';
import { findEntry } from '../../project/findEntry';
import type { CheckResult } from './CheckResult';

const configuredPort = (root: string) => {
  try {
    return readConfig(root).port;
  } catch {
    return undefined;
  }
};

const describe = (name: string, value: string | undefined) => (value === undefined ? name : `${name} === "${value}"`);

export const checkLayout = (root: string): CheckResult => {
  const target = detectTarget(root);
  if (!target) return { ok: false, message: 'No reconocí el framework del proyecto' };
  const entry = findEntry(root, target);
  if (!entry) {
    if (target.form === 'manual') return { ok: true, message: `${target.name}: la línea del overlay se revisa a mano` };
    return { ok: false, message: `No encontré el archivo de entrada de ${target.name}` };
  }
  const source = readFileSync(join(root, entry), 'utf8');
  if (!source.includes('/overlay.js')) {
    return { ok: false, message: `${entry} no carga overlay.js: ejecuta pickprompt init` };
  }
  const tag = OVERLAY_TAG.exec(source) ?? MODULE_TAG.exec(source);
  if (!tag) {
    return { ok: false, message: `${entry} carga overlay.js sin la condición de desarrollo que escribe init` };
  }
  const [, name, value, port] = tag;
  const expected = configuredPort(root);
  if (expected !== undefined && Number(port) !== expected) {
    return { ok: false, message: `${entry} usa el puerto ${port} y config.yaml el ${expected}` };
  }
  return { ok: true, message: `${entry} carga el overlay solo con ${describe(name, value)} en el puerto ${port}` };
};
