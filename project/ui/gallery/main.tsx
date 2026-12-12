import { render } from 'preact';

import { Gallery } from './Gallery';
import { GALLERY_STYLES } from './styles';

const sheet = new CSSStyleSheet();
sheet.replaceSync(GALLERY_STYLES);

for (const theme of ['light', 'dark']) {
  const host = document.createElement('div');
  host.dataset.theme = theme;
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.adoptedStyleSheets = [sheet];
  const root = document.createElement('div');
  shadow.append(root);
  document.body.append(host);
  render(<Gallery />, root);
}
