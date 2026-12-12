export const STYLES = `
:host { all: initial; }
.panel { position: fixed; right: 16px; bottom: 16px; z-index: 2147483647; width: 280px; padding: 12px; box-sizing: border-box;
  font: 13px/1.4 system-ui, sans-serif; color: #1a1a1a; background: #fff; border: 1px solid #c9c9c9; border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0,0,0,.18); display: flex; flex-direction: column; gap: 8px; }
.row { display: flex; gap: 8px; align-items: center; }
button { font: inherit; padding: 6px 10px; border: 1px solid #888; border-radius: 6px; background: #f3f3f3; cursor: pointer; }
button.active { background: #1a1a1a; color: #fff; }
button:disabled { opacity: .5; cursor: default; }
textarea { font: inherit; width: 100%; box-sizing: border-box; min-height: 56px; resize: vertical; }
.target { font-family: ui-monospace, monospace; font-size: 12px; word-break: break-all; color: #444; }
.warning { color: #8a4b00; background: #fff3d6; padding: 4px 8px; border-radius: 6px; }
.live { border-top: 1px solid #c9c9c9; padding-top: 6px; font-size: 12px; }
.live ul { list-style: none; margin: 4px 0; padding: 0; color: #555; font-family: ui-monospace, monospace; }
.status { white-space: pre-wrap; overflow-wrap: anywhere; max-height: 50vh; overflow-y: auto; scrollbar-width: thin; scrollbar-gutter: stable; }
.status.done, .status.answer { color: #0a6b2c; }
.status.error { color: #b00020; }
.mark { position: fixed; z-index: 2147483646; pointer-events: none; box-sizing: border-box; border: 3px solid; border-radius: 4px; }
.mark.done, .mark.answer { border-color: #1fa84f; background: rgba(31,168,79,.15); }
.mark.error { border-color: #d93025; background: rgba(217,48,37,.15); }
`;
