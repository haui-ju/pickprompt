import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { readTemplates } from '@pickprompt/server/readTemplates';

import { detectTarget } from '../../project/detectTarget';
import { findEntry } from '../../project/findEntry';

const WRITTEN_PORT = /localhost:(\d+)\/overlay\.js/;

export const serveWarnings = (cwd: string, port: number, origins: string[]) => {
  const warnings: string[] = [];
  if (origins.includes('*')) {
    warnings.push(
      'Aviso: origins contiene "*": cualquier web abierta en tu navegador puede pedir cambios en tu código.',
    );
  }
  const target = detectTarget(cwd);
  const entry = target && findEntry(cwd, target);
  const written = entry && WRITTEN_PORT.exec(readFileSync(join(cwd, entry), 'utf8'))?.[1];
  if (written && Number(written) !== port) {
    warnings.push(`Aviso: ${entry} carga el puerto ${written} y el servidor usa el ${port}.`);
  }
  readTemplates(cwd).broken.forEach(file =>
    warnings.push(`Aviso: no pude leer la cabecera de .pickprompt/templates/${file}: ese tipo no se ofrece.`),
  );
  return warnings;
};
