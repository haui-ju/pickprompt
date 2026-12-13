import { Notice } from '../../components/Notice';
import { requestStore } from '../store/requestStore';
import { useStore } from '../store/useStore';

export const AgentNotice = () => {
  const connected = useStore(requestStore, state => state.agentConnected);
  if (connected !== false) return null;
  return <Notice tone="warning">Sin agente conectado</Notice>;
};
