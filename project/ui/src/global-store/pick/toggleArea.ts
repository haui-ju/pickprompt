import { beginArea } from './beginArea';
import { pickStore } from './pickStore';
import { restartPick } from './restartPick';

export const toggleArea = () => restartPick(pickStore.getState().area, beginArea);
