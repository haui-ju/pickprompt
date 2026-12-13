import type { Hono } from 'hono';

import type { AgentService } from '../agent/agent.service';
import type { EventQueue } from '../events/queue/EventQueue';

export const statusController = (app: Hono, queue: EventQueue, agent: AgentService) => {
  app.get('/health', c => c.json({ ok: true, agentConnected: agent.connected, pending: queue.pending().length }));
  app.get('/stats', c => c.json(queue.stats()));
};
