import { resolve } from 'node:path';
import { text } from 'node:stream/consumers';

import { cac } from 'cac';

import { CliError } from './client/CliError';
import { activity } from './commands/activity/activity';
import { bridge } from './commands/bridge/bridge';
import { detect } from './commands/detect/detect';
import { history } from './commands/history/history';
import { historyClear } from './commands/history/historyClear';
import { poll } from './commands/poll/poll';
import { reply } from './commands/reply/reply';
import { serve } from './commands/serve/serve';
import { stats } from './commands/stats/stats';
import { check } from './check/check';
import { init } from './init/init';
import { parseCondition } from './init/parseCondition';
import { remove } from './remove/remove';

const cwd = process.cwd();
const cli = cac('pickprompt');

cli.command('serve', 'Arranca el servidor local').action(() => serve(cwd, { out: console.log, warn: console.warn }));

cli
  .command('poll', 'Imprime un evento por línea para Monitor')
  .option('--takeover', 'Reemplaza al oyente actual')
  .action(async options => {
    process.exitCode = await poll({ cwd, takeover: !!options.takeover, out: console.log });
  });

cli
  .command('bridge', 'Escucha y ejecuta otro agente por cada pedido: bridge -- <comando>')
  .option('--takeover', 'Reemplaza al oyente actual')
  .action(async options => {
    const command: string[] = options['--'];
    process.exitCode = await bridge({ cwd, command, takeover: !!options.takeover, out: console.log });
  });

cli
  .command('reply <id> <status> [...message]', 'Responde a un evento: done, error, answer o question')
  .option('--stdin', 'Lee el mensaje de la entrada estándar, para respuestas de varias líneas')
  .action(async (id, status, message, options) => {
    const body = options.stdin ? await text(process.stdin) : message.join(' ');
    await reply(cwd, id, status, body.trim() || undefined);
  });

cli.command('stats', 'Muestra las métricas del ciclo').action(async () => {
  console.log(JSON.stringify(await stats(cwd), null, 2));
});

cli
  .command('init [dir]', 'Prepara una app para usar pickprompt')
  .option('--port <port>', 'Puerto del servidor')
  .option('--origin <origin>', 'Dirección de la app; se puede repetir')
  .option('--env <NOMBRE=valor>', 'Condición de desarrollo; por defecto la del framework')
  .option('--manual', 'No toca el código: muestra la línea para que la pongas tú')
  .action((dir = '.', options) => {
    const { changed, tag, place, warning, sessionHint } = init(resolve(cwd, dir), {
      port: options.port === undefined ? undefined : Number(options.port),
      origins: options.origin === undefined ? undefined : [options.origin].flat(),
      condition: options.env === undefined ? undefined : parseCondition(options.env),
      manual: !!options.manual,
    });
    if (options.manual) console.log(`${place}:\n${tag}`);
    console.log(changed.length ? `Archivos cambiados: ${changed.join(', ')}` : 'Nada que cambiar: ya estaba preparado');
    if (warning) console.warn(warning);
    if (sessionHint) console.log(sessionHint);
  });

cli
  .command('detect [dir]', 'Dice qué apps reconoce, qué archivo cambiaría y el gestor de paquetes')
  .option('--json', 'Devuelve el resultado en JSON')
  .action((dir = '.', options) => detect(resolve(cwd, dir), console.log, !!options.json));

cli.command('remove [dir]', 'Deshace lo que hizo init').action((dir = '.') => {
  const { changed, warnings } = remove(resolve(cwd, dir));
  warnings.forEach(warning => console.warn(warning));
  console.log(changed.length ? `Archivos cambiados: ${changed.join(', ')}` : 'Nada que quitar');
});

cli
  .command('history [action]', 'Busca en el historial de pedidos, o lo limpia con "clear"')
  .option('--status <state>', 'Solo las entradas con ese estado (done, error, answer, interrupted…)')
  .option('--text <text>', 'Solo las que mencionan el texto')
  .option('--since <date>', 'Solo desde esa fecha, AAAA-MM-DD')
  .option('--limit <count>', 'Máximo de entradas; por defecto 20')
  .option('--older-than <days>', 'Con clear: borra lo de más de esos días')
  .option('--all', 'Con clear: borra todo')
  .option('--dry-run', 'Con clear: cuenta sin borrar')
  .action((action, options) => {
    if (action === undefined) return history(cwd, options, console.log);
    if (action === 'clear') return historyClear(cwd, options, Date.now(), console.log);
    throw new CliError(`Acción desconocida "${action}". Usa: clear`);
  });

cli
  .command('check [dir]', 'Comprueba la instalación y que el overlay no esté en un build de producción')
  .option('--build <dir>', 'Carpeta de build a revisar además de las conocidas; se puede repetir')
  .action((dir = '.', options) => {
    const { lines, ok } = check(resolve(cwd, dir), {
      builds: options.build === undefined ? undefined : [options.build].flat(),
    });
    lines.forEach(line => console.log(line));
    if (!ok) process.exitCode = 1;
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
