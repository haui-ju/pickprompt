import type { PickedElement } from '@pickprompt/common/pickedElement';

export const chipLabel = ({ tag, selection }: PickedElement) => {
  if (selection?.kind === 'area') return `área ${selection.width}×${selection.height}`;
  return selection ? 'texto' : tag;
};
