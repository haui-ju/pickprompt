import { requestStore } from './requestStore';

export const dropRequest = (id: string) =>
  requestStore.setState(state => ({ requests: state.requests.filter(request => request.id !== id) }));
