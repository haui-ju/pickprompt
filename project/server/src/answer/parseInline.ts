import type { Span } from '@pickprompt/common/answerBlock';
import type { Token } from 'marked';

const STYLES: Record<string, Span['style']> = { strong: 'strong', codespan: 'code' };

export const parseInline = (tokens: Token[] = []): Span[] =>
  tokens.map(token => {
    const style = STYLES[token.type];
    if (style) return { text: (token as { text: string }).text, style };
    return { text: token.type === 'text' ? (token as { text: string }).text : token.raw };
  });
