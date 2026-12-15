import { CodeBlock } from '../../../components/CodeBlock';
import { Collapsible } from '../../../components/Collapsible';
import endpointBlockCss from './EndpointBlock.css';
import { registerStyles } from '../../../lib/styles';

registerStyles(endpointBlockCss);

interface EndpointBlockProps {
  method: string;
  url: string;
  excerpt: string;
  more: number;
}

export const EndpointBlock = ({ method, url, excerpt, more }: EndpointBlockProps) => (
  <Collapsible
    title={
      <span class="endpoint-title">
        <strong>{method}</strong> {url}
      </span>
    }
  >
    <CodeBlock title={`${method} ${url}`} code={excerpt} />
    {more > 0 && <small class="answer-more">… {more} líneas más</small>}
  </Collapsible>
);
