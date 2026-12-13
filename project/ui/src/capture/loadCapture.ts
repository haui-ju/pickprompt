import type { Bridge } from '../loader/Bridge';

export const loadCapture = (bridge: Bridge) =>
  new Promise<NonNullable<Bridge['capture']>>((resolve, reject) => {
    if (bridge.capture) return resolve(bridge.capture);
    const script = document.createElement('script');
    script.src = `${bridge.url}/capture.js`;
    script.onload = () => (bridge.capture ? resolve(bridge.capture) : reject(new Error('capture')));
    script.onerror = () => reject(new Error('capture'));
    document.head.append(script);
  });
