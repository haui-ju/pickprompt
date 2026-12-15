import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { readTemplates } from '@pickprompt/server/readTemplates';

import { findLayout } from '../../init/findLayout';

const LAYOUT_PORT = /localhost:(\d+)\/overlay\.js/;

export const serveWarnings = (cwd: string, port: number, origins: string[]) => {
  const warnings: string[] = [];
  if (origins.includes('*')) {
    warnings.push(
      'Aviso: origins contiene "*": cualquier web abierta en tu navegador puede pedir cambios en tu código.',
    );
  }
  const layout = findLayout(cwd);
  const written = layout && LAYOUT_PORT.exec(readFileSync(join(cwd, layout), 'utf8'))?.[1];
  if (written && Number(written) !== port) {
    warnings.push(`Aviso: ${layout} carga el puerto ${written} y el servidor usa el ${port}.`);
  }
  readTemplates(cwd).broken.forEach(file =>
    warnings.push(`Aviso: no pude leer la cabecera de .pickprompt/templates/${file}: ese tipo no se ofrece.`),
  );
  return warnings;
};
