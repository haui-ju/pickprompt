import { useEffect, useState } from 'preact/hooks';
import type { HistoryDetail, HistoryPageView } from '@pickprompt/common/historyView';
import type { TemplateSummary } from '@pickprompt/common/templateSummary';

import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { MultiSelect } from '../../components/MultiSelect';
import { Notice } from '../../components/Notice';
import { TextInput } from '../../components/TextInput';
import type { HistoryApi } from './historyApi';
import { HistoryDetailView } from './HistoryDetailView';
import { HistoryList } from './HistoryList';
import historyDialogCss from './HistoryDialog.css';
import { registerStyles } from '../../lib/styles';

registerStyles(historyDialogCss);

const FAILED = '__failed';
const SEARCH_DELAY_MS = 250;
const NOTICES: Record<string, string> = {
  agent_absent: 'Sin agente conectado: no se envió',
  not_rerunnable: 'Este pedido ya no se puede reejecutar',
};

export const HistoryDialog = ({ api, onClose }: { api: HistoryApi; onClose: () => void }) => {
  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [page, setPage] = useState<HistoryPageView>();
  const [detail, setDetail] = useState<HistoryDetail>();
  const [notice, setNotice] = useState<string>();

  const query = (offset: number) => ({
    types: selected.filter(item => item !== FAILED),
    failed: selected.includes(FAILED),
    text,
    offset,
  });

  useEffect(() => void api.templates().then(setTemplates), []);

  useEffect(() => {
    const timer = setTimeout(() => void api.page(query(0)).then(setPage), text ? SEARCH_DELAY_MS : 0);
    return () => clearTimeout(timer);
  }, [selected, text]);

  const more = async () => {
    const next = await api.page(query(page?.entries.length ?? 0));
    if (next && page) setPage({ total: next.total, entries: [...page.entries, ...next.entries] });
  };

  const rerun = async (id: string) => {
    const code = await api.rerun(id);
    setNotice(
      code ? (NOTICES[code] ?? 'No se pudo reejecutar') : 'Enviado a Claude: el resultado queda en el historial',
    );
  };

  const options = [
    ...templates.map(({ key, name }) => ({ value: key, label: name })),
    { value: FAILED, label: 'Fallidos' },
  ];

  return (
    <Modal open title="Historial" onClose={onClose}>
      {detail ? (
        <HistoryDetailView detail={detail} onBack={() => setDetail(undefined)} />
      ) : (
        <>
          <div class="history-filters">
            <MultiSelect label="Filtrar por tipo" options={options} selected={selected} onChange={setSelected}>
              Tipo{selected.length ? ` (${selected.length})` : ''}
            </MultiSelect>
            <TextInput label="Buscar" placeholder="Buscar en el historial" value={text} onChange={setText} />
          </div>
          {notice && <Notice tone="info">{notice}</Notice>}
          {page && !page.entries.length && <EmptyState>No hay pedidos en el historial.</EmptyState>}
          {page && (
            <HistoryList
              entries={page.entries}
              templates={templates}
              onOpen={id => void api.entry(id).then(setDetail)}
              onRerun={id => void rerun(id)}
            />
          )}
          {page && page.entries.length < page.total && <Button onClick={() => void more()}>Cargar más</Button>}
        </>
      )}
    </Modal>
  );
};
