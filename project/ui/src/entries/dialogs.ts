import { openHistory } from '../components-app/HistoryDialog/openHistory';
import { openPreview } from '../components-app/ImagePreview/openPreview';
import { openShortcuts } from '../components-app/ShortcutsDialog/openShortcuts';

window.__pp!.dialogs = { history: openHistory, preview: openPreview, shortcuts: openShortcuts };
