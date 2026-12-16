import { dropRequest } from './dropRequest';
import { findRequest } from './findRequest';
import { submitPicks } from './submitPicks';
import { submitRequest } from './submitRequest';

export const retryRequest = (id: string) => {
  const request = findRequest(id);
  if (!request) return;
  dropRequest(id);
  if (request.picks) return void submitPicks(request.picks, request.message, id);
  void submitRequest(request.question, request.element, request.target, {
    template: request.template,
    position: request.position,
    attachments: request.attachments,
    logs: request.logs,
    box: request.box,
    retryOf: id,
    queued: request.queued,
  });
};
