import { render, type ComponentChild } from 'preact';

import { adoptStyles } from '../../lib/styles';

/** Mounts a view inside the panel's shadow root, after adopting the styles its components registered; returns the function that removes it. */
export const mountInShadow = (view: (close: () => void) => ComponentChild) => {
  const shadow = document.querySelector('[data-pickprompt]')!.shadowRoot!;
  adoptStyles(shadow);
  const root = document.createElement('div');
  shadow.append(root);
  const close = () => {
    render(null, root);
    root.remove();
  };
  render(view(close), root);
  return close;
};
