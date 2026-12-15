import { Notice } from '../../components/Notice';
import { serverStore } from '../../global-store/server/serverStore';
import { useStore } from '../../lib/store';

export const AgentNotice = () => {
  const down = useStore(serverStore, state => state.down);
  const connected = useStore(serverStore, state => state.agentConnected);
  if (down) return <Notice tone="error">Servidor apagado. Escribe /pickprompt live en Claude Code.</Notice>;
  if (connected !== false) return null;
  return <Notice tone="warning">Sin agente conectado</Notice>;
};
