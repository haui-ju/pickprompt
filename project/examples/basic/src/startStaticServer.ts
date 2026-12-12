import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const PUBLIC_DIR = fileURLToPath(new URL('../public/', import.meta.url));
const CONTENT_TYPES: Record<string, string> = { '.html': 'text/html', '.css': 'text/css' };
const PAGES: Record<string, string> = { '/': 'index.html', '/strict': 'index.html' };

const strictPolicy = (origin: string) =>
  `default-src 'none'; script-src 'self' ${origin}; connect-src ${origin} ${origin.replace('http', 'ws')}; style-src 'self'`;

export const startStaticServer = async (pickpromptOrigin: string, port = 0) => {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    const file = PAGES[path] ?? path.slice(1);
    const content = await readFile(`${PUBLIC_DIR}${file}`, 'utf8').catch(() => undefined);
    if (content === undefined || file.includes('..')) return void res.writeHead(404).end();
    const headers: Record<string, string> = {
      'content-type': CONTENT_TYPES[file.slice(file.lastIndexOf('.'))] ?? 'text/plain',
    };
    if (path === '/strict') headers['content-security-policy'] = strictPolicy(pickpromptOrigin);
    res.writeHead(200, headers).end(content.replaceAll('__PICKPROMPT_ORIGIN__', pickpromptOrigin));
  });
  await new Promise<void>(resolve => server.listen(port, '127.0.0.1', resolve));
  const address = server.address();
  const boundPort = typeof address === 'object' && address ? address.port : 0;
  return {
    url: `http://localhost:${boundPort}`,
    close: () =>
      new Promise<void>(resolve => {
        server.closeAllConnections();
        server.close(() => resolve());
      }),
  };
};
