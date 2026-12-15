import type { Theme } from '@pickprompt/common/theme';

import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Tooltip } from '../../components/Tooltip';
import { serverStore } from '../../global-store/server/serverStore';
import { useStore } from '../../lib/store';

const THEME_OPTIONS = {
  system: { next: 'light', icon: 'monitor', label: 'Tema: sistema' },
  light: { next: 'dark', icon: 'sun', label: 'Tema: claro' },
  dark: { next: 'system', icon: 'moon', label: 'Tema: oscuro' },
} as const satisfies Record<Theme, { next: Theme; icon: string; label: string }>;

export const ThemeButton = () => {
  const theme = useStore(serverStore, state => state.theme);
  const choose = useStore(serverStore, state => state.chooseTheme);
  const { next, icon, label } = THEME_OPTIONS[theme];

  return (
    <Tooltip text={label}>
      <Button size="icon" variant="ghost" aria-label={label} onClick={() => choose(next)}>
        <Icon name={icon} />
      </Button>
    </Tooltip>
  );
};
