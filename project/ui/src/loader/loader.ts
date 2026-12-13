import { readPosition, toStyle } from '../drag/position';
import { startDrag } from '../drag/startDrag';
import { LOGO_MARKUP } from '../icons/logoMarkup';
import { matchShortcut } from '../shortcuts/matchShortcut';
import type { Bridge } from './Bridge';

const OPEN_KEY = 'pp:on';
const STYLE =
  'position:fixed;translate:-50%;z-index:999999999;width:46px;height:46px;border:0;border-radius:50%;cursor:grab;touch-action:none;background:#fff;box-shadow:0 2px 9px #0004';

const url = new URL((document.currentScript as HTMLScriptElement).src).origin;
const host = document.createElement('div');
const shadow = host.attachShadow({ mode: 'open' });
const button = document.createElement('button');
button.innerHTML = LOGO_MARKUP.replace('<svg', '<svg width=30 height=30');
button.title = 'pickprompt';
button.style.cssText = STYLE;

const show = () => {
  Object.assign(button.style, toStyle(readPosition(), 46));
  shadow.append(button);
};

const activate = (pick: boolean) => {
  button.remove();
  sessionStorage[OPEN_KEY] = 1;
  if (bridge.panel) return bridge.panel.open(pick);
  bridge.pick = pick;
  const panel = document.createElement('script');
  panel.src = `${url}/app.js`;
  document.head.append(panel);
};

const bridge: Bridge = (window.__pp = {
  url,
  key: window.__ppKey ?? '1000KeyP',
  pick: false,
  minimize: () => {
    delete sessionStorage[OPEN_KEY];
    show();
  },
});

button.onpointerdown = event => startDrag(event, button);
button.ondblclick = () => activate(true);
addEventListener(
  'keydown',
  event => {
    if (!matchShortcut(event, bridge.key)) return;
    event.preventDefault();
    if (!button.isConnected && bridge.panel) return bridge.panel.toggle();
    activate(true);
  },
  true,
);

document.body.append(host);
if (sessionStorage[OPEN_KEY]) activate(false);
else show();
