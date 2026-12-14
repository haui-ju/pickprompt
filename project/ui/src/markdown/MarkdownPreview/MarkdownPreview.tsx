const MAX_PREVIEW = 240;

export const MarkdownPreview = ({ markdown }: { markdown: string }) => (
  <pre class="markdown-preview">{markdown.slice(0, MAX_PREVIEW)}</pre>
);
