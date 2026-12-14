import { badgeCss } from '../components/Badge';
import { buttonCss } from '../components/Button';
import { cardCss } from '../components/Card';
import { chipCss } from '../components/Chip';
import { codeBlockCss } from '../components/CodeBlock';
import { collapsibleCss } from '../components/Collapsible';
import { controlCss, surfaceCss, variantCss } from '../components/common';
import { dividerCss } from '../components/Divider';
import { fieldCss } from '../components/Field';
import { highlightCss } from '../components/Highlight';
import { iconCss } from '../components/Icon';
import { kbdCss } from '../components/Kbd';
import { listItemCss } from '../components/ListItem';
import { logoCss } from '../components/Logo';
import { pinCss } from '../components/Pin';
import { noticeCss } from '../components/Notice';
import { statusDotCss } from '../components/StatusDot';
import { dragGripCss } from '../components/DragGrip';
import { switchCss } from '../components/Switch';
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
import { questionBlockCss } from './AnswerPanel/blocks/QuestionBlock';
import { attachmentsCss } from './Attachments';
import { logsRowCss } from './LogsRow';
import { composerCss } from './Composer';
import { dockCss } from './Dock';
import { dockStatusCss } from './Dock/DockStatus';
import { elementCardCss } from './ElementCard';
import { liveActivityCss } from './LiveActivity';
import { pickListCss } from './PickList';
import { pickOptionsCss } from './PickOptions';
import { pickTrayCss } from './PickTray';
import { pinMarksCss } from './PinMarks';
import { positionPickerCss } from './PositionPicker';
import { queueListCss } from './QueueList';
import { requestStatusCss } from './RequestStatus';
import { targetLabelCss } from './TargetLabel';
import { typePickerCss } from './TypePicker';

export const STYLES = [
  tokensCss,
  baseCss,
  variantCss,
  surfaceCss,
  controlCss,
  buttonCss,
  tooltipCss,
  iconCss,
  logoCss,
  noticeCss,
  fieldCss,
  highlightCss,
  liveActivityCss,
  chipCss,
  pinCss,
  cardCss,
  codeBlockCss,
  collapsibleCss,
  tableCss,
  listItemCss,
  answerPanelCss,
  answerBlockViewCss,
  endpointBlockCss,
  fileListCss,
  questionBlockCss,
  answerHeaderCss,
  answerThreadCss,
  answerEntryCss,
  answerFooterCss,
  composerCss,
  typePickerCss,
  positionPickerCss,
  requestStatusCss,
  badgeCss,
  dividerCss,
  kbdCss,
  statusDotCss,
  switchCss,
  dragGripCss,
  pickOptionsCss,
  dockCss,
  dockStatusCss,
  elementCardCss,
  queueListCss,
  targetLabelCss,
  pickTrayCss,
  pickListCss,
  pinMarksCss,
  attachmentsCss,
  logsRowCss,
].join('');
