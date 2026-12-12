const FIRST_DELAY_MS = 500;
const MAX_DELAY_MS = 8000;

export const nextDelay = (attempt: number) => Math.min(FIRST_DELAY_MS * 2 ** attempt, MAX_DELAY_MS);
