import { resolve } from 'node:path';
import { text } from 'node:stream/consumers';

import { cac } from 'cac';

import { CliError } from './client/CliError';
import { activity } from './commands/activity/activity';
import { poll } from './commands/poll/poll';
import { reply } from './commands/reply';
import { serve } from './commands/serve';
import { stats } from './commands/stats';
import { init } from './init/init';

const cwd = process.cwd();
const cli = cac('pickprompt');

cli.command('serve', 'Arranca el servidor local').action(() => serve(cwd));

cli
  .command('poll', 'Imprime un evento por línea para Monitor')
  .option('--takeover', 'Reemplaza al oyente actual')
  .action(async options => {
    process.exitCode = await poll({ cwd, takeover: !!options.takeover });
  });

cli
  .command('reply <id> <status> [...message]', 'Responde a un evento: done, error o answer')
  .option('--stdin', 'Lee el mensaje de la entrada estándar, para respuestas de varias líneas')
  .action(async (id, status, message, options) => {
    const body = options.stdin ? await text(process.stdin) : message.join(' ');
    await reply(cwd, id, status, body.trim() || undefined);
  });

cli.command('stats', 'Muestra las métricas del ciclo').action(async () => {
  console.log(JSON.stringify(await stats(cwd), null, 2));
});

cli.command('init [dir]', 'Prepara un proyecto Next para usar pickprompt').action((dir = '.') => {
  const changed = init(resolve(cwd, dir));
  console.log(changed.length ? `Archivos cambiados: ${changed.join(', ')}` : 'Nada que cambiar: ya estaba preparado');
});

cli.command('activity', 'Lo usan los hooks de la skill para mostrar la actividad').action(() => activity(cwd));

cli.help();
cli.parse(process.argv, { run: false });
try {
  await cli.runMatchedCommand();
} catch (error) {
  console.error(error instanceof CliError ? error.message : error);
  process.exitCode = 1;
}
