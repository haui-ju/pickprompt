import { resolve } from 'node:path';

import { startServer } from '@pickprompt/server';
import { cac } from 'cac';

import { CliError } from './client';
import { init } from './init/init';
import { poll } from './poll';
import { reply } from './reply';
import { stats } from './stats';

const cwd = process.cwd();
const cli = cac('pickprompt');

cli.command('serve', 'Arranca el servidor local').action(async () => {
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
});

cli
  .command('poll', 'Imprime un evento por línea para Monitor')
  .option('--takeover', 'Reemplaza al oyente actual')
  .action(async options => {
    process.exitCode = await poll({ cwd, takeover: !!options.takeover });
  });

cli
  .command('reply <id> <status> [...message]', 'Responde a un evento: done, error o answer')
  .action((id, status, message) => reply(cwd, id, status, message.join(' ') || undefined));

cli.command('stats', 'Muestra las métricas del ciclo').action(async () => {
  console.log(JSON.stringify(await stats(cwd), null, 2));
});

cli.command('init [dir]', 'Prepara un proyecto Next para usar pickprompt').action((dir = '.') => {
  const changed = init(resolve(cwd, dir));
  console.log(changed.length ? `Archivos cambiados: ${changed.join(', ')}` : 'Nada que cambiar: ya estaba preparado');
});

cli.help();
cli.parse(process.argv, { run: false });
try {
  await cli.runMatchedCommand();
} catch (error) {
  console.error(error instanceof CliError ? error.message : error);
  process.exitCode = 1;
}
