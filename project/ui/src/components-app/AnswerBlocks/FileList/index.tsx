import type { AnswerFile } from '@pickprompt/common/answerBlock';

import { ListItem } from '../../../components/ListItem';
import fileListCss from './FileList.css';
import { registerStyles } from '../../../lib/styles';

registerStyles(fileListCss);

interface FileListProps {
  items: AnswerFile[];
  more: number;
  onOpen: (file: string, line?: number) => void;
}

export const FileList = ({ items, more, onOpen }: FileListProps) => (
  <div class="file-list">
    {items.map(({ file, line, note }) => (
      <ListItem
        key={`${file}:${line}`}
        detail={note}
        trailing={<span class="file-open">Abrir ↗</span>}
        onClick={() => onOpen(file, line)}
      >
        <span class="file-name">{[file, line].filter(Boolean).join(':')}</span>
      </ListItem>
    ))}
    {more > 0 && <small class="answer-more">… {more} archivos más</small>}
  </div>
);
