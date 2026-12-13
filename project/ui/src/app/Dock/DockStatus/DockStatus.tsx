import { Badge } from '../../../components/Badge';
import { StatusDot } from '../../../components/StatusDot';
import { requestStore } from '../../store/requestStore';
import { serverStore } from '../../store/serverStore';
import { useStore } from '../../store/useStore';

const STATES = {
  down: { tone: 'error', label: 'Apagado' },
  absent: { tone: 'warning', label: 'Sin agente' },
  ready: { tone: 'success', label: 'Claude' },
} as const;

export const DockStatus = () => {
  const down = useStore(serverStore, state => state.down);
  const connected = useStore(serverStore, state => state.agentConnected);
  const waiting = useStore(requestStore, state => state.queue.waiting.length);
  const state = (down && STATES.down) || (connected === false && STATES.absent) || STATES.ready;

  return (
    <span class="dock-status">
      <StatusDot tone={state.tone} label={state.label} />
      {state.label}
      {waiting > 0 && <Badge tone="brand">{waiting} en cola</Badge>}
    </span>
  );
};
