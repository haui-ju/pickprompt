import { h, render } from 'preact';

import { session } from '../app/store/session';
import { STYLES } from '../app/styles';
import { emptyStateCss } from '../components/EmptyState';
import { modalCss } from '../components/Modal';
import { multiSelectCss } from '../components/MultiSelect';
import { textInputCss } from '../components/TextInput';
import type { Connection } from '../connection/Connection';
import { HistoryDialog, historyDialogCss } from './HistoryDialog';
import { historyApi } from './historyApi';

const open = (connection: Connection) => {
  Object.assign(session, { connection });
  const host = document.createElement('div');
  host.setAttribute('data-pickprompt-history', '');
  const theme = document.querySelector('[data-pickprompt]')?.getAttribute('data-theme');
  if (theme) host.setAttribute('data-theme', theme);
  const shadow = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync([STYLES, modalCss, multiSelectCss, textInputCss, emptyStateCss, historyDialogCss].join(''));
  shadow.adoptedStyleSheets = [sheet];
  const root = document.createElement('div');
  shadow.append(root);
  document.body.append(host);
  const close = () => {
    render(null, root);
    host.remove();
  };
  render(h(HistoryDialog, { api: historyApi(connection), onClose: close }), root);
};

window.__pp!.history = open;
