import { CliError } from '../client/CliError';
import type { InstallTarget } from '../project/InstallTarget';
import type { DevCondition } from './DevCondition';

const UNKNOWN = {
  form: 'jsx-body',
  env: 'process.env',
  condition: 'process.env.NODE_ENV === "development"',
} as const;

const conditionOf = ({ name, env, condition }: Partial<InstallTarget>, custom?: DevCondition) => {
  if (!custom) return condition;
  if (!env) throw new CliError(`${name} no admite una condición propia: ejecuta init sin --env`);
  return `${env}.${custom.name} === ${JSON.stringify(custom.value)}`;
};

export const buildSnippet = (target: InstallTarget | undefined, port: number, custom?: DevCondition) => {
  const options: Partial<InstallTarget> = target ?? UNKNOWN;
  const { form, scriptAttributes = '' } = options;
  const condition = conditionOf(options, custom);
  const src = `http://localhost:${port}/overlay.js`;
  if (form === 'jsx-body') return `{${condition} && <script ${scriptAttributes}async src="${src}" />}`;
  const line = `if (${condition}) document.head.append(Object.assign(document.createElement('script'), { async: true, src: '${src}' }));`;
  return form === 'html' ? `<script>${line}</script>` : line;
};
