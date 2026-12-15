const SHARED_KEY = Symbol.for('pickprompt.styles');

interface SharedStyles {
  known: Set<string>;
  pending: string[];
}

const shared = globalThis as { [SHARED_KEY]?: SharedStyles };

export const sharedStyles = (shared[SHARED_KEY] ??= { known: new Set(), pending: [] });
