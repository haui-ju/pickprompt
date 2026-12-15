import { showToast } from '../common/showToast';
import { buildMarkdown, type MarkdownContext } from '../../lib/markdown';
import { MarkdownPreview } from './index';

/** Copies the request as markdown to the clipboard and tells the user what was copied. */
export const copyMarkdown = async (context: MarkdownContext) => {
  const markdown = buildMarkdown(context);
  try {
    await navigator.clipboard.writeText(markdown);
  } catch {
    return showToast('No se pudo copiar', 'El navegador no permite escribir en el portapapeles.', 'error');
  }
  showToast('Copiado como markdown', <MarkdownPreview markdown={markdown} />);
};
