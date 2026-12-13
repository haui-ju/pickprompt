export const ERROR_CODES = {
  invalid: 'invalid_event',
  unauthorized: 'unauthorized',
  forbiddenOrigin: 'forbidden_origin',
  notFound: 'not_found',
  alreadyAnswered: 'already_answered',
  alreadyListening: 'agent_already_listening',
  internal: 'internal_error',
  agentAbsent: 'agent_absent',
  notQueued: 'not_queued',
  notRerunnable: 'not_rerunnable',
} as const;
