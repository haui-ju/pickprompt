export const COMPONENT_STYLES = `
.panel { position: fixed; right: 16px; bottom: 16px; z-index: 2147483647; width: 300px; padding: 12px; box-sizing: border-box;
  display: flex; flex-direction: column; gap: 8px; border-radius: 16px; background: var(--pp-surface); color: var(--pp-text);
  border: 1px solid var(--pp-border); box-shadow: var(--pp-shadow);
  font: 13px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; animation: enter .22s cubic-bezier(.2,.9,.3,1.2); }
@keyframes enter { from { opacity: 0; transform: translateY(6px) scale(.97); } }
.panel * { box-sizing: border-box; }
button { font: inherit; color: inherit; cursor: pointer; }
.button { display: flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px 0 8px; border-radius: 9px;
  border: 1px solid var(--pp-border); background: transparent; white-space: nowrap; transition: background .18s, border-color .18s; }
.button:hover { background: var(--pp-raised); }
.button.active { border-color: var(--pp-accent); background: var(--pp-soft); }
.icon-button { position: relative; flex: none; display: grid; place-items: center; width: 32px; height: 32px; border: 0;
  border-radius: 9px; background: var(--pp-grad); color: var(--pp-on-grad); box-shadow: 0 4px 16px var(--pp-glow); }
.icon-button:disabled { opacity: .35; cursor: default; box-shadow: none; }
.icon-button:hover:not(:disabled)::after { content: attr(data-tip); position: absolute; bottom: 38px; right: 0; white-space: nowrap;
  background: var(--pp-raised); color: var(--pp-text); border: 1px solid var(--pp-border); border-radius: 7px; padding: 2px 8px; font-size: 12px; }
.icon { width: 16px; height: 16px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.logo-box { display: flex; }
.logo { width: 22px; height: 22px; }
.notice { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 10px; background: var(--pp-raised); }
.notice.warn { color: var(--pp-warn); }
.notice.error { color: var(--pp-error); }
.field { display: block; width: 100%; resize: none; padding: 7px 10px; line-height: 20px; max-height: 128px; border-radius: 10px;
  border: 1px solid var(--pp-border); background: var(--pp-raised); color: inherit; font: inherit; outline: 0; scrollbar-width: thin; }
.field:focus { border-color: var(--pp-accent); box-shadow: 0 0 0 3px var(--pp-soft); }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
`;
