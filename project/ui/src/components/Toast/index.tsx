import type { ComponentChildren } from 'preact';

import { Button } from '../Button';
import { VARIANTS, type Tone } from '../common';
import { Icon } from '../Icon';
import toastCss from './Toast.css';
import { registerStyles } from '../../lib/styles';

registerStyles(toastCss);

export interface ToastProps {
  title: string;
  children?: ComponentChildren;
  actions?: ComponentChildren;
  tone?: Tone;
  onClose?: () => void;
}

export const Toast = ({ title, children, actions, tone = 'info', onClose }: ToastProps) => (
  <div class={`surface toast ${VARIANTS.tone[tone].className}`} role="status">
    <header class="toast-header">
      <Icon name={VARIANTS.tone[tone].icon} />
      <strong>{title}</strong>
      {onClose && (
        <Button size="icon" variant="ghost" aria-label="Cerrar" onClick={onClose}>
          <Icon name="close" />
        </Button>
      )}
    </header>
    {children && <div class="toast-body">{children}</div>}
    {actions && <div class="toast-actions">{actions}</div>}
  </div>
);
