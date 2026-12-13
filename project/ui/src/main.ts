import { render, h } from 'preact';

import { Connection } from './connection/Connection';
import { App, type BusMessage } from './app/App';
import { STYLES } from './app/styles';

const script = document.currentScript ?? document.querySelector('script[src$="/overlay.js"]');
const baseUrl = new URL((script as HTMLScriptElement).src).origin;

const handlers = new Set<(message: BusMessage) => void>();
const emit = (message: BusMessage) => handlers.forEach(handler => handler(message));

const host = document.createElement('div');
host.setAttribute('data-pickprompt', '');
const shadow = host.attachShadow({ mode: 'open' });
const sheet = new CSSStyleSheet();
sheet.replaceSync(STYLES);
shadow.adoptedStyleSheets = [sheet];
const root = document.createElement('div');
shadow.append(root);
document.body.append(host);

const connection = new Connection({
  baseUrl,
  onMessage: emit,
  onReconnected: () => emit({ type: 'reconnected' }),
  onTheme: theme => emit({ type: 'theme', theme }),
  onRejected: origin => emit({ type: 'rejected', origin }),
  onServer: up => emit({ type: 'server', up }),
});

render(
  h(App, {
    host,
    connection,
    subscribe: handler => {
      handlers.add(handler);
      return () => handlers.delete(handler);
    },
  }),
  root,
);

void connection.start();
