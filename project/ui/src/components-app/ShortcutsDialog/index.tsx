import type { ShortcutKey, ShortcutsView } from '@pickprompt/common/shortcutKeys';
import { useState } from 'preact/hooks';

import { Button } from '../../components/Button';
import { Kbd } from '../../components/Kbd';
import { Modal } from '../../components/Modal';
import { shortcutName } from './shortcutName';
import shortcutsDialogCss from './ShortcutsDialog.css';
import { registerStyles } from '../../lib/styles';

registerStyles(shortcutsDialogCss);

interface ShortcutsApi {
  save: (changes: Partial<Record<ShortcutKey, string>>) => Promise<ShortcutsView>;
  reset: () => Promise<ShortcutsView>;
}

interface ShortcutsDialogProps {
  api: ShortcutsApi;
  initial: ShortcutsView;
  onChange: (shortcuts: ShortcutsView) => void;
  onClose: () => void;
}

const ROWS: Array<[ShortcutKey, string]> = [
  ['pick', 'Encender y apagar Pick'],
  ['through', 'Apartar lo que cubre (con Pick activo)'],
  ['area', 'Seleccionar área'],
  ['pause', 'Pausar animaciones'],
  ['markdown', 'Copiar como markdown'],
];
const FIXED = [
  ['Enviar', 'Enter'],
  ['Cancelar', 'Esc'],
];

const display = (name: string) => name.replaceAll('+', ' ');

export const ShortcutsDialog = ({ api, initial, onChange, onClose }: ShortcutsDialogProps) => {
  const [shortcuts, setShortcuts] = useState(initial);
  const [recording, setRecording] = useState<ShortcutKey>();
  const [problem, setProblem] = useState<{ key: ShortcutKey; message: string }>();

  const accept = (next: ShortcutsView) => {
    setShortcuts(next);
    onChange(next);
  };
  const record = (key: ShortcutKey, event: KeyboardEvent) => {
    const name = shortcutName(event);
    if (event.key === 'Escape' || !name) return;
    event.preventDefault();
    event.stopPropagation();
    setRecording(undefined);
    api.save({ [key]: name }).then(
      next => {
        setProblem(undefined);
        accept(next);
      },
      (error: Error) => setProblem({ key, message: error.message }),
    );
  };

  return (
    <Modal open title="Atajos" onClose={onClose}>
      <div class="shortcuts">
        {ROWS.map(([key, label]) => (
          <div class="shortcut-row" key={key}>
            {label}
            <button
              type="button"
              class={`shortcut-key ${recording === key ? 'recording' : ''}`}
              title="Clic para cambiar"
              onClick={() => setRecording(key)}
              onBlur={() => setRecording(undefined)}
              onKeyDown={event => recording === key && record(key, event)}
            >
              {recording === key ? 'Pulsa la combinación…' : <Kbd>{display(shortcuts[key].name)}</Kbd>}
            </button>
            {problem?.key === key && <small class="shortcut-problem">{problem.message}</small>}
          </div>
        ))}
        {FIXED.map(([label, keys]) => (
          <div class="shortcut-row" key={label}>
            {label}
            <Kbd>{keys}</Kbd>
          </div>
        ))}
        <p class="shortcuts-footer">
          Se guardan en .pickprompt/shortcuts.yaml ·{' '}
          <Button variant="ghost" onClick={() => void api.reset().then(accept)}>
            Restablecer
          </Button>
        </p>
      </div>
    </Modal>
  );
};
