import type { AnswerBlock } from '../answer/AnswerBlock';
import type { SavedAttachment } from '../events/attachmentSchema';

export interface HistorySummary {
  id: string;
  createdAt: number;
  template: string;
  templates: string[];
  state: string;
  prompt: string;
  page?: string;
  tag?: string;
  picks: number;
}

export interface HistoryPageView {
  entries: HistorySummary[];
  total: number;
}

export interface HistoryExchangeView {
  id: string;
  prompt: string;
  state: string;
  message?: string;
  blocks?: AnswerBlock[];
}

export interface HistoryDetail {
  id: string;
  state: string;
  exchanges: HistoryExchangeView[];
  picks?: { index: number; prompt?: string; status?: string; message?: string }[];
  attachments?: SavedAttachment[];
}

export const FAILED_STATES: readonly string[] = ['error', 'partial', 'interrupted'];
