import { requestStore } from './requestStore';

export const findRequest = (id: string) => requestStore.getState().requests.find(request => request.id === id);
