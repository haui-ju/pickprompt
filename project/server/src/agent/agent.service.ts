import type { PromptEvent } from '@pickprompt/common/promptEvent';

import type { EventQueue } from '../events/queue/EventQueue';

export interface AgentListener {
  send: (event: PromptEvent) => void;
  close: () => void;
}

export interface AgentHooks {
  presence: () => void;
  delivered: () => void;
  lost: () => void;
}

export class AgentService {
  private current?: { listener: AgentListener; sent: Set<string> };
  private grace?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly queue: EventQueue,
    private readonly now: () => number,
    private readonly graceMs: number,
    private readonly hooks: AgentHooks,
  ) {}

  get connected() {
    return !!this.current || !!this.grace;
  }

  get listening() {
    return !!this.current;
  }

  attach(listener: AgentListener) {
    this.current?.listener.close();
    this.stopGrace();
    const attached = { listener, sent: new Set<string>() };
    this.current = attached;
    this.hooks.presence();
    this.dispatch();
    return () => {
      if (this.current !== attached) return;
      this.current = undefined;
      this.grace = setTimeout(() => {
        this.grace = undefined;
        this.hooks.lost();
        this.hooks.presence();
      }, this.graceMs);
    };
  }

  dispatch() {
    if (!this.current || this.queue.delivered().length) return;
    const next = this.queue.pending()[0];
    if (!next || this.current.sent.has(next.id)) return;
    this.current.sent.add(next.id);
    this.current.listener.send(next);
  }

  acknowledge(id: string) {
    if (!this.queue.get(id)) return undefined;
    const event = this.queue.markDelivered(id, this.now());
    this.hooks.delivered();
    return event;
  }

  close() {
    this.current?.listener.close();
    this.current = undefined;
    this.stopGrace();
  }

  private stopGrace() {
    clearTimeout(this.grace);
    this.grace = undefined;
  }
}
