import type { PickedElement } from '@pickprompt/common/pickedElement';

export const formatTarget = ({ tag, selector, source }: PickedElement) => {
  if (source?.file) return `<${tag}> ${[source.file, source.line].filter(Boolean).join(':')}`;
  if (source?.component) return `<${tag}> ${source.component} · ${selector}`;
  return `<${tag}> ${selector}`;
};
