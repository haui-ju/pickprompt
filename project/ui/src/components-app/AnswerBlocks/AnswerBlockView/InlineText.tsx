import type { Span } from '@pickprompt/common/answerBlock';

export const InlineText = ({ content }: { content: Span[] }) => (
  <>
    {content.map((span, index) => {
      if (span.style === 'strong') return <strong key={index}>{span.text}</strong>;
      if (span.style === 'code') return <code key={index}>{span.text}</code>;
      return span.text;
    })}
  </>
);
