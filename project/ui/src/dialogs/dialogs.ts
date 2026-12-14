import { openHistory } from './history/openHistory';
import { openPreview } from './preview/openPreview';
import { openShortcuts } from './shortcuts/openShortcuts';

window.__pp!.dialogs = { history: openHistory, preview: openPreview, shortcuts: openShortcuts };
