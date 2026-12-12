import { badgeCss } from '../src/components/Badge';
import { buttonCss } from '../src/components/Button';
import { cardCss } from '../src/components/Card';
import { checkboxCss } from '../src/components/Checkbox';
import { chipCss } from '../src/components/Chip';
import { codeBlockCss } from '../src/components/CodeBlock';
import { collapsibleCss } from '../src/components/Collapsible';
import { controlCss, surfaceCss, variantCss } from '../src/components/common';
import { dividerCss } from '../src/components/Divider';
import { emptyStateCss } from '../src/components/EmptyState';
import { fieldCss } from '../src/components/Field';
import { highlightCss } from '../src/components/Highlight';
import { iconCss } from '../src/components/Icon';
import { kbdCss } from '../src/components/Kbd';
import { listItemCss } from '../src/components/ListItem';
import { logoCss } from '../src/components/Logo';
import { modalCss } from '../src/components/Modal';
import { multiSelectCss } from '../src/components/MultiSelect';
import { noticeCss } from '../src/components/Notice';
import { pinCss } from '../src/components/Pin';
import { popoverCss } from '../src/components/Popover';
import { segmentedControlCss } from '../src/components/SegmentedControl';
import { spinnerCss } from '../src/components/Spinner';
import { statusDotCss } from '../src/components/StatusDot';
import { tableCss } from '../src/components/Table';
import { textInputCss } from '../src/components/TextInput';
import { toastCss } from '../src/components/Toast';
import { tooltipCss } from '../src/components/Tooltip';
import baseCss from '../src/theme/base.css';
import tokensCss from '../src/theme/tokens.css';
import galleryCss from './gallery.css';

export const GALLERY_STYLES = [
  tokensCss,
  baseCss,
  variantCss,
  surfaceCss,
  controlCss,
  buttonCss,
  tooltipCss,
  iconCss,
  logoCss,
  segmentedControlCss,
  fieldCss,
  textInputCss,
  checkboxCss,
  popoverCss,
  multiSelectCss,
  cardCss,
  modalCss,
  collapsibleCss,
  noticeCss,
  toastCss,
  spinnerCss,
  highlightCss,
  chipCss,
  badgeCss,
  statusDotCss,
  pinCss,
  kbdCss,
  listItemCss,
  codeBlockCss,
  tableCss,
  emptyStateCss,
  dividerCss,
  galleryCss,
].join('');
