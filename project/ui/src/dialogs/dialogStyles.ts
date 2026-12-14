import { checkboxCss } from '../components/Checkbox';
import { emptyStateCss } from '../components/EmptyState';
import { modalCss } from '../components/Modal';
import { multiSelectCss } from '../components/MultiSelect';
import { popoverCss } from '../components/Popover';
import { textInputCss } from '../components/TextInput';
import { historyDialogCss } from './history/HistoryDialog';
import { imagePreviewCss } from './preview/ImagePreview';
import { shortcutsDialogCss } from './shortcuts/ShortcutsDialog';

export const DIALOG_STYLES = [
  modalCss,
  popoverCss,
  checkboxCss,
  multiSelectCss,
  textInputCss,
  emptyStateCss,
  historyDialogCss,
  imagePreviewCss,
  shortcutsDialogCss,
].join('');
