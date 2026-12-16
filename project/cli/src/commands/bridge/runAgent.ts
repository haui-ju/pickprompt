import { spawn } from 'node:child_process';

interface AgentRun {
  command: string[];
  cwd: string;
  input: string;
  signal?: AbortSignal;
}

export const runAgent = ({ command: [program, ...args], cwd, input, signal }: AgentRun) =>
  new Promise<{ ok: boolean; output: string }>(resolve => {
    const child = spawn(program, args, { cwd, signal, stdio: ['pipe', 'pipe', 'pipe'] });
    const out: Buffer[] = [];
    const errors: Buffer[] = [];
    child.stdout.on('data', chunk => out.push(chunk));
    child.stderr.on('data', chunk => errors.push(chunk));
    child.stdin.on('error', () => undefined);
    child.on('error', error => resolve({ ok: false, output: `No pude ejecutar ${program}: ${error.message}` }));
    child.on('close', code => {
      const output = Buffer.concat(out).toString('utf8').trim();
      const failure = Buffer.concat(errors).toString('utf8').trim().split('\n').at(-1);
      if (code === 0) return resolve({ ok: true, output });
      resolve({ ok: false, output: output || failure || `${program} terminó con código ${code}` });
    });
    child.stdin.end(input);
  });
