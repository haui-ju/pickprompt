import { useState } from 'preact/hooks';

import { Button } from '../../../components/Button';
import { Field } from '../../../components/Field';
import { Icon } from '../../../components/Icon';
import { requestStore } from '../../store/requestStore';
import { threadStore } from '../../store/threadStore';
import { useStore } from '../../store/useStore';
import { TypePicker } from '../../TypePicker';

export const AnswerFooter = () => {
  const followUp = useStore(requestStore, state => state.followUp);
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
