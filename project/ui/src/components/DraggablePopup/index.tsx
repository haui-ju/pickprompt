import type { ComponentChildren, CSSProperties, HTMLAttributes, RefObject } from 'preact';
import { useRef } from 'preact/hooks';

import { toPanelStyle, useDrag } from '../../lib/drag';
import { DragGrip } from '../DragGrip';

const EDGE = 8;

interface DraggablePopupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'style' | 'ref'> {
  children: ComponentChildren;
  open?: boolean;
  header?: ComponentChildren;
  style?: CSSProperties;
  maxHeight?: string;
  resetKey?: unknown;
  boxRef?: RefObject<HTMLDivElement | null>;
}

export const DraggablePopup = ({
  children,
  open = true,
  header,
  style,
  maxHeight,
  resetKey,
  boxRef,
  ...attributes
}: DraggablePopupProps) => {
  const ownRef = useRef<HTMLDivElement>(null);
  const box = boxRef ?? ownRef;
  const { position, handle } = useDrag(box, resetKey);

  if (!open) return null;

  const moved = position && {
    ...toPanelStyle(position),
    ...(maxHeight && { maxHeight: `min(${maxHeight}, calc(100vh - ${position.top + EDGE}px))` }),
  };
  const grip = <DragGrip {...handle} />;

  return (
    <div {...attributes} ref={box} style={{ ...style, ...moved }}>
      {header ? (
        <header>
          {grip}
          {header}
        </header>
      ) : (
        grip
      )}
      {children}
    </div>
  );
};
