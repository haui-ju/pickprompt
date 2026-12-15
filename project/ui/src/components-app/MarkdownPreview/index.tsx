import markdownPreviewCss from './MarkdownPreview.css';
import { registerStyles } from '../../lib/styles';

registerStyles(markdownPreviewCss);

const MAX_PREVIEW = 240;

export const MarkdownPreview = ({ markdown }: { markdown: string }) => (
  <pre class="markdown-preview">{markdown.slice(0, MAX_PREVIEW)}</pre>
);
