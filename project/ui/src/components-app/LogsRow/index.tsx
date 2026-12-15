import { logStore } from '../../global-store/logs/logStore';
import { matchingLogs } from '../../global-store/logs/matchingLogs';
import { useStore } from '../../lib/store';
import logsRowCss from './LogsRow.css';
import { registerStyles } from '../../lib/styles';

registerStyles(logsRowCss);

export const LogsRow = () => {
  const enabled = useStore(logStore, state => state.enabled);
  const prefix = useStore(logStore, state => state.prefix);
  if (!enabled) return null;
  const count = matchingLogs(prefix).length;
  return (
    <div class="logs-row">
      Logs · prefijo
      <input
        class="control logs-prefix"
        aria-label="Prefijo de logs"
        value={prefix}
        onInput={event => logStore.setState({ prefix: (event.target as HTMLInputElement).value })}
      />
      <small>{count === 1 ? '1 mensaje' : `${count} mensajes`} · solo cliente</small>
    </div>
  );
};
