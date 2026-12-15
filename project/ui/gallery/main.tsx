import { render } from 'preact';

import { adoptStyles, registerStyles } from '../src/lib/styles';
import baseCss from '../src/theme/base.css';
import tokensCss from '../src/theme/tokens.css';
import { Gallery } from './Gallery';
import galleryCss from './gallery.css';

registerStyles(galleryCss);

const styled = document.createElement('div').attachShadow({ mode: 'open' });
adoptStyles(styled, [tokensCss, baseCss]);

for (const theme of ['light', 'dark']) {
  const host = document.createElement('div');
  host.dataset.theme = theme;
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.adoptedStyleSheets = styled.adoptedStyleSheets;
  const root = document.createElement('div');
  shadow.append(root);
  document.body.append(host);
  render(<Gallery />, root);
}
