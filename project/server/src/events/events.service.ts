import type { Activity } from '@pickprompt/common/activity';
import type { SavedAttachment } from '@pickprompt/common/savedAttachmentSchema';
import { newEventSchema, type NewEvent } from '@pickprompt/common/newEventSchema';
import type { PromptEvent } from '@pickprompt/common/promptEvent';
import type { ReplyBody } from '@pickprompt/common/replySchema';
import type { ReplyStatus } from '@pickprompt/common/replyStatus';

import { parseAnswer } from '../answer/parseAnswer';
import { parsePickResults } from '../answer/parsePickResults';
import { resolvePickStatus } from '../answer/resolvePickStatus';
import type { AgentService } from '../agent/agent.service';
import type { HistoryEntry } from '../history/entry/HistoryEntry';
import type { HistoryService } from '../history/history.service';
import type { TemplatesService } from '../templates/templates.service';
import type { UiService } from '../ui/ui.service';
import type { EventQueue } from './queue/EventQueue';
import { QueueError } from './queue/QueueError';

export class EventsService {
  constructor(
    private readonly queue: EventQueue,
    private readonly agent: AgentService,
    private readonly ui: UiService,
    private readonly templates: TemplatesService,
    private readonly now: () => number,
    private readonly deliverQueued: boolean,
    private readonly history: HistoryService,
  ) {}

  create(input: NewEvent, saved?: SavedAttachment[]) {
    if (!this.agent.connected && !this.deliverQueued) return undefined;
    const fallback = this.templates.defaultKey();
    const picks = input.picks?.map(pick => ({ ...pick, template: pick.template ?? fallback }));
    const template = picks?.[0].template ?? input.template ?? fallback;
    const { attachments, ...request } = input;
    const event = this.queue.create({ ...request, picks, template }, this.now());
    if (attachments?.length) event.attachments = this.history.attach(event, attachments);
    else if (saved?.length) event.attachments = saved;
    this.history.record(event);
    this.advance();
    return event;
  }

  rerun(entry: HistoryEntry) {
    const [first] = entry.exchanges;
    const parsed = newEventSchema.safeParse({
      prompt: first.prompt,
      template: entry.template,
      position: first.position,
      page: entry.page,
      element: entry.element,
      picks: entry.picks?.map(({ prompt, template, position, element }) => ({ prompt, template, position, element })),
      rerunOf: entry.id,
    });
    return parsed.success ? this.create(parsed.data, entry.attachments) : undefined;
  }

  find(id: string) {
    return this.queue.get(id);
  }

  snapshot() {
    const delivered = this.queue.delivered().map(event => event.id);
    const pending = this.queue.pending().map(event => event.id);
    const active = delivered[0] ?? (this.agent.listening ? pending[0] : undefined);
    return { active, waiting: pending.filter(id => id !== active) };
  }

  reply(id: string, body: ReplyBody) {
    try {
      const event = this.queue.reply(id, body, this.now());
      if (event.picks) this.applyPickResults(event);
      if (event.state !== 'error') event.blocks = parseAnswer(event.message ?? '');
      this.history.record(event);
      this.ui.announceReply(event);
      this.advance();
      return event;
    } catch (error) {
      if (!(error instanceof QueueError) || error.code !== 'already_answered') throw error;
      return undefined;
    }
  }

  remove(id: string) {
    const removed = this.queue.remove(id);
    if (removed) this.history.cancel(id);
    if (removed) this.advance();
    return removed;
  }

  interrupt(id: string) {
    const interrupted = this.queue.interrupt(id);
    if (!interrupted) return false;
    this.history.record(this.queue.get(id)!);
    this.ui.announceInterrupted(id);
    this.advance();
    return true;
  }

  agentLost() {
    const abandoned = this.deliverQueued
      ? this.queue.delivered()
      : [...this.queue.delivered(), ...this.queue.pending()];
    abandoned.forEach(event => this.interrupt(event.id));
  }

  report(activity: Activity) {
    this.queue.delivered().forEach(event => {
      this.history.record(event);
      this.history.step(event.id, activity.text);
      this.ui.announceActivity(event.id, activity);
    });
  }

  private applyPickResults(event: PromptEvent) {
    const { results, message } = parsePickResults(event.message ?? '');
    event.message = message;
    event.pickResults = results;
    event.state = resolvePickStatus(event.state as ReplyStatus, results);
  }

  private advance() {
    this.agent.dispatch();
    this.ui.announceQueue();
  }
}
