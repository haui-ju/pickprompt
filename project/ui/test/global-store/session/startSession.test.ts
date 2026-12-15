import { describe, expect, it } from 'vitest';

import { composerStore } from '../../../src/global-store/composer/composerStore';
import { dockStore } from '../../../src/global-store/dock/dockStore';
import { draftStore } from '../../../src/global-store/draft/draftStore';
import { pickStore } from '../../../src/global-store/pick/pickStore';
import { outcomeStore } from '../../../src/global-store/request/outcomeStore';
import { requestStore } from '../../../src/global-store/request/requestStore';
import { serverStore } from '../../../src/global-store/server/serverStore';
import { startSession } from '../../../src/global-store/session/startSession';
import type { Session } from '../../../src/global-store/session/session';
import { templateStore } from '../../../src/global-store/template/templateStore';
import { threadStore } from '../../../src/global-store/thread/threadStore';

describe('startSession', () => {
  it('devuelve todos los stores a su estado inicial', () => {
    const earlier = requestStore.getState().earlyReplies;
    composerStore.setState({ text: 'viejo', attachments: [{ name: 'a', mime: 'x', data: '' }] });
    dockStore.setState({ open: false, paused: true });
    draftStore.setState({ drafts: [{} as never], message: 'viejo', editing: 0 });
    pickStore.setState({ picking: true, composing: true });
    outcomeStore.setState({ result: { status: 'done', message: 'x' }, liveId: 'a' });
    requestStore.setState({ sending: true, requests: [{ id: 'a' } as never], queue: { active: 'a', waiting: ['b'] } });
    serverStore.setState({ down: true, agentConnected: true });
    templateStore.setState({ chosen: 'ask' });
    threadStore.setState({ thread: {} as never });
    startSession({ host: document.body } as unknown as Session);
    expect(composerStore.getState()).toEqual({ text: '', attachments: [] });
    expect(dockStore.getState()).toMatchObject({ open: true, paused: false });
    expect(draftStore.getState()).toMatchObject({ drafts: [], message: '', editing: undefined });
    expect(pickStore.getState()).toMatchObject({ picking: false, composing: false });
    expect(outcomeStore.getState()).toEqual({});
    expect(requestStore.getState()).toMatchObject({ sending: false, requests: [], queue: { waiting: [] } });
    expect(requestStore.getState().earlyReplies).not.toBe(earlier);
    expect([serverStore.getState().down, serverStore.getState().agentConnected]).toEqual([undefined, undefined]);
    expect(templateStore.getState().chosen).toBeUndefined();
    expect(threadStore.getState().thread).toBeUndefined();
  });
});
