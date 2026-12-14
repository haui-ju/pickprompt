import { randomUUID } from 'node:crypto';

import type { NewEvent } from '@pickprompt/common/newEventSchema';
import type { PromptEvent } from '@pickprompt/common/promptEvent';
import type { ReplyBody } from '@pickprompt/common/replySchema';

import { QueueError } from './QueueError';
import { summarize } from '../metrics/summarize';

export class EventQueue {
  private events = new Map<string, PromptEvent>();

  create(input: NewEvent & { template: string }, now: number) {
    const event: PromptEvent = {
      id: randomUUID(),
      type: 'prompt',
      prompt: input.prompt,
      template: input.template,
      page: input.page,
      replyTo: input.replyTo,
      retryOf: input.retryOf,
      rerunOf: input.rerunOf,
      position: input.position,
      element: input.element,
      picks: input.picks,
      logs: input.logs,
      state: 'pending',
      createdAt: now,
    };
    this.events.set(event.id, event);
    return event;
  }

  get(id: string) {
    return this.events.get(id);
  }

  pending() {
    return [...this.events.values()].filter(event => event.state === 'pending');
  }

  delivered() {
    return [...this.events.values()].filter(event => event.state === 'delivered');
  }

  markDelivered(id: string, now: number) {
    const event = this.events.get(id);
    if (!event) throw new QueueError('not_found');
    if (event.state !== 'pending') return event;
    event.state = 'delivered';
    event.deliveredAt = now;
    return event;
  }

  reply(id: string, body: ReplyBody, now: number) {
    const event = this.events.get(id);
    if (!event) throw new QueueError('not_found');
    if (!['pending', 'delivered', 'interrupted'].includes(event.state)) {
      throw new QueueError('already_answered');
    }
    event.deliveredAt ??= now;
    event.state = body.status;
    event.message = body.message;
    event.repliedAt = now;
    return event;
  }

  remove(id: string) {
    if (this.events.get(id)?.state !== 'pending') return false;
    return this.events.delete(id);
  }

  interrupt(id: string) {
    const event = this.events.get(id);
    if (!event || (event.state !== 'pending' && event.state !== 'delivered')) return false;
    event.state = 'interrupted';
    return true;
  }

  stats() {
    const events = [...this.events.values()];
    const replied = events.filter(event => event.repliedAt !== undefined);
    return {
      total: events.length,
      pending: events.filter(event => event.state === 'pending').length,
      delivered: events.filter(event => event.deliveredAt !== undefined).length,
      replied: replied.length,
      interrupted: events.filter(event => event.state === 'interrupted').length,
      lost: events.filter(event => event.state === 'pending' || event.state === 'interrupted').length,
      deliveryMs: summarize(
        events.filter(event => event.deliveredAt !== undefined).map(event => event.deliveredAt! - event.createdAt),
      ),
      replyMs: summarize(replied.map(event => event.repliedAt! - event.deliveredAt!)),
      roundTripMs: summarize(replied.map(event => event.repliedAt! - event.createdAt)),
    };
  }
}
