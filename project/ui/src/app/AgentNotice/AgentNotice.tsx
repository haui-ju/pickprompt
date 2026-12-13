import { Notice } from '../../components/Notice';
import { serverStore } from '../store/serverStore';
import { useStore } from '../store/useStore';

export const AgentNotice = () => {
  const down = useStore(serverStore, state => state.down);
  const connected = useStore(serverStore, state => state.agentConnected);
  if (down) return <Notice tone="error">Servidor apagado. Escribe /pickprompt live en Claude Code.</Notice>;
  if (connected !== false) return null;
  return <Notice tone="warning">Sin agente conectado</Notice>;
};
