export interface Position {
  x: number;
  bottom: number;
}

export const POSITION_KEY = 'pp:at';

export const readPosition = (): Position | undefined =>
  localStorage[POSITION_KEY] && JSON.parse(localStorage[POSITION_KEY]);
