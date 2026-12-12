import { randomUUID } from 'node:crypto';

import type { NewEvent, PromptEvent, ReplyBody } from './protocol';

export class QueueError extends Error {
  constructor(public code: 'not_found' | 'already_answered') {
    super(code);
  }
}

const median = (values: number[]) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

const summarize = (values: number[]) => ({
  median: median(values),
  max: values.length ? Math.max(...values) : 0,
});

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
      event => event.state === 'delivered' && now - event.deliveredAt! >= timeoutMs,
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
