import type { Activity } from '@pickprompt/common/activity';
import type { NewEvent } from '@pickprompt/common/newEventSchema';
import type { ReplyBody } from '@pickprompt/common/replySchema';

import { parseAnswer } from '../answer/parseAnswer';
import type { AgentService } from '../agent/agent.service';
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

  create(input: NewEvent) {
    if (!this.agent.connected && !this.deliverQueued) return undefined;
    const template = input.template ?? this.templates.defaultKey();
    const event = this.queue.create({ ...input, template }, this.now());
    this.history.record(event);
    this.advance();
    return event;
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

  private advance() {
    this.agent.dispatch();
    this.ui.announceQueue();
  }
}
