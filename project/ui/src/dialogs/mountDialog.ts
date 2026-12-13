import { render, type ComponentChild } from 'preact';

import { DIALOG_STYLES } from './dialogStyles';

export const mountDialog = (dialog: (close: () => void) => ComponentChild) => {
  const shadow = document.querySelector('[data-pickprompt]')!.shadowRoot!;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(DIALOG_STYLES);
  const root = document.createElement('div');
  shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, sheet];
  shadow.append(root);
  const close = () => {
    render(null, root);
    root.remove();
    shadow.adoptedStyleSheets = shadow.adoptedStyleSheets.filter(item => item !== sheet);
  };
  render(dialog(close), root);
};
