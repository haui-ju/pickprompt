import { sharedStyles } from './sharedStyles';

/** Adds to the shadow root one sheet with `first` followed by every registered CSS not adopted yet. */
export const adoptStyles = (shadow: ShadowRoot, first: string[] = []) => {
  const css = [...first, ...sharedStyles.pending].join('');
  sharedStyles.pending.length = 0;
  if (!css) return;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, sheet];
};
