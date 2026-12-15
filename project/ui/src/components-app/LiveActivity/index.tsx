import { useEffect, useState } from 'preact/hooks';

import type { Live } from '../../global-store/request/addActivity';
import liveActivityCss from './LiveActivity.css';
import { registerStyles } from '../../lib/styles';

registerStyles(liveActivityCss);

export const LiveActivity = ({ live }: { live: Live }) => {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (live.endedAt) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [live.endedAt]);

  const seconds = Math.max(0, Math.round(((live.endedAt ?? now) - live.startedAt) / 1000));
  const headline = live.endedAt ? `Tardó ${seconds}s` : `Claude está trabajando ${seconds}s`;
  return (
    <div class="live">
      {live.waiting ? (
        <div class="live-waiting" role="status">
          <strong>Esperando tu aprobación en el editor</strong>
          <span>{live.waiting}</span>
        </div>
      ) : (
        <strong>{headline}</strong>
      )}
      <ul>
        {live.steps.map(step => (
          <li>{step}</li>
        ))}
      </ul>
    </div>
  );
};
