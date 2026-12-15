import type { Position } from './readPosition';

const clamp = (min: number, value: string, size: string) => `clamp(${min}px,${value},${size} - ${min}px)`;

export const toStyle = (position: Position | undefined, width: number) => ({
  left: clamp(width / 2 + 8, position ? `${position.x}px` : '50%', '100vw'),
  bottom: clamp(8, `${position?.bottom ?? 22}px`, '100vh - 46px'),
});
