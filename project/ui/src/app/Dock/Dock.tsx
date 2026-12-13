import { useLayoutEffect, useRef, useState } from 'preact/hooks';

import { Button } from '../../components/Button';
import { Divider } from '../../components/Divider';
import { Icon } from '../../components/Icon';
import { IconAction } from '../../components/IconAction';
import { Kbd } from '../../components/Kbd';
import { Logo } from '../../components/Logo';
import { Tooltip } from '../../components/Tooltip';
import { readPosition, toStyle } from '../../drag/position';
import { startDrag } from '../../drag/startDrag';
import { AgentNotice } from '../AgentNotice';
import { DraftList } from '../DraftList';
import { OriginNotice } from '../OriginNotice';
import { QueueList } from '../QueueList';
import { dockStore } from '../store/dockStore';
import { session } from '../store/session';
import { pickStore } from '../store/pickStore';
import { useStore } from '../store/useStore';
import { ThemeButton } from '../ThemeButton';
import { DockStatus } from './DockStatus';

export const Dock = () => {
  const picking = useStore(pickStore, state => state.picking);
  const togglePick = useStore(pickStore, state => state.togglePick);
  const minimize = useStore(dockStore, state => state.minimize);
  const area = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => setWidth(area.current?.offsetWidth ?? 0), []);

  return (
    <div class="dock-area" ref={area} style={toStyle(readPosition(), width)}>
      <div class="dock-tray">
        <OriginNotice />
        <AgentNotice />
        <QueueList />
        <DraftList />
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
        <Button variant="ghost" active={picking} aria-label="Pick" onClick={togglePick}>
          <Logo />
          <span>Pick</span>
          <Kbd>Alt P</Kbd>
        </Button>
        <Divider orientation="vertical" />
        <DockStatus />
        <ThemeButton />
        <IconAction label="Historial" icon="history" onClick={() => void session.openHistory()} />
        <Tooltip text="Minimizar">
          <Button size="icon" variant="ghost" aria-label="Minimizar" onClick={minimize}>
            <Icon name="minimize" />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
};
