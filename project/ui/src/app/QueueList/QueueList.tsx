import { Button } from '../../components/Button';
import { Tooltip } from '../../components/Tooltip';
import { requestStore, type SentRequest } from '../store/requestStore';
import { useStore } from '../store/useStore';

export const QueueList = () => {
  const requests = useStore(requestStore, state => state.requests);
  const { active, waiting } = useStore(requestStore, state => state.queue);
  const cancel = useStore(requestStore, state => state.cancel);
  const giveUp = useStore(requestStore, state => state.giveUp);
  const retry = useStore(requestStore, state => state.retry);

  const row = ({ id, question, interrupted }: SentRequest) => {
    const position = waiting.indexOf(id) + 1;
    if (interrupted) return { label: 'Interrumpido', question, action: 'Reintentar', run: () => retry(id) };
    if (position) {
      return { label: `En cola ${position} de ${waiting.length}`, question, action: 'Quitar', run: () => cancel(id) };
    }
  };

  const running = requests.find(request => request.id === active && !request.interrupted);

  return (
    <>
      {running && (
        <Tooltip text="Claude puede seguir trabajando">
          <Button variant="ghost" onClick={() => giveUp(running.id)}>
            Dejar de esperar
          </Button>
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
