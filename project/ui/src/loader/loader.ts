import { readPosition, toStyle } from '../drag/position';
import { startDrag } from '../drag/startDrag';
import { LOGO_MARKUP } from '../icons/logoMarkup';
import { stopAtHost } from '../isolation/stopAtHost';
import { isInOwnDialog } from '../shortcuts/isInOwnDialog';
import { matchShortcut } from '../shortcuts/matchShortcut';
import type { Bridge } from './Bridge';
import { captureConsole } from './captureConsole';

const MINIMIZED_KEY = 'pp:off';
const STYLE =
  'translate:-50%;top:auto;margin:0;width:46px;height:46px;border:0;border-radius:50%;cursor:grab;touch-action:none;background:light-dark(#fff,#1a1a1a);box-shadow:0 2px 9px #0004';

const url = new URL((document.currentScript as HTMLScriptElement).src).origin;
const host = document.createElement('div');
const shadow = host.attachShadow({ mode: 'open' });
const button = document.createElement('button');
button.innerHTML = LOGO_MARKUP.replace('<svg', '<svg width=30 height=30');
button.title = 'pickprompt';
button.popover = 'manual';
button.style.cssText = STYLE;

const show = () => {
  const theme = localStorage['pp:theme'];
  button.style.colorScheme = theme == 'light' || theme == 'dark' ? theme : 'light dark';
  Object.assign(button.style, toStyle(readPosition(), 46));
  shadow.append(button);
  button.showPopover?.();
};

const activate = (pick: boolean) => {
  button.remove();
  delete sessionStorage[MINIMIZED_KEY];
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
  logo: LOGO_MARKUP,
  logs: [],
  minimize: () => {
    sessionStorage[MINIMIZED_KEY] = 1;
    show();
  },
});

captureConsole(console, bridge.logs);
button.onpointerdown = event => startDrag(event, button);
button.ondblclick = () => activate(true);
addEventListener(
  'keydown',
  event => {
    if (!matchShortcut(event, bridge.key) || isInOwnDialog(event)) return;
    event.preventDefault();
    if (!button.isConnected && bridge.panel) return bridge.panel.toggle();
    activate(true);
  },
  true,
);

stopAtHost(host, ['pointerdown', 'mousedown', 'click']);
document.body.append(host);
if (sessionStorage[MINIMIZED_KEY]) show();
else activate(false);
