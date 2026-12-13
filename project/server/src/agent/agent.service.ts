import type { PromptEvent } from '@pickprompt/common/promptEvent';

import type { EventQueue } from '../events/queue/EventQueue';

export interface AgentListener {
  send: (event: PromptEvent) => void;
  close: () => void;
}

export class AgentService {
  private current?: { listener: AgentListener; sent: Set<string> };

  constructor(
    private readonly queue: EventQueue,
    private readonly now: () => number,
    private readonly onChange: () => void,
  ) {}

  get connected() {
    return !!this.current;
  }

  attach(listener: AgentListener) {
    this.current?.listener.close();
    const attached = { listener, sent: new Set<string>() };
    this.current = attached;
    this.onChange();
    this.queue.pending().forEach(event => this.push(event));
    return () => {
      if (this.current !== attached) return;
      this.current = undefined;
      this.onChange();
    };
  }

  push(event: PromptEvent) {
    if (!this.current || this.current.sent.has(event.id)) return;
    this.current.sent.add(event.id);
    this.current.listener.send(event);
  }

  acknowledge(id: string) {
    return this.queue.get(id) && this.queue.markDelivered(id, this.now());
  }

  close() {
    this.current?.listener.close();
  }
}
