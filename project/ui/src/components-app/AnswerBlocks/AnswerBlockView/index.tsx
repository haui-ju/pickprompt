import type { AnswerBlock } from '@pickprompt/common/answerBlock';
import type { ComponentChildren } from 'preact';

import { CodeBlock } from '../../../components/CodeBlock';
import { Collapsible } from '../../../components/Collapsible';
import { Notice } from '../../../components/Notice';
import { Table } from '../../../components/Table';
import { EndpointBlock } from '../EndpointBlock';
import { FileList } from '../FileList';
import { QuestionBlock } from '../QuestionBlock';
import { InlineText } from './InlineText';
import answerBlockViewCss from './AnswerBlockView.css';
import { registerStyles } from '../../../lib/styles';

registerStyles(answerBlockViewCss);

interface AnswerBlockViewProps {
  block: AnswerBlock;
  onOpen: (file: string, line?: number) => void;
}

type Views = {
  [Type in AnswerBlock['type']]: (
    block: Extract<AnswerBlock, { type: Type }>,
    props: AnswerBlockViewProps,
  ) => ComponentChildren;
};

const VIEWS: Views = {
  conclusion: ({ content }) => (
    <p class="answer-conclusion">
      <InlineText content={content} />
    </p>
  ),
  text: ({ content }) => (
    <p class="answer-text">
      <InlineText content={content} />
    </p>
  ),
  warning: ({ content }) => (
    <Notice tone="warning">
      <InlineText content={content} />
    </Notice>
  ),
  section: ({ title }) => <h3 class="answer-section">{title}</h3>,
  list: ({ items }) => (
    <ul class="answer-list">
      {items.map((item, index) => (
        <li key={index}>
          <InlineText content={item} />
        </li>
      ))}
    </ul>
  ),
  table: ({ header, rows, more }) => (
    <div>
      <Table>
        {[header, ...rows].map((row, index) => (
          <tr key={index} class={index === 0 ? 'answer-table-header' : undefined}>
            {row.map((cell, column) => (
              <td key={column}>
                <InlineText content={cell} />
              </td>
            ))}
          </tr>
        ))}
      </Table>
      {more > 0 && <small class="answer-more">… {more} filas más</small>}
    </div>
  ),
  code: ({ language, code, more }) => (
    <Collapsible title={`Código ${language}`.trim()}>
      <CodeBlock title={language || 'código'} code={code} />
      {more > 0 && <small class="answer-more">… {more} líneas más</small>}
    </Collapsible>
  ),
  endpoint: block => <EndpointBlock {...block} />,
  files: ({ items, more }, { onOpen }) => <FileList items={items} more={more} onOpen={onOpen} />,
  question: ({ text, options }) => <QuestionBlock text={text} options={options} />,
};

export const AnswerBlockView = (props: AnswerBlockViewProps) => {
  const view = VIEWS[props.block.type] as (block: AnswerBlock, viewProps: AnswerBlockViewProps) => ComponentChildren;
  return <>{view(props.block, props)}</>;
};
