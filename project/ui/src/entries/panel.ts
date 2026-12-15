import { render, h } from 'preact';

import { App } from '../components-app/App';
import type { BusMessage } from '../global-store/bus/BusMessage';
import { dockStore } from '../global-store/dock/dockStore';
import { serverStore } from '../global-store/server/serverStore';
import { loadBundle, type Bridge } from '../lib/bridge';
import { Connection } from '../lib/connection';
import { isolateFromPage, keepOnTop } from '../lib/isolation';
import { adoptStyles } from '../lib/styles';
import baseCss from '../theme/base.css';
import tokensCss from '../theme/tokens.css';

const start = (bridge: Bridge) => {
  const handlers = new Set<(message: BusMessage) => void>();
  const emit = (message: BusMessage) => handlers.forEach(handler => handler(message));

  const host = document.createElement('div');
  host.setAttribute('data-pickprompt', '');
  const shadow = host.attachShadow({ mode: 'open' });
  adoptStyles(shadow, [tokensCss, baseCss]);
  const themeSheet = new CSSStyleSheet();
  const applyThemeCss = (css: string) => {
    themeSheet.replaceSync(css);
    if (!shadow.adoptedStyleSheets.includes(themeSheet))
      shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, themeSheet];
  };
  const root = document.createElement('div');
  shadow.append(root);
  document.body.append(host);
  keepOnTop(host);
  isolateFromPage(host);

  const connection = new Connection({
    baseUrl: bridge.url,
    onMessage: emit,
    onReconnected: () => emit({ type: 'reconnected' }),
    onTheme: theme => emit({ type: 'theme', theme }),
    onShortcuts: shortcuts => emit({ type: 'shortcuts', shortcuts }),
    onThemeCss: applyThemeCss,
    onRejected: origin => emit({ type: 'rejected', origin }),
    onServer: up => emit({ type: 'server', up }),
  });

  render(
    h(App, {
      host,
      connection,
      minimize: bridge.minimize,
      capture: element => loadBundle(bridge, 'capture').then(capture => capture(element)),
      readSelection: (start, end) =>
        loadBundle(bridge, 'selection')
          .then(({ readText }) => readText(document, start, end))
          .catch(() => undefined),
      logs: () => bridge.logs,
      setPickKey: signature => {
        bridge.key = signature;
      },
      openShortcuts: () =>
        loadBundle(bridge, 'dialogs')
          .then(dialogs =>
            dialogs.shortcuts(connection, serverStore.getState().shortcuts, shortcuts =>
              emit({ type: 'shortcuts', shortcuts }),
            ),
          )
          .catch(() => undefined),
      copyMarkdown: context =>
        loadBundle(bridge, 'markdown')
          .then(copy => copy(context))
          .catch(() => undefined),
      togglePause: () =>
        loadBundle(bridge, 'pause')
          .then(toggle => toggle())
          .catch(() => undefined),
      drawArea: handlers =>
        loadBundle(bridge, 'selection')
          .then(({ startArea }) => startArea(document, host, handlers))
          .catch(() => undefined),
      openHistory: () =>
        loadBundle(bridge, 'dialogs')
          .then(dialogs => dialogs.history(connection))
          .catch(() => undefined),
      preview: attachment =>
        loadBundle(bridge, 'dialogs')
          .then(dialogs => dialogs.preview(attachment))
          .catch(() => undefined),
      subscribe: handler => {
        handlers.add(handler);
        return () => handlers.delete(handler);
      },
    }),
    root,
  );

  bridge.panel = {
    open: pick => dockStore.getState().show(pick),
    toggle: () => dockStore.getState().toggle(),
  };
  if (bridge.pick) dockStore.getState().show(true);
  void connection.start();
};

if (window.__pp && !window.__pp.panel) start(window.__pp);
