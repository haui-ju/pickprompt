import { CliError } from '../../client/CliError';
import type { Output } from '../../client/Output';
import { poll } from '../poll/poll';
import { reply } from '../reply/reply';
import { buildAgentInput, type BridgeEvent } from './buildAgentInput';
import { runAgent } from './runAgent';

interface BridgeOptions {
  cwd: string;
  command: string[];
  takeover?: boolean;
  out: Output;
  signal?: AbortSignal;
}

const USAGE = 'Indica el comando del agente: pickprompt bridge -- <comando> [argumentos]';

const statusOf = (ok: boolean, template: string, output: string) => {
  if (!ok) return 'error';
  if (output.startsWith('```question')) return 'question';
  return template === 'ask' ? 'answer' : 'done';
};

export const bridge = async ({ cwd, command, takeover, out, signal }: BridgeOptions) => {
  if (!command.length) throw new CliError(USAGE);

  const attend = async (line: string) => {
    const { type, code, ...event } = JSON.parse(line);
    if (type === 'error') return out(`El puente no puede escuchar: ${code}`);
    const { id, template } = event as BridgeEvent;
    out(`Pedido ${id}: ejecutando ${command[0]}`);
    const { ok, output } = await runAgent({ command, cwd, input: buildAgentInput(event as BridgeEvent), signal });
    const status = statusOf(ok, template, output);
    await reply(cwd, id, status, output || undefined).then(
      () => out(`Pedido ${id}: ${status}`),
      error => out(`Pedido ${id}: no se envió la respuesta (${error.message})`),
    );
  };

  let pending = Promise.resolve();
  const exitCode = await poll({
    cwd,
    takeover,
    signal,
    out: line => {
      pending = pending.then(() => attend(line));
    },
  });
  await pending;
  return exitCode;
};
