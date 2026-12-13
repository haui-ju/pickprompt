import type { HistoryDetail, HistoryPageView } from '@pickprompt/common/historyView';
import type { TemplateSummary } from '@pickprompt/common/templateSummary';

import type { Connection } from '../../connection/Connection';

export interface HistoryQuery {
  types: string[];
  failed: boolean;
  text: string;
  offset: number;
}

export const PAGE_SIZE = 20;

const readJson = async <Value>(response: Response) => (response.ok ? ((await response.json()) as Value) : undefined);

export const historyApi = (connection: Connection) => ({
  page: async ({ types, failed, text, offset }: HistoryQuery) => {
    const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
    if (types.length) params.set('types', types.join(','));
    if (failed) params.set('failed', '1');
    if (text.trim()) params.set('q', text.trim());
    return readJson<HistoryPageView>(await connection.authorized(`/history?${params}`));
  },
  entry: async (id: string) => readJson<HistoryDetail>(await connection.authorized(`/history/${id}`)),
  templates: async () =>
    (await readJson<{ templates: TemplateSummary[] }>(await connection.authorized('/templates')))?.templates ?? [],
  rerun: async (id: string) => {
    const response = await connection.authorized(`/history/${id}/rerun`, { method: 'POST', body: '{}' });
    return response.ok ? undefined : ((await response.json()) as { code: string }).code;
  },
});

export type HistoryApi = ReturnType<typeof historyApi>;
