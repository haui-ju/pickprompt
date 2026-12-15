import { sharedStyles } from './sharedStyles';

/** Notes the CSS of a component so the next `adoptStyles` adds it once, however many bundles import the component. */
export const registerStyles = (css: string) => {
  if (!css || sharedStyles.known.has(css)) return;
  sharedStyles.known.add(css);
  sharedStyles.pending.push(css);
};
