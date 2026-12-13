export interface Span {
  text: string;
  style?: 'strong' | 'code';
}

export interface AnswerFile {
  file: string;
  line?: number;
  note?: string;
}

export interface QuestionOption {
  label: string;
  detail: string;
}

export type AnswerBlock =
  | { type: 'conclusion' | 'text' | 'warning'; content: Span[] }
  | { type: 'section'; title: string }
  | { type: 'list'; items: Span[][] }
  | { type: 'table'; header: Span[][]; rows: Span[][][]; more: number }
  | { type: 'code'; language: string; code: string; more: number }
  | { type: 'endpoint'; method: string; url: string; excerpt: string; more: number }
  | { type: 'files'; items: AnswerFile[]; more: number }
  | { type: 'question'; text: Span[]; options: QuestionOption[] };
