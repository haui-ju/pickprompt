import { logStore } from '../store/logStore';
import { useStore } from '../store/useStore';

export const LogsRow = () => {
  const enabled = useStore(logStore, state => state.enabled);
  const prefix = useStore(logStore, state => state.prefix);
  if (!enabled) return null;
  return (
    <div class="logs-row">
      Logs · prefijo
      <input
        class="control logs-prefix"
        aria-label="Prefijo de logs"
        value={prefix}
        onInput={event => logStore.setState({ prefix: (event.target as HTMLInputElement).value })}
      />
      <small>solo cliente</small>
    </div>
  );
};
