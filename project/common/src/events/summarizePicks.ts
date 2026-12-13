import type { PickRequest } from './pickSchema';

/** Joins the picks of one submission into a numbered text, used as the event prompt. */
export const summarizePicks = (picks: PickRequest[]) =>
  picks.map((pick, index) => `${index + 1}. ${pick.prompt ?? ''}`).join('\n');
