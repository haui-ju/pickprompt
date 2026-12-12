import type { ComponentChildren } from 'preact';

export const Table = ({ children }: { children: ComponentChildren }) => (
  <table class="table">
    <tbody>{children}</tbody>
  </table>
);
