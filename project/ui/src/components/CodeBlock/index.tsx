import { useEffect, useState } from 'preact/hooks';

import { Button } from '../Button';
import { Card } from '../Card';
import { Icon } from '../Icon';
import codeBlockCss from './CodeBlock.css';
import { registerStyles } from '../../lib/styles';

registerStyles(codeBlockCss);

const COPY_LABEL = { idle: 'Copiar', copied: 'Copiado', failed: 'No se pudo copiar' } as const;

export const CodeBlock = ({ title, code }: { title: string; code: string }) => {
  const [state, setState] = useState<keyof typeof COPY_LABEL>('idle');

  useEffect(() => setState('idle'), [code]);

  const copy = () =>
    navigator.clipboard.writeText(code).then(
      () => setState('copied'),
      () => setState('failed'),
    );

  const header = (
    <div class="code-block-header">
      <span>{title}</span>
      <Button variant="ghost" onClick={copy}>
        <Icon name={state === 'copied' ? 'check' : 'copy'} />
        <span aria-live="polite">{COPY_LABEL[state]}</span>
      </Button>
    </div>
  );

  return (
    <div class="code-block">
      <Card header={header}>
        <pre>{code}</pre>
      </Card>
    </div>
  );
};
