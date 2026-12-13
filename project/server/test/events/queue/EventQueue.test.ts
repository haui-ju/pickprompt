import { describe, expect, it } from 'vitest';

import { EventQueue } from '../../../src/events/queue/EventQueue';
import { QueueError } from '../../../src/events/queue/QueueError';

const make = () => {
  const queue = new EventQueue();
  const event = queue.create({ prompt: 'hola' }, 1000);
  return { queue, event };
};

describe('EventQueue', () => {
  it('crea eventos pendientes con identificador único', () => {
    const { queue, event } = make();
    const other = queue.create({ prompt: 'otro' }, 1001);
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
    const direct = queue.create({ prompt: 'directo' }, 1300);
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

  it('marca timeout solo los eventos entregados sin respuesta', () => {
    const { queue, event } = make();
    const waiting = queue.create({ prompt: 'espera' }, 1000);
    queue.markDelivered(event.id, 1000);
    queue.expire(1500, 1000);
    expect(queue.get(event.id)?.state).toBe('delivered');
    queue.expire(2000, 1000);
    expect(queue.get(event.id)).toMatchObject({ state: 'error', reason: 'timeout' });
    expect(queue.get(waiting.id)?.state).toBe('pending');
  });

  it('calcula medianas, máximos y conteos', () => {
    const queue = new EventQueue();
    const a = queue.create({ prompt: 'a' }, 0);
    const b = queue.create({ prompt: 'b' }, 0);
    const c = queue.create({ prompt: 'c' }, 0);
    queue.create({ prompt: 'd' }, 0);
    queue.markDelivered(a.id, 10);
    queue.markDelivered(b.id, 30);
    queue.markDelivered(c.id, 20);
    queue.reply(a.id, { status: 'done' }, 110);
    queue.reply(b.id, { status: 'done' }, 130);
    queue.expire(100_000, 1000);
    const stats = queue.stats();
    expect(stats).toMatchObject({ total: 4, pending: 1, delivered: 3, replied: 2, timedOut: 1, lost: 2 });
    expect(stats.deliveryMs).toEqual({ median: 20, max: 30 });
    expect(stats.replyMs).toEqual({ median: 100, max: 100 });
    expect(stats.roundTripMs).toEqual({ median: 120, max: 130 });
  });
});
