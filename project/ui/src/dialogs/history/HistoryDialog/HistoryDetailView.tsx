import type { HistoryDetail } from '@pickprompt/common/historyView';

import { Badge } from '../../../components/Badge';
import { Button } from '../../../components/Button';
import { AnswerBlocks } from '../../../app/AnswerPanel/blocks/AnswerBlocks';
import { STATE_LABEL, STATE_TONE } from '../stateLabels';

export const HistoryDetailView = ({ detail, onBack }: { detail: HistoryDetail; onBack: () => void }) => (
  <div class="history-detail">
    <Button onClick={onBack}>← Volver</Button>
    {detail.picks && (
      <ol class="history-picks">
        {detail.picks.map(pick => (
          <li key={pick.index}>
            {pick.prompt}
            {pick.status && ` · ${STATE_LABEL[pick.status] ?? pick.status}`}
            {pick.message && ` — ${pick.message}`}
          </li>
        ))}
      </ol>
    )}
    {detail.exchanges.map(exchange => (
      <section key={exchange.id} class="history-exchange">
        <header>
          <strong>{exchange.prompt}</strong>
          <Badge tone={STATE_TONE[exchange.state] ?? 'neutral'}>{STATE_LABEL[exchange.state] ?? exchange.state}</Badge>
        </header>
        {exchange.blocks?.length ? <AnswerBlocks blocks={exchange.blocks} /> : <p>{exchange.message}</p>}
      </section>
    ))}
    {detail.attachments?.length ? (
      <ul class="history-attachments">
        {detail.attachments.map(item => (
          <li key={item.path}>
            {item.kind === 'image' ? 'Imagen' : 'Archivo'}: {item.path}
          </li>
        ))}
      </ul>
    ) : null}
  </div>
);
