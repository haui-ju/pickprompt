import { Notice } from '../../components/Notice';
import { serverStore } from '../store/serverStore';
import { useStore } from '../store/useStore';

export const AgentNotice = () => {
  const connected = useStore(serverStore, state => state.agentConnected);
  if (connected !== false) return null;
  return <Notice tone="warning">Sin agente conectado</Notice>;
};
