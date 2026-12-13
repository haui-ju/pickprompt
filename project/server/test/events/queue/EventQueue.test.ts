import { describe, expect, it } from 'vitest';

import { EventQueue } from '../../../src/events/queue/EventQueue';
import { QueueError } from '../../../src/events/queue/QueueError';

const make = () => {
  const queue = new EventQueue();
  const event = queue.create({ prompt: 'hola', template: 'standard' }, 1000);
  return { queue, event };
};

describe('EventQueue', () => {
  it('crea eventos pendientes con identificador único', () => {
    const { queue, event } = make();
    const other = queue.create({ prompt: 'otro', template: 'standard' }, 1001);
    expect(event.state).toBe('pending');
    expect(event.id).not.toBe(other.id);
    expect(queue.pending().map(item => item.id)).toEqual([event.id, other.id]);
  });

  it('pasa de pending a delivered y registra el instante', () => {
    const { queue, event } = make();
    queue.markDelivered(event.id, 1100);
    expect(queue.get(event.id)).toMatchObject({ state: 'delivered', deliveredAt: 1100 });
    expect(queue.pending()).toHaveLength(0);
  });

  it('responde desde delivered y desde pending', () => {
    const { queue, event } = make();
    queue.markDelivered(event.id, 1100);
    expect(queue.reply(event.id, { status: 'done', message: 'ok' }, 1200)).toMatchObject({
      state: 'done',
      message: 'ok',
      repliedAt: 1200,
    });
    const direct = queue.create({ prompt: 'directo', template: 'standard' }, 1300);
    expect(queue.reply(direct.id, { status: 'answer' }, 1400)).toMatchObject({
      state: 'answer',
      deliveredAt: 1400,
    });
  });

  it('rechaza una segunda respuesta y un identificador inexistente', () => {
    const { queue, event } = make();
    queue.reply(event.id, { status: 'done' }, 1200);
    expect(() => queue.reply(event.id, { status: 'error' }, 1300)).toThrow(QueueError);
    expect(queue.get(event.id)?.state).toBe('done');
    expect(() => queue.reply('nope', { status: 'done' }, 1300)).toThrow(QueueError);
    expect(() => queue.markDelivered('nope', 1300)).toThrow(QueueError);
  });

  it('no cambia el estado de un evento ya respondido al confirmarlo', () => {
    const { queue, event } = make();
    queue.reply(event.id, { status: 'done' }, 1200);
    queue.markDelivered(event.id, 1300);
    expect(queue.get(event.id)?.state).toBe('done');
  });

  it('interrumpe solo lo que espera respuesta y admite la respuesta tardía', () => {
    const { queue, event } = make();
    queue.markDelivered(event.id, 1000);
    expect(queue.interrupt(event.id)).toBe(true);
    expect(queue.interrupt(event.id)).toBe(false);
    queue.reply(event.id, { status: 'done' }, 2000);
    expect(queue.get(event.id)?.state).toBe('done');
  });

  it('quita solo lo que sigue en cola', () => {
    const { queue, event } = make();
    const waiting = queue.create({ prompt: 'espera', template: 'standard' }, 1000);
    queue.markDelivered(event.id, 1000);
    expect(queue.remove(event.id)).toBe(false);
    expect(queue.remove(waiting.id)).toBe(true);
    expect(queue.get(waiting.id)).toBeUndefined();
  });

  it('calcula medianas, máximos y conteos', () => {
    const queue = new EventQueue();
    const a = queue.create({ prompt: 'a', template: 'standard' }, 0);
    const b = queue.create({ prompt: 'b', template: 'standard' }, 0);
    const c = queue.create({ prompt: 'c', template: 'standard' }, 0);
    queue.create({ prompt: 'd', template: 'standard' }, 0);
    queue.markDelivered(a.id, 10);
    queue.markDelivered(b.id, 30);
    queue.markDelivered(c.id, 20);
    queue.reply(a.id, { status: 'done' }, 110);
    queue.reply(b.id, { status: 'done' }, 130);
    queue.interrupt(c.id);
    const stats = queue.stats();
    expect(stats).toMatchObject({ total: 4, pending: 1, delivered: 3, replied: 2, interrupted: 1, lost: 2 });
    expect(stats.deliveryMs).toEqual({ median: 20, max: 30 });
    expect(stats.replyMs).toEqual({ median: 100, max: 100 });
    expect(stats.roundTripMs).toEqual({ median: 120, max: 130 });
  });
});
