import type { ComponentChildren } from 'preact';
import listItemCss from './ListItem.css';
import { registerStyles } from '../../lib/styles';

registerStyles(listItemCss);

interface ListItemProps {
  children: ComponentChildren;
  icon?: ComponentChildren;
  detail?: ComponentChildren;
  trailing?: ComponentChildren;
  onClick?: () => void;
}

export const ListItem = ({ children, icon, detail, trailing, onClick }: ListItemProps) => {
  const content = (
    <>
      {icon}
      <span class="list-item-text">
        {children}
        {detail && <small>{detail}</small>}
      </span>
      {trailing}
    </>
  );
  if (!onClick) return <div class="list-item">{content}</div>;
  return (
    <button type="button" class="list-item" onClick={onClick}>
      {content}
    </button>
  );
};
