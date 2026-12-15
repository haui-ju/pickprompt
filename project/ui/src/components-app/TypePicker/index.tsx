import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { Button } from '../../components/Button';
import { useDismiss } from '../../components/common';
import { Icon } from '../../components/Icon';
import { templateStore } from '../../global-store/template/templateStore';
import { useStore } from '../../lib/store';
import typePickerCss from './TypePicker.css';
import { registerStyles } from '../../lib/styles';

registerStyles(typePickerCss);

const BOTTOM_SPACE = 90;
const GAP = 8;

interface TypePickerProps {
  chosen?: string;
  onChoose: (key: string) => void;
}

export const TypePicker = ({ chosen, onChoose }: TypePickerProps) => {
  const templates = useStore(templateStore, state => state.templates);
  const selected = templates.find(item => item.key === chosen) ?? templates.find(item => item.default);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<{ top?: string; bottom?: string; right?: string }>({});
  const anchor = useRef<HTMLDivElement>(null);
  const box = useDismiss(open, () => setOpen(false));

  useLayoutEffect(() => {
    if (!open || !box.current || !anchor.current) return;
    const rect = anchor.current.getBoundingClientRect();
    const above = rect.bottom + GAP + box.current.offsetHeight > window.innerHeight - BOTTOM_SPACE;
    const vertical = above ? { bottom: `${window.innerHeight - rect.top + GAP}px` } : { top: `${rect.bottom + GAP}px` };
    setPlace({ ...vertical, right: `${window.innerWidth - rect.right}px` });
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
    <div class="type-picker" ref={anchor}>
      <Button variant="ghost" aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
        {selected.name}
        <Icon name="chevron" />
      </Button>
      {open && (
        <div class="surface type-grid" style={place} role="menu" aria-label="Tipo de pedido" tabIndex={-1} ref={box}>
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
