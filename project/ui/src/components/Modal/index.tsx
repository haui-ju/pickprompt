import type { ComponentChildren } from 'preact';

import { Button } from '../Button';
import { useDismiss } from '../common';
import { Icon } from '../Icon';
import modalCss from './Modal.css';
import { registerStyles } from '../../lib/styles';

registerStyles(modalCss);

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ComponentChildren;
}

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), textarea, select, summary, [href]';

export const Modal = ({ open, title, onClose, children }: ModalProps) => {
  const box = useDismiss(open, onClose);
  if (!open) return null;

  const keepFocusInside = (event: KeyboardEvent) => {
    if (event.key !== 'Tab' || !box.current) return;
    const items = [...box.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const root = box.current.getRootNode() as Document | ShadowRoot;
    const index = items.indexOf(root.activeElement as HTMLElement);
    const step = event.shiftKey ? -1 : 1;
    const start = index === -1 && event.shiftKey ? 0 : index;
    event.preventDefault();
    items.at((start + step) % items.length)?.focus();
  };

  return (
    <div class="scrim">
      <div
        class="surface modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={box}
        onKeyDown={keepFocusInside}
      >
        <header class="modal-header">
          <strong>{title}</strong>
          <Button size="icon" variant="ghost" aria-label="Cerrar" onClick={onClose}>
            <Icon name="close" />
          </Button>
        </header>
        <div class="modal-body">{children}</div>
      </div>
    </div>
  );
};
