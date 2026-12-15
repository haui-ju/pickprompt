import { Button } from '../../components/Button';
import { Tooltip } from '../../components/Tooltip';
import { useStore } from '../../lib/store';
import queueListCss from './QueueList.css';
import { registerStyles } from '../../lib/styles';
import { requestStore } from '../../global-store/request/requestStore';
import { cancelRequest } from '../../global-store/request/cancelRequest';
import { giveUpRequest } from '../../global-store/request/giveUpRequest';
import { retryRequest } from '../../global-store/request/retryRequest';
import type { SentRequest } from '../../global-store/request/SentRequest';

registerStyles(queueListCss);

export const QueueList = () => {
  const requests = useStore(requestStore, state => state.requests);
  const { active, waiting } = useStore(requestStore, state => state.queue);

  const row = ({ id, question, interrupted }: SentRequest) => {
    const position = waiting.indexOf(id) + 1;
    if (interrupted) return { label: 'Interrumpido', question, action: 'Reintentar', run: () => retryRequest(id) };
    if (position) {
      return {
        label: `En cola ${position} de ${waiting.length}`,
        question,
        action: 'Quitar',
        run: () => cancelRequest(id),
      };
    }
  };

  const running = requests.find(request => request.id === active && !request.interrupted);

  return (
    <>
      {running && (
        <Tooltip text="Claude puede seguir trabajando">
          <Button onClick={() => giveUpRequest(running.id)}>Dejar de esperar</Button>
        </Tooltip>
      )}
      {requests.map(request => {
        const item = row(request);
        if (!item) return null;
        return (
          <div key={request.id} class="queue-item">
            <span class="queue-text">
              <small>{item.label}</small>
              {item.question}
            </span>
            <Button onClick={item.run}>{item.action}</Button>
          </div>
        );
      })}
    </>
  );
};
