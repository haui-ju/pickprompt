import type { Activity } from '@pickprompt/common/activity';
import type { NewEvent } from '@pickprompt/common/newEventSchema';
import type { ReplyBody } from '@pickprompt/common/replySchema';

import { parseAnswer } from '../answer/parseAnswer';
import type { AgentService } from '../agent/agent.service';
import type { UiService } from '../ui/ui.service';
import type { EventQueue } from './queue/EventQueue';
import { QueueError } from './queue/QueueError';

export class EventsService {
  constructor(
    private readonly queue: EventQueue,
    private readonly agent: AgentService,
    private readonly ui: UiService,
    private readonly now: () => number,
    private readonly timeoutMs: number,
  ) {}

  create(input: NewEvent) {
    const event = this.queue.create(input, this.now());
    this.agent.push(event);
    return event;
  }

  find(id: string) {
    return this.queue.get(id);
  }

  reply(id: string, body: ReplyBody) {
    try {
      const event = this.queue.reply(id, body, this.now());
      if (event.mode === 'ask' && event.state === 'answer') event.blocks = parseAnswer(event.message ?? '');
      this.ui.announceReply(event);
      return event;
    } catch (error) {
      if (!(error instanceof QueueError) || error.code !== 'already_answered') throw error;
      return undefined;
    }
  }

  report(activity: Activity) {
    this.queue.delivered().forEach(event => {
      event.activeAt = this.now();
      this.ui.announceActivity(event.id, activity);
    });
  }

  expire() {
    this.queue.expire(this.now(), this.timeoutMs).forEach(event => this.ui.announceReply(event));
  }
}
