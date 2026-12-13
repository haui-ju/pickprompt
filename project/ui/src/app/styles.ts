import { buttonCss } from '../components/Button';
import { cardCss } from '../components/Card';
import { chipCss } from '../components/Chip';
import { codeBlockCss } from '../components/CodeBlock';
import { collapsibleCss } from '../components/Collapsible';
import { controlCss, surfaceCss, variantCss } from '../components/common';
import { fieldCss } from '../components/Field';
import { highlightCss } from '../components/Highlight';
import { iconCss } from '../components/Icon';
import { listItemCss } from '../components/ListItem';
import { logoCss } from '../components/Logo';
import { noticeCss } from '../components/Notice';
import { panelCss } from '../components/Panel';
import { segmentedControlCss } from '../components/SegmentedControl';
import { tableCss } from '../components/Table';
import { tooltipCss } from '../components/Tooltip';
import baseCss from '../theme/base.css';
import tokensCss from '../theme/tokens.css';
import { answerPanelCss } from './AnswerPanel';
import { answerEntryCss } from './AnswerPanel/AnswerEntry';
import { answerFooterCss } from './AnswerPanel/AnswerFooter';
import { answerHeaderCss } from './AnswerPanel/AnswerHeader';
import { answerThreadCss } from './AnswerPanel/AnswerThread';
import { answerBlockViewCss } from './AnswerPanel/blocks/AnswerBlockView';
import { endpointBlockCss } from './AnswerPanel/blocks/EndpointBlock';
import { fileListCss } from './AnswerPanel/blocks/FileList';
import { composerCss } from './Composer';
import { liveActivityCss } from './LiveActivity';
import layoutCss from './panel.css';
import { pickBarCss } from './PickBar';
import { queueListCss } from './QueueList';
import { requestStatusCss } from './RequestStatus';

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
  segmentedControlCss,
  chipCss,
  cardCss,
  codeBlockCss,
  collapsibleCss,
  tableCss,
  listItemCss,
  answerPanelCss,
  answerBlockViewCss,
  endpointBlockCss,
  fileListCss,
  answerHeaderCss,
  answerThreadCss,
  answerEntryCss,
  answerFooterCss,
  layoutCss,
  pickBarCss,
  composerCss,
  requestStatusCss,
  queueListCss,
].join('');
