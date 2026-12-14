import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIRECTORY = join(import.meta.dirname, '../.pickprompt');
const SERVER_PORT = 4310;

mkdirSync(DIRECTORY, { recursive: true });
rmSync(join(DIRECTORY, 'session.json'), { force: true });
writeFileSync(join(DIRECTORY, 'config.yaml'), `port: ${SERVER_PORT}\n`);
