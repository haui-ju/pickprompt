import { readJsonFile } from '../files/readJsonFile';
import { sessionSchema, type Session } from './Session';
import { sessionPath } from './sessionPath';

export type { Session } from './Session';

export const readSession = (cwd: string): Session | undefined => readJsonFile(sessionPath(cwd), sessionSchema);
