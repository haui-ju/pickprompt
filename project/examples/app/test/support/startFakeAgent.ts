export interface AgentReply {
  status: 'done' | 'answer' | 'error' | 'question';
  message: string;
}

export interface AgentEvent {
  id: string;
  prompt: string;
  template: string;
  rules: string;
  replyTo?: string;
  rerunOf?: string;
  position?: string;
  element?: { tag: string; styles?: Record<string, string> };
  attachments?: { name: string; kind: 'image' | 'file'; path: string; pick?: number }[];
  picks?: { prompt: string; template: string; position?: string; element: { tag: string } }[];
}

export const startFakeAgent = async (
  origin: string,
  token: string,
  respond: (prompt: string, event: AgentEvent) => AgentReply | undefined | Promise<AgentReply | undefined>,
) => {
  const controller = new AbortController();
  const headers = { 'x-pickprompt-token': token, 'content-type': 'application/json' };
  const response = await fetch(`${origin}/agent/stream`, { headers, signal: controller.signal });
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();

  const handle = async (event: AgentEvent) => {
    await fetch(`${origin}/agent/ack/${event.id}`, { method: 'POST', headers });
    const reply = await respond(event.prompt, event);
    if (!reply) return;
    await fetch(`${origin}/events/${event.id}/reply`, { method: 'POST', headers, body: JSON.stringify(reply) });
  };

  const handleFrame = async (frame: string) => {
    const data = frame.split('\n').find(line => line.startsWith('data: '));
    if (data) await handle(JSON.parse(data.slice(6)));
  };

  const pump = async () => {
    let buffer = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split('\n\n');
      buffer = frames.pop() ?? '';
      for (const frame of frames) await handleFrame(frame);
    }
  };

  void pump().catch(() => undefined);
  return { stop: () => controller.abort() };
};
