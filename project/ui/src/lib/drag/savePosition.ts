import { POSITION_KEY, type Position } from './readPosition';

export const savePosition = (position: Position) => (localStorage[POSITION_KEY] = JSON.stringify(position));
