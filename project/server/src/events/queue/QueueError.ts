export class QueueError extends Error {
  constructor(public code: 'not_found' | 'already_answered') {
    super(code);
  }
}
