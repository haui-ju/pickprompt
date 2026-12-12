import { startServer } from '@pickprompt/server/startServer';

import { CliError } from '../client/CliError';

export const serve = async (cwd: string) => {
  const server = await startServer({ cwd }).catch(error => {
    if (error.code === 'EADDRINUSE') {
      throw new CliError('El puerto está en uso. Cámbialo en .pickprompt/config.json');
    }
    throw error;
  });
  console.log(`pickprompt escuchando en http://127.0.0.1:${server.port}`);
  const stop = () => server.close().then(() => process.exit(0));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
};
