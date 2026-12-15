import { beforeEach, describe, expect, it } from 'vitest';

import { routeMessage } from '../../../src/global-store/bus/routeMessage';
import { outcomeStore } from '../../../src/global-store/request/outcomeStore';
import { requestStore } from '../../../src/global-store/request/requestStore';
import { serverStore } from '../../../src/global-store/server/serverStore';

beforeEach(() => {
  requestStore.setState({ ...requestStore.getInitialState(), earlyReplies: new Map() }, true);
  outcomeStore.setState(outcomeStore.getInitialState(), true);
  serverStore.setState(serverStore.getInitialState(), true);
});

describe('routeMessage', () => {
  it('anota si hay agente conectado y olvida el origen rechazado', () => {
    serverStore.setState({ rejectedOrigin: 'http://x' });
    routeMessage({ type: 'agent', connected: true });
    expect(serverStore.getState()).toMatchObject({ agentConnected: true, rejectedOrigin: undefined });
  });

  it('anota el origen que el servidor rechazó', () => {
    routeMessage({ type: 'rejected', origin: 'http://otra' });
    expect(serverStore.getState().rejectedOrigin).toBe('http://otra');
  });

  it('actualiza la cola que anuncia el servidor', () => {
    routeMessage({ type: 'queue', active: 'a', waiting: ['b', 'c'] });
    expect(requestStore.getState().queue).toEqual({ active: 'a', waiting: ['b', 'c'] });
  });

  it('guarda la respuesta que llega antes de que el pedido esté registrado', () => {
    routeMessage({ type: 'reply', id: 'r1', status: 'done', message: 'listo' });
    expect(requestStore.getState().earlyReplies.get('r1')).toMatchObject({ status: 'done', message: 'listo' });
  });

  it('suma la actividad solo al pedido que se está mostrando', () => {
    outcomeStore.setState({ liveId: 'a', live: { startedAt: 1, steps: [] } });
    routeMessage({ type: 'activity', id: 'otro', text: 'ignorada' });
    expect(outcomeStore.getState().live?.steps).toEqual([]);
    routeMessage({ type: 'activity', id: 'a', text: 'leyendo' });
    expect(outcomeStore.getState().live?.steps).toEqual(['leyendo']);
  });
});
