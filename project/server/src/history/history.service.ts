import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import type { PromptEvent } from '@pickprompt/common/promptEvent';

import { buildExchange } from './entry/buildExchange';
import { buildPickEntries } from './entry/buildPickEntries';
import type { HistoryEntry, HistoryExchange } from './entry/HistoryEntry';
import { listHistory, type HistoryPage } from './query/listHistory';
import { readEntries } from './store/readEntries';
import { saveAttachments } from './attachments/saveAttachments';
import { entryDir } from './store/entryDir';
import { writeEntry } from './store/writeEntry';

export class HistoryService {
  private readonly entries = new Map<string, HistoryEntry>();
  private readonly rootOf = new Map<string, string>();

  constructor(
    private readonly cwd: string,
    private readonly now: () => number,
  ) {}

  record(event: PromptEvent) {
    const entry = this.entryFor(event);
    const exchange = entry.exchanges.find(item => item.id === event.id);
    const next = buildExchange(event, exchange);
    if (event.picks) entry.picks = buildPickEntries(event);
    if (event.attachments) entry.attachments = [...(entry.attachments ?? []), ...this.newAttachments(entry, event)];
    entry.exchanges = exchange
      ? entry.exchanges.map(item => (item === exchange ? next : item))
      : [...entry.exchanges, next];
    this.save(entry);
  }

  attach(event: PromptEvent, inputs: AttachmentInput[]) {
    const entry = this.entryFor(event);
    return saveAttachments(this.cwd, entryDir(this.cwd, entry), inputs);
  }

  list(page: HistoryPage) {
    return listHistory(readEntries(this.cwd), page);
  }

  find(id: string) {
    return readEntries(this.cwd).find(({ entry }) => entry.id === id)?.entry;
  }

  step(id: string, text: string) {
    this.update(id, exchange => ({ ...exchange, steps: [...exchange.steps, { at: this.now(), text }] }));
  }

  cancel(id: string) {
    this.update(id, exchange => ({ ...exchange, state: 'cancelled' }));
  }

  private newAttachments(entry: HistoryEntry, event: PromptEvent) {
    const known = new Set(entry.attachments?.map(item => item.path));
    return (event.attachments ?? []).filter(item => !known.has(item.path));
  }

  private entryFor(event: PromptEvent) {
    const known = this.entries.get(this.rootOf.get(event.replyTo ?? '') ?? this.rootOf.get(event.id) ?? '');
    if (known) {
      this.rootOf.set(event.id, known.id);
      return known;
    }
    const entry: HistoryEntry = {
      id: event.id,
      createdAt: event.createdAt,
      template: event.template,
      page: event.page,
      element: event.element && {
        tag: event.element.tag,
        selector: event.element.selector,
        text: event.element.text,
        source: event.element.source,
      },
      state: event.state,
      exchanges: [],
    };
    this.entries.set(entry.id, entry);
    this.rootOf.set(event.id, entry.id);
    return entry;
  }

  private update(id: string, change: (exchange: HistoryExchange) => HistoryExchange) {
    const entry = this.entries.get(this.rootOf.get(id) ?? '');
    if (!entry) return;
    entry.exchanges = entry.exchanges.map(exchange => (exchange.id === id ? change(exchange) : exchange));
    this.save(entry);
  }

  private save(entry: HistoryEntry) {
    entry.state = entry.exchanges.at(-1)?.state ?? entry.state;
    writeEntry(this.cwd, entry);
  }
}
