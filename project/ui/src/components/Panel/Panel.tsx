import type { ComponentChildren } from 'preact';

export const Panel = ({ children }: { children: ComponentChildren }) => <div class="surface panel">{children}</div>;
