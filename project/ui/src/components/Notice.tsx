import type { ComponentChildren } from 'preact';

import { Icon } from './Icon';

export const Notice = ({ tone, children }: { tone: 'warn' | 'error'; children: ComponentChildren }) => (
  <div class={`notice ${tone}`} role="status">
    <Icon name="alert" />
    <span>{children}</span>
  </div>
);
