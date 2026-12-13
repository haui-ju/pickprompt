import { FAILED_STATES, type HistorySummary } from '@pickprompt/common/historyView';
import type { TemplateSummary } from '@pickprompt/common/templateSummary';

import { Badge } from '../../../components/Badge';
import { Button } from '../../../components/Button';
import { ListItem } from '../../../components/ListItem';
import { STATE_LABEL, STATE_TONE } from '../stateLabels';

export interface HistoryListProps {
  entries: HistorySummary[];
  templates: TemplateSummary[];
  onOpen: (id: string) => void;
  onRerun: (id: string) => void;
}

const nameOf = (templates: TemplateSummary[], key: string) => templates.find(item => item.key === key)?.name ?? key;

export const HistoryList = ({ entries, templates, onOpen, onRerun }: HistoryListProps) => (
  <div class="history-list">
    {entries.map(entry => (
      <div key={entry.id} class="history-row">
        <ListItem
          onClick={() => onOpen(entry.id)}
          detail={`${new Date(entry.createdAt).toLocaleString('es')} · ${entry.templates.map(key => nameOf(templates, key)).join(', ')}${entry.picks ? ` · ${entry.picks} picks` : ''}`}
          trailing={
            <Badge tone={STATE_TONE[entry.state] ?? 'neutral'}>{STATE_LABEL[entry.state] ?? entry.state}</Badge>
          }
        >
          <span class="history-prompt">{entry.prompt}</span>
        </ListItem>
        {FAILED_STATES.includes(entry.state) && (
          <Button aria-label={`Reejecutar: ${entry.prompt}`} onClick={() => onRerun(entry.id)}>
            Reejecutar
          </Button>
        )}
      </div>
    ))}
  </div>
);
