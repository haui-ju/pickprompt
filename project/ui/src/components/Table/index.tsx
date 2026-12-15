import type { ComponentChildren } from 'preact';
import tableCss from './Table.css';
import { registerStyles } from '../../lib/styles';

registerStyles(tableCss);

export const Table = ({ children }: { children: ComponentChildren }) => (
  <table class="table">
    <tbody>{children}</tbody>
  </table>
);
