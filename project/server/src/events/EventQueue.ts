import { randomUUID } from 'node:crypto';

import type { NewEvent } from '@pickprompt/common/newEventSchema';
import type { PromptEvent } from '@pickprompt/common/promptEvent';
import type { ReplyBody } from '@pickprompt/common/replySchema';

import { QueueError } from './QueueError';
import { summarize } from './summarize';

export class EventQueue {
  private events = new Map<string, PromptEvent>();

  create(input: NewEvent, now: number) {
    const event: PromptEvent = {
      id: randomUUID(),
      type: 'prompt',
      prompt: input.prompt,
      element: input.element,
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

  awaitingActivity(now: number, graceMs: number) {
    const events = [...this.events.values()];
    const working = events.filter(event => event.state === 'delivered');
    if (working.length) return working;
    return events.filter(event => event.repliedAt !== undefined && now - event.repliedAt <= graceMs);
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
    if (event.state !== 'pending' && event.state !== 'delivered') {
      throw new QueueError('already_answered');
    }
    event.deliveredAt ??= now;
    event.state = body.status;
    event.message = body.message;
    event.repliedAt = now;
    return event;
  }

  expire(now: number, timeoutMs: number) {
    const expired = [...this.events.values()].filter(
      event => event.state === 'delivered' && now - (event.activeAt ?? event.deliveredAt!) >= timeoutMs,
    );
    expired.forEach(event => {
      event.state = 'error';
      event.reason = 'timeout';
    });
    return expired;
  }

  stats() {
    const events = [...this.events.values()];
    const replied = events.filter(event => event.repliedAt !== undefined);
    return {
      total: events.length,
      pending: events.filter(event => event.state === 'pending').length,
      delivered: events.filter(event => event.deliveredAt !== undefined).length,
      replied: replied.length,
      timedOut: events.filter(event => event.reason === 'timeout').length,
      lost: events.filter(event => event.state === 'pending' || event.reason === 'timeout').length,
      deliveryMs: summarize(
        events.filter(event => event.deliveredAt !== undefined).map(event => event.deliveredAt! - event.createdAt),
      ),
      replyMs: summarize(replied.map(event => event.repliedAt! - event.deliveredAt!)),
      roundTripMs: summarize(replied.map(event => event.repliedAt! - event.createdAt)),
    };
  }
}
