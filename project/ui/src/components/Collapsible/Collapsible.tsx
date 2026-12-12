import type { ComponentChildren } from 'preact';

import { Icon } from '../Icon';

export interface CollapsibleProps {
  title: ComponentChildren;
  children: ComponentChildren;
  defaultOpen?: boolean;
}

export const Collapsible = ({ title, children, defaultOpen = false }: CollapsibleProps) => (
  <details class="collapsible" open={defaultOpen}>
    <summary>
      <Icon name="chevron" />
      {title}
    </summary>
    <div class="collapsible-body">{children}</div>
  </details>
);
