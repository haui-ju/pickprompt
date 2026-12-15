import type { SentRequest } from './SentRequest';

export const markOf = (request?: SentRequest) => request?.box ?? request?.element;
