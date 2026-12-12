import type { ComponentChildren } from 'preact';

export const EmptyState = ({ children }: { children: ComponentChildren }) => <p class="empty-state">{children}</p>;
