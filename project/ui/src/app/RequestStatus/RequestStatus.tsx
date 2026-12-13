import type { AnswerBlock } from '@pickprompt/common/answerBlock';

import { AnswerBlocks } from '../AnswerPanel/blocks/AnswerBlocks';
import { LiveActivity } from '../LiveActivity';
import { requestStore } from '../store/requestStore';
import { useStore } from '../store/useStore';

const isFormatted = (blocks?: AnswerBlock[]): blocks is AnswerBlock[] =>
  !!blocks && (blocks.length > 1 || blocks.some(block => block.type !== 'text'));

export const RequestStatus = () => {
  const live = useStore(requestStore, state => state.live);
  const result = useStore(requestStore, state => state.result);

  const outcome = () => {
    if (!result) return null;
    if (!isFormatted(result.blocks)) return <div class={`status ${result.status}`}>{result.message}</div>;
    return (
      <div class={`status status-formatted ${result.status}`}>
        <strong>Hecho</strong>
        <AnswerBlocks blocks={result.blocks} />
      </div>
    );
  };

  return (
    <>
      {live && <LiveActivity live={live} />}
      {outcome()}
    </>
  );
};
