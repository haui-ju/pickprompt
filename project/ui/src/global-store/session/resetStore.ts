import type { StoreApi } from 'zustand/vanilla';

export const resetStore = <State>(store: StoreApi<State>) => store.setState(store.getInitialState(), true);
