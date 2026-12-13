import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const LAYOUTS = ['app/layout.tsx', 'src/app/layout.tsx'];

export const findLayout = (root: string) => LAYOUTS.find(path => existsSync(join(root, path)));
