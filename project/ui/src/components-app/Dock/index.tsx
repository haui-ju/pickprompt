import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { Button } from '../../components/Button';
import { Divider } from '../../components/Divider';
import { Icon } from '../../components/Icon';
import { IconAction } from '../../components/IconAction';
import { Kbd } from '../../components/Kbd';
import { Logo } from '../../components/Logo';
import { Tooltip } from '../../components/Tooltip';
import { readPosition, toStyle, startDrag } from '../../lib/drag';
import { AgentNotice } from '../AgentNotice';
import { OriginNotice } from '../OriginNotice';
import { PickTray } from '../PickTray';
import { QueueList } from '../QueueList';
import { dockStore } from '../../global-store/dock/dockStore';
import { draftStore } from '../../global-store/draft/draftStore';
import { serverStore } from '../../global-store/server/serverStore';
import { session } from '../../global-store/session/session';
import { pickStore } from '../../global-store/pick/pickStore';
import { useStore } from '../../lib/store';
import { ThemeButton } from '../ThemeButton';
import { DockStatus } from './DockStatus';
import dockCss from './Dock.css';
import { registerStyles } from '../../lib/styles';
import { togglePick } from '../../global-store/pick/togglePick';
import { toggleMulti } from '../../global-store/pick/toggleMulti';
import { toggleArea } from '../../global-store/pick/toggleArea';

registerStyles(dockCss);

export const Dock = () => {
  const picking = useStore(pickStore, state => state.picking);
  const multi = useStore(pickStore, state => state.multi);
  const areaMode = useStore(pickStore, state => state.area);
  const pinsHidden = useStore(draftStore, state => state.pinsHidden);
  const minimize = useStore(dockStore, state => state.minimize);
  const pickKey = useStore(serverStore, state => state.shortcuts.pick.name).replace('+', ' ');
  const paused = useStore(dockStore, state => state.paused);
  const togglePause = useStore(dockStore, state => state.togglePause);
  const area = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => setWidth(area.current?.offsetWidth ?? 0), []);

  return (
    <div class="dock-area" ref={area} style={toStyle(readPosition(), width)}>
      <div class="dock-tray">
        <OriginNotice />
        <AgentNotice />
        <QueueList />
        <PickTray />
      </div>
      <div class="surface dock">
        <button
          type="button"
          class="dock-grip"
          aria-label="Mover"
          onPointerDown={event => startDrag(event, area.current!)}
        >
          <Icon name="grip" />
        </button>
        <Button variant="ghost" active={picking && !multi && !areaMode} aria-label="Pick" onClick={togglePick}>
          <Logo />
          <span>Pick</span>
          <Kbd>{pickKey}</Kbd>
        </Button>
        <IconAction label="Multi-pick" icon="multi" on={multi} onClick={toggleMulti} />
        <IconAction label="Área" icon="area" on={areaMode} onClick={toggleArea} />
        <Divider orientation="vertical" />
        <IconAction
          label={paused ? 'Reanudar animaciones' : 'Pausar animaciones'}
          icon={paused ? 'play' : 'pause'}
          on={paused}
          onClick={togglePause}
        />
        <IconAction label="Historial" icon="history" onClick={() => void session.openHistory()} />
        <IconAction label="Atajos" icon="keys" onClick={() => void session.openShortcuts?.()} />
        {multi && (
          <IconAction
            label={pinsHidden ? 'Mostrar pines' : 'Ocultar pines'}
            icon={pinsHidden ? 'eyeOff' : 'eye'}
            onClick={() => draftStore.setState({ pinsHidden: !pinsHidden })}
          />
        )}
        <ThemeButton />
        <Divider orientation="vertical" />
        <DockStatus />
        <Tooltip text="Minimizar">
          <Button size="icon" variant="ghost" aria-label="Minimizar" onClick={minimize}>
            <Icon name="minimize" />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
};
