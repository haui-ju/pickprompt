import type { ComponentChildren } from 'preact';
import kbdCss from './Kbd.css';
import { registerStyles } from '../../lib/styles';

registerStyles(kbdCss);

export const Kbd = ({ children }: { children: ComponentChildren }) => <kbd class="kbd">{children}</kbd>;
