import { render, type ComponentChild } from 'preact';

/** Mounts a view inside the panel's shadow root with its own styles; returns the function that removes it. */
export const mountInShadow = (css: string, view: (close: () => void) => ComponentChild) => {
  const shadow = document.querySelector('[data-pickprompt]')!.shadowRoot!;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  const root = document.createElement('div');
  shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, sheet];
  shadow.append(root);
  const close = () => {
    render(null, root);
    root.remove();
    shadow.adoptedStyleSheets = shadow.adoptedStyleSheets.filter(item => item !== sheet);
  };
  render(view(close), root);
  return close;
};
