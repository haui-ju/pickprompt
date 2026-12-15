import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';

import { Button } from '../Button';
import { useDismiss, type Tone, type Variant } from '../common';
import popoverCss from './Popover.css';
import { registerStyles } from '../../lib/styles';

registerStyles(popoverCss);

interface PopoverProps {
  label: string;
  trigger: ComponentChildren;
  children: ComponentChildren;
  position?: 'top' | 'bottom';
  variant?: Variant;
  tone?: Tone;
}

export const Popover = ({ label, trigger, children, position = 'bottom', variant, tone }: PopoverProps) => {
  const [open, setOpen] = useState(false);
  const box = useDismiss(open, () => setOpen(false));
  return (
    <div class="popover" ref={box}>
      <Button
        variant={variant}
        tone={tone}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(current => !current)}
      >
        {trigger}
      </Button>
      {open && (
        <div class={`surface popover-box popover-${position}`} role="dialog" aria-label={label}>
          {children}
        </div>
      )}
    </div>
  );
};
