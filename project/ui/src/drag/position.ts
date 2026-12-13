export interface Position {
  x: number;
  bottom: number;
}

const KEY = 'pp:at';

const clamp = (min: number, value: string, size: string) => `clamp(${min}px,${value},${size} - ${min}px)`;

export const readPosition = (): Position | undefined => localStorage[KEY] && JSON.parse(localStorage[KEY]);

export const savePosition = (position: Position) => (localStorage[KEY] = JSON.stringify(position));

export const toStyle = (position: Position | undefined, width: number) => ({
  left: clamp(width / 2 + 8, position ? `${position.x}px` : '50%', '100vw'),
  bottom: clamp(8, `${position?.bottom ?? 22}px`, '100vh - 46px'),
});
