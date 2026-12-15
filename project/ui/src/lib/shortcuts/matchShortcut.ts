export const matchShortcut = ({ altKey, ctrlKey, shiftKey, metaKey, code }: KeyboardEvent, signature: string) =>
  `${+altKey}${+ctrlKey}${+shiftKey}${+metaKey}${code}` === signature;
