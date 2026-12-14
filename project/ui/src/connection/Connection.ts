import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import { OVERLAY_SOCKET_PATH } from '@pickprompt/common/overlaySocketPath';
import type { InsertPosition } from '@pickprompt/common/insertPositions';
import type { AttachmentInput } from '@pickprompt/common/attachmentSchema';
import type { LogEntry } from '@pickprompt/common/logLimits';
import type { PickRequest } from '@pickprompt/common/pickSchema';
import type { PickResult } from '@pickprompt/common/pickResult';
import type { PickedElement } from '@pickprompt/common/pickedElement';
import type { RawFrame } from '@pickprompt/common/rawFrameSchema';
import type { ServerMessage } from '@pickprompt/common/serverMessage';
import type { ShortcutKey, ShortcutsView } from '@pickprompt/common/shortcutKeys';
import type { SourceLocation } from '@pickprompt/common/sourceLocationSchema';
import type { TemplateSummary } from '@pickprompt/common/templateSummary';
import type { Theme } from '@pickprompt/common/theme';
import { TOKEN_HEADER } from '@pickprompt/common/tokenHeader';

import { nextDelay } from './nextDelay';
import { parseServerMessage } from './parseServerMessage';

export interface SocketLike {
  onopen: (() => void) | null;
  onmessage: ((event: { data: unknown }) => void) | null;
  onclose: (() => void) | null;
  close(): void;
}

export interface ConnectionOptions {
  baseUrl: string;
  onMessage: (message: ServerMessage) => void;
  onReconnected?: () => void;
  onTheme?: (theme: Theme) => void;
  onShortcuts?: (shortcuts: ShortcutsView) => void;
  onThemeCss?: (css: string) => void;
  onRejected?: (origin: string) => void;
  onServer?: (up: boolean) => void;
  fetchFn?: typeof fetch;
  createSocket?: (url: string) => SocketLike;
  schedule?: (callback: () => void, delayMs: number) => unknown;
}

export interface EventView {
  id: string;
  state: string;
  message?: string;
  reason?: string;
  blocks?: AnswerBlock[];
  pickResults?: PickResult[];
}

export class Connection {
  private token = '';
  private attempt = 0;
  private opened = false;
  private closed = false;
  private socket?: SocketLike;
  private readonly fetchFn: typeof fetch;
  private readonly createSocket: (url: string) => SocketLike;
  private readonly schedule: (callback: () => void, delayMs: number) => unknown;

  constructor(private readonly options: ConnectionOptions) {
    this.fetchFn = options.fetchFn ?? ((input, init) => fetch(input, init));
    this.createSocket = options.createSocket ?? (url => new WebSocket(url) as unknown as SocketLike);
    this.schedule = options.schedule ?? ((callback, delayMs) => setTimeout(callback, delayMs));
  }

  async start() {
    this.closed = false;
    try {
      const response = await this.fetchFn(`${this.options.baseUrl}/handshake`);
      const body = await response.json();
      if (body.origin) this.options.onRejected?.(body.origin);
      if (!response.ok) throw new Error('handshake');
      this.token = body.token;
      if (body.theme) this.options.onTheme?.(body.theme);
      if (body.shortcuts) this.options.onShortcuts?.(body.shortcuts);
      if (body.themeCss) this.options.onThemeCss?.(body.themeCss);
    } catch (error) {
      if (error instanceof TypeError) this.options.onServer?.(false);
      return this.retry();
    }
    this.openSocket();
  }

  stop() {
    this.closed = true;
    this.socket?.close();
  }

  async sendEvent(
    prompt: string,
    element: PickedElement,
    options: {
      template?: string;
      replyTo?: string;
      position?: InsertPosition;
      retryOf?: string;
      attachments?: AttachmentInput[];
      logs?: LogEntry[];
    },
  ) {
    const response = await this.authorized('/events', {
      method: 'POST',
      body: JSON.stringify({ prompt, element, page: location.pathname, ...options }),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.code);
    return body.id as string;
  }

  async sendPicks(picks: PickRequest[], prompt: string, retryOf?: string, attachments?: AttachmentInput[]) {
    const response = await this.authorized('/events', {
      method: 'POST',
      body: JSON.stringify({ prompt, picks, page: location.pathname, retryOf, attachments }),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.code);
    return body.id as string;
  }

  async templates(): Promise<TemplateSummary[] | undefined> {
    const response = await this.authorized('/templates');
    return response.ok ? (await response.json()).templates : undefined;
  }

  async remove(id: string) {
    return (await this.authorized(`/events/${id}`, { method: 'DELETE' })).ok;
  }

  async giveUp(id: string) {
    return (await this.authorized(`/events/${id}/interrupt`, { method: 'POST' })).ok;
  }

  async saveTheme(theme: Theme) {
    const response = await this.authorized('/theme', { method: 'PUT', body: JSON.stringify({ theme }) });
    return response.ok;
  }

  async saveShortcuts(changes: Partial<Record<ShortcutKey, string>>) {
    const response = await this.authorized('/shortcuts', { method: 'PUT', body: JSON.stringify(changes) });
    const body = await response.json();
    if (!response.ok) throw new Error(body.message);
    return body as ShortcutsView;
  }

  async resetShortcuts() {
    const response = await this.authorized('/shortcuts', { method: 'DELETE' });
    return (await response.json()) as ShortcutsView;
  }

  async open(file: string, line?: number) {
    const response = await this.authorized('/open', { method: 'POST', body: JSON.stringify({ file, line }) });
    return response.ok;
  }

  async locate(frames: RawFrame[]): Promise<SourceLocation | undefined> {
    const response = await this.authorized('/locate', { method: 'POST', body: JSON.stringify({ frames }) });
    return response.ok ? (await response.json()).source : undefined;
  }

  async getEvent(id: string): Promise<EventView | undefined> {
    const response = await this.authorized(`/events/${id}`);
    return response.ok ? response.json() : undefined;
  }

  authorized(path: string, init: RequestInit = {}) {
    return this.fetchFn(`${this.options.baseUrl}${path}`, {
      ...init,
      headers: { 'content-type': 'application/json', [TOKEN_HEADER]: this.token },
    });
  }

  private openSocket() {
    const wsUrl = this.options.baseUrl.replace(/^http/, 'ws');
    const socket = this.createSocket(`${wsUrl}${OVERLAY_SOCKET_PATH}?token=${this.token}`);
    this.socket = socket;
    socket.onopen = () => {
      const reconnected = this.opened;
      this.opened = true;
      this.attempt = 0;
      this.options.onServer?.(true);
      if (reconnected) this.options.onReconnected?.();
    };
    socket.onmessage = event => {
      const message = parseServerMessage(String(event.data));
      if (message) this.options.onMessage(message);
    };
    socket.onclose = () => {
      if (!this.closed) this.options.onServer?.(false);
      this.retry();
    };
  }

  private retry() {
    if (this.closed) return;
    const delay = nextDelay(this.attempt++);
    this.schedule(() => void this.start(), delay);
  }
}
