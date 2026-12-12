import { useEffect, useState } from 'preact/hooks';

import type { Live } from './addActivity';

export const LiveActivity = ({ live }: { live: Live }) => {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (live.endedAt) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [live.endedAt]);

  const seconds = Math.max(0, Math.round(((live.endedAt ?? now) - live.startedAt) / 1000));
  const text = Object.keys(live.parts)
    .sort()
    .map(key => live.parts[key])
    .join('');

  return (
    <div class="live">
      <strong>{live.endedAt ? `Tardó ${seconds}s` : `Claude está trabajando ${seconds}s`}</strong>
      <ul>
        {live.steps.map(step => (
          <li>{step}</li>
        ))}
      </ul>
      {text && <pre>{text}</pre>}
    </div>
  );
};
