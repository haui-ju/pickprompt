import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

import { Document } from 'yaml';

import { pickpromptDir } from '../files/pickpromptDir';
import { configPath } from './configPath';
import { configSchema } from './configSchema';
import { readConfig } from './readConfig';

export interface InitialConfig {
  port?: number;
  origins?: string[];
}

export const createConfig = (cwd: string, { port, origins }: InitialConfig = {}) => {
  if (existsSync(configPath(cwd))) return false;
  const current = readConfig(cwd);
  const config = configSchema.parse({ port: port ?? current.port, origins });
  const document = new Document(config);
  document.commentBefore = [
    ' Preferencias de pickprompt. Se comparte por git.',
    ' origins: direcciones de la app; * como puerto permite cualquiera. Un "*" solo permite cualquier web.',
    ' theme: system, light o dark.',
    ' look: default o rupert (colores del producto). Un tema propio va en .pickprompt/theme.css.',
    ' deliverQueued: true guarda lo enviado sin agente y lo ejecuta después.',
    ' history.retentionDays: días que se conserva el historial; null no borra nunca.',
  ].join('\n');
  mkdirSync(pickpromptDir(cwd), { recursive: true });
  writeFileSync(configPath(cwd), document.toString());
  return true;
};
