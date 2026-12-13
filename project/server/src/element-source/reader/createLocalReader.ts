import { readFile, realpath, stat } from 'node:fs/promises';
import { sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { isLocalOrigin } from '../../http/isLocalOrigin';
import type { LocalReader } from './LocalReader';

export interface LocalReaderOptions {
  root: string;
  fetchFn: typeof fetch;
  signal: AbortSignal;
}

const MAX_BYTES = 20 * 1024 * 1024;

export const createLocalReader = ({ root, fetchFn, signal }: LocalReaderOptions): LocalReader => {
  const readLocalFile = async (url: string) => {
    const [path, rootPath] = await Promise.all([realpath(fileURLToPath(url)), realpath(root)]);
    if (!path.startsWith(rootPath + sep)) throw new Error('outside_root');
    if ((await stat(path)).size > MAX_BYTES) throw new Error('too_large');
    return readFile(path, 'utf8');
  };

  const request = async (url: string, init: RequestInit = {}) => {
    if (!isLocalOrigin(new URL(url).origin)) throw new Error('not_local');
    const response = await fetchFn(url, { ...init, signal, redirect: 'error' });
    if (!response.ok) throw new Error('unavailable');
    if (Number(response.headers.get('content-length')) > MAX_BYTES) throw new Error('too_large');
    const text = await response.text();
    if (text.length > MAX_BYTES) throw new Error('too_large');
    return text;
  };

  return {
    read: url => (url.startsWith('file:') ? readLocalFile(url) : request(url)),
    post: async (url, body) => JSON.parse(await request(url, { method: 'POST', body: JSON.stringify(body) })),
  };
};
