import { buttonCss } from '../components/Button';
import { variantCss } from '../components/common';
import { fieldCss } from '../components/Field';
import { iconCss } from '../components/Icon';
import { iconButtonCss } from '../components/IconButton';
import { logoCss } from '../components/Logo';
import { noticeCss } from '../components/Notice';
import { panelCss } from '../components/Panel';
import baseCss from '../theme/base.css';
import tokensCss from '../theme/tokens.css';
import { liveActivityCss } from './LiveActivity';
import layoutCss from './panel.css';

export const STYLES = [
  tokensCss,
  baseCss,
  variantCss,
  panelCss,
  buttonCss,
  iconButtonCss,
  iconCss,
  logoCss,
  noticeCss,
  fieldCss,
  liveActivityCss,
  layoutCss,
].join('');
