import { ConfigError } from '@pickprompt/server/configError';
import { startServer } from '@pickprompt/server/startServer';

import { CliError } from '../client/CliError';
import { serveWarnings } from './serveWarnings';

export const serve = async (cwd: string) => {
  const server = await startServer({ cwd }).catch(error => {
    if (error instanceof ConfigError) throw new CliError(error.message);
    if (error.code === 'EADDRINUSE') {
      throw new CliError('El puerto está en uso. Cámbialo en .pickprompt/config.yaml');
    }
    throw error;
  });
  serveWarnings(cwd, server.port, server.origins).forEach(warning => console.warn(warning));
  console.log(`pickprompt escuchando en http://127.0.0.1:${server.port}`);
  const stop = () => server.close().then(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
};
