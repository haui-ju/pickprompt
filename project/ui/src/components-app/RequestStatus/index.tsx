import type { AnswerBlock } from '@pickprompt/common/answerBlock';

import { AnswerBlocks } from '../AnswerBlocks';
import { LiveActivity } from '../LiveActivity';
import { useStore } from '../../lib/store';
import requestStatusCss from './RequestStatus.css';
import { registerStyles } from '../../lib/styles';
import { outcomeStore } from '../../global-store/request/outcomeStore';

registerStyles(requestStatusCss);

const isFormatted = (blocks?: AnswerBlock[]): blocks is AnswerBlock[] =>
  !!blocks && (blocks.length > 1 || blocks.some(block => block.type !== 'text'));

export const RequestStatus = () => {
  const live = useStore(outcomeStore, state => state.live);
  const result = useStore(outcomeStore, state => state.result);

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
