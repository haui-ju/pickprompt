import type { Bridge } from '../loader/Bridge';

type BundleKey = 'capture' | 'dialogs' | 'selection' | 'pause' | 'markdown';

export const loadBundle = <Key extends BundleKey>(bridge: Bridge, key: Key) =>
  new Promise<NonNullable<Bridge[Key]>>((resolve, reject) => {
    const loaded = bridge[key];
    if (loaded) return resolve(loaded as NonNullable<Bridge[Key]>);
    const script = document.createElement('script');
    script.src = `${bridge.url}/${key}.js`;
    script.onload = () => (bridge[key] ? resolve(bridge[key] as NonNullable<Bridge[Key]>) : reject(new Error(key)));
    script.onerror = () => reject(new Error(key));
    document.head.append(script);
  });
