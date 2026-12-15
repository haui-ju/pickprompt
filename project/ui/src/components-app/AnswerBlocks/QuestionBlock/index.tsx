import type { QuestionOption, Span } from '@pickprompt/common/answerBlock';
import { useState } from 'preact/hooks';

import { ListItem } from '../../../components/ListItem';
import { InlineText } from '../AnswerBlockView/InlineText';
import questionBlockCss from './QuestionBlock.css';
import { registerStyles } from '../../../lib/styles';
import { followUp } from '../../../global-store/request/followUp';

registerStyles(questionBlockCss);

interface QuestionBlockProps {
  text: Span[];
  options: QuestionOption[];
}

export const QuestionBlock = ({ text, options }: QuestionBlockProps) => {
  const [chosen, setChosen] = useState<string>();

  const choose = async (label: string) => {
    if (await followUp(label)) setChosen(label);
  };

  return (
    <div class="question-block">
      <p class="answer-text">
        <InlineText content={text} />
      </p>
      <div class="question-options" role="group" aria-label="Opciones">
        {options.map(({ label, detail }, index) => (
          <div key={label} class={`question-option${index === 0 ? ' recommended' : ''}`} aria-disabled={!!chosen}>
            <ListItem
              detail={detail}
              trailing={index === 0 && <span class="question-badge">Recomendado</span>}
              onClick={chosen ? undefined : () => void choose(label)}
            >
              {label}
            </ListItem>
          </div>
        ))}
      </div>
    </div>
  );
};
