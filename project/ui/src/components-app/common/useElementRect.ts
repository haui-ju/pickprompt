import { useEffect, useState } from 'preact/hooks';

import { rectOf, type Measurable } from '../../lib/geometry';

export const useElementRect = (element?: Measurable) => {
  const [, setFrame] = useState(0);

  useEffect(() => {
    if (!element) return;
    let pending = 0;
    const update = () => {
      pending ||= requestAnimationFrame(() => {
        pending = 0;
        setFrame(frame => frame + 1);
      });
    };
    window.addEventListener('scroll', update, { capture: true, passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(pending);
      window.removeEventListener('scroll', update, { capture: true });
      window.removeEventListener('resize', update);
    };
  }, [element]);

  return element?.isConnected ? rectOf(element) : undefined;
};
