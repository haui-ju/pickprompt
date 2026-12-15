import type { ComponentChildren } from 'preact';
import emptyStateCss from './EmptyState.css';
import { registerStyles } from '../../lib/styles';

registerStyles(emptyStateCss);

export const EmptyState = ({ children }: { children: ComponentChildren }) => <p class="empty-state">{children}</p>;
