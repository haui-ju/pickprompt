import { useLayoutEffect, useState } from 'preact/hooks';
import type { StoreApi } from 'zustand/vanilla';

export const useStore = <State, Value>(store: StoreApi<State>, selector: (state: State) => Value) => {
  const [value, setValue] = useState(() => selector(store.getState()));

  useLayoutEffect(() => {
    const update = () => setValue(() => selector(store.getState()));
    update();
    return store.subscribe(update);
  }, [store]);

  return value;
};
