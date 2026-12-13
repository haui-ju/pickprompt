import { useLayoutEffect, useState } from 'preact/hooks';

import { Button } from '../../components/Button';
import { useDismiss } from '../../components/common';
import { Icon } from '../../components/Icon';
import { templateStore } from '../store/templateStore';
import { useStore } from '../store/useStore';

const BOTTOM_SPACE = 90;

export interface TypePickerProps {
  chosen?: string;
  onChoose: (key: string) => void;
}

export const TypePicker = ({ chosen, onChoose }: TypePickerProps) => {
  const templates = useStore(templateStore, state => state.templates);
  const selected = templates.find(item => item.key === chosen) ?? templates.find(item => item.default);
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(false);
  const box = useDismiss(open, () => setOpen(false));

  useLayoutEffect(() => {
    if (!open || !box.current) return;
    const anchor = box.current.offsetParent?.getBoundingClientRect().bottom ?? 0;
    setAbove(anchor + box.current.offsetHeight > window.innerHeight - BOTTOM_SPACE);
    box.current.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
  }, [open, templates]);

  const toggle = () => {
    if (!open) void templateStore.getState().load();
    setOpen(!open);
  };

  const choose = (key: string) => {
    setOpen(false);
    onChoose(key);
  };

  if (!selected) return <span class="type-picker" />;

  return (
    <div class="type-picker">
      <Button variant="ghost" aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
        {selected.name}
        <Icon name="chevron" />
      </Button>
      {open && (
        <div
          class={`surface type-grid ${above ? 'type-grid-above' : ''}`}
          role="menu"
          aria-label="Tipo de pedido"
          tabIndex={-1}
          ref={box}
        >
          {templates.map(({ key, name, icon }) => (
            <button
              key={key}
              type="button"
              class="type-tile"
              role="menuitemradio"
              aria-checked={key === selected.key}
              onClick={() => choose(key)}
            >
              <Icon name={icon} />
              {name}
            </button>
          ))}
          <div class="type-tile type-add" title="Un .md en .pickprompt/templates/">
            <Icon name="plus" />
            Tu tipo
          </div>
        </div>
      )}
    </div>
  );
};
