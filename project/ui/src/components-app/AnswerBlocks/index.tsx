import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import { useState } from 'preact/hooks';

import { Notice } from '../../components/Notice';
import { threadStore } from '../../global-store/thread/threadStore';
import { AnswerBlockView } from './AnswerBlockView';

export const AnswerBlocks = ({ blocks }: { blocks: AnswerBlock[] }) => {
  const [failed, setFailed] = useState<string>();

  const open = async (file: string, line?: number) => {
    const opened = await threadStore.getState().openFile(file, line);
    setFailed(opened ? undefined : file);
  };

  return (
    <>
      {blocks.map((block, index) => (
        <AnswerBlockView key={index} block={block} onOpen={open} />
      ))}
      {failed && <Notice tone="warning">No se pudo abrir en el editor: {failed}</Notice>}
    </>
  );
};
