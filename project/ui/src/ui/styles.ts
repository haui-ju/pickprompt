import { COMPONENT_STYLES } from '../components/componentStyles';
import { TOKENS } from '../theme/tokens';

const PANEL_STYLES = `
.row { display: flex; gap: 8px; align-items: center; }
.row.compose { align-items: flex-end; }
.target { font: 11px/1.4 ui-monospace, monospace; word-break: break-all; color: var(--pp-muted); }
.live { border-top: 1px solid var(--pp-border); padding-top: 8px; font-size: 12px; }
.live ul { list-style: none; margin: 4px 0 0; padding: 0; color: var(--pp-muted); font: 12px/1.6 ui-monospace, monospace; }
.status { white-space: pre-wrap; overflow-wrap: anywhere; max-height: 50vh; overflow-y: auto; scrollbar-width: thin; scrollbar-gutter: stable; color: var(--pp-muted); }
.status.done, .status.answer { color: var(--pp-text); border-left: 3px solid var(--pp-ok); padding-left: 8px; }
.status.error, .status.failed { color: var(--pp-text); border-left: 3px solid var(--pp-error); padding-left: 8px; }
.mark { position: fixed; z-index: 2147483646; pointer-events: none; box-sizing: border-box; border: 2px solid; border-radius: 8px; }
.mark.done, .mark.answer { border-color: var(--pp-ok); background: rgba(34,197,94,.14); }
.mark.error { border-color: var(--pp-error); background: rgba(239,68,68,.14); }
`;

export const STYLES = [TOKENS, COMPONENT_STYLES, PANEL_STYLES].join('');
