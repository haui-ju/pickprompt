import { CliError } from '../client/CliError';
import type { DevCondition } from './buildOverlayTag';

const CONDITION = /^([A-Za-z_]\w*)=(.+)$/;

export const parseCondition = (text: string): DevCondition => {
  const match = CONDITION.exec(text);
  if (!match) throw new CliError(`La condición "${text}" no es válida. Usa NOMBRE=valor`);
  const [, name, value] = match;
  return { name, value };
};
