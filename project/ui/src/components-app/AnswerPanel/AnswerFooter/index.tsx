import { useState } from 'preact/hooks';

import { Button } from '../../../components/Button';
import { Field } from '../../../components/Field';
import { Icon } from '../../../components/Icon';
import { threadStore } from '../../../global-store/thread/threadStore';
import { useStore } from '../../../lib/store';
import { TypePicker } from '../../TypePicker';
import answerFooterCss from './AnswerFooter.css';
import { registerStyles } from '../../../lib/styles';
import { followUp } from '../../../global-store/request/followUp';

registerStyles(answerFooterCss);

export const AnswerFooter = () => {
  const lastTemplate = useStore(threadStore, state => state.thread?.entries.at(-1)?.template);
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<string>();

  const ask = async () => {
    if (!text.trim()) return;
    if (await followUp(text, chosen ?? lastTemplate)) setText('');
  };

  return (
    <footer class="answer-footer">
      <TypePicker chosen={chosen ?? lastTemplate} onChoose={setChosen} />
      <Field value={text} placeholder="Seguir preguntando…" onChange={setText} onSubmit={ask} />
      <Button size="icon" variant="solid" tone="brand" aria-label="Preguntar más" onClick={ask} disabled={!text.trim()}>
        <Icon name="send" />
      </Button>
    </footer>
  );
};
