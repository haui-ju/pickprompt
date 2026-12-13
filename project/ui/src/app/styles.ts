import { buttonCss } from '../components/Button';
import { controlCss, surfaceCss, variantCss } from '../components/common';
import { fieldCss } from '../components/Field';
import { highlightCss } from '../components/Highlight';
import { iconCss } from '../components/Icon';
import { logoCss } from '../components/Logo';
import { noticeCss } from '../components/Notice';
import { panelCss } from '../components/Panel';
import { tooltipCss } from '../components/Tooltip';
import baseCss from '../theme/base.css';
import tokensCss from '../theme/tokens.css';
import { liveActivityCss } from './LiveActivity';
import layoutCss from './panel.css';

export const STYLES = [
  tokensCss,
  baseCss,
  variantCss,
  surfaceCss,
  controlCss,
  panelCss,
  buttonCss,
  tooltipCss,
  iconCss,
  logoCss,
  noticeCss,
  fieldCss,
  highlightCss,
  liveActivityCss,
  layoutCss,
].join('');
