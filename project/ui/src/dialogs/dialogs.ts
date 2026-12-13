import { openHistory } from './history/openHistory';
import { openPreview } from './preview/openPreview';

window.__pp!.dialogs = { history: openHistory, preview: openPreview };
