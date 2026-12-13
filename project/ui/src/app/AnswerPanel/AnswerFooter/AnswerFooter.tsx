import { useState } from 'preact/hooks';

import { Button } from '../../../components/Button';
import { Field } from '../../../components/Field';
import { Icon } from '../../../components/Icon';
import { requestStore } from '../../store/requestStore';
import { useStore } from '../../store/useStore';

export const AnswerFooter = () => {
  const followUp = useStore(requestStore, state => state.followUp);
  const [text, setText] = useState('');

  const ask = async () => {
    if (!text.trim()) return;
    if (await followUp(text)) setText('');
  };

  return (
    <footer class="answer-footer">
      <Field value={text} placeholder="Seguir preguntando…" onChange={setText} onSubmit={ask} />
      <Button size="icon" variant="solid" tone="brand" aria-label="Preguntar más" onClick={ask} disabled={!text.trim()}>
        <Icon name="send" />
      </Button>
    </footer>
  );
};
