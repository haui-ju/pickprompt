import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const DEFAULT_PORT = 4300;

export interface Session {
  port: number;
  token: string;
  pid: number;
}

const dirOf = (cwd: string) => join(cwd, '.pickprompt');

export const readSession = (cwd: string): Session | undefined => {
  try {
    return JSON.parse(readFileSync(join(dirOf(cwd), 'session.json'), 'utf8'));
  } catch {
    return undefined;
  }
};

export const writeSession = (cwd: string, session: Session) => {
  mkdirSync(dirOf(cwd), { recursive: true });
  writeFileSync(join(dirOf(cwd), 'session.json'), JSON.stringify(session));
};

export const removeSession = (cwd: string) => rmSync(join(dirOf(cwd), 'session.json'), { force: true });

export const readConfiguredPort = (cwd: string) => {
  try {
    return JSON.parse(readFileSync(join(dirOf(cwd), 'config.json'), 'utf8')).port ?? DEFAULT_PORT;
  } catch {
    return DEFAULT_PORT;
  }
};
