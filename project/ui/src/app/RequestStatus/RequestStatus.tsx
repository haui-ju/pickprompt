import { LiveActivity } from '../LiveActivity';
import { requestStore } from '../store/requestStore';
import { useStore } from '../store/useStore';

export const RequestStatus = () => {
  const live = useStore(requestStore, state => state.live);
  const result = useStore(requestStore, state => state.result);

  return (
    <>
      {live && <LiveActivity live={live} />}
      {result && <div class={`status ${result.status}`}>{result.message}</div>}
    </>
  );
};
