const IDENTIFIER = /[A-Za-z_$][\w$]*/g;

const known = new Map<string, Set<string>>();

/** Lists the distinct identifiers a source mentions, computed once per source. */
export const identifiersOf = (source: string) => {
  const cached = known.get(source);
  if (cached) return cached;
  const identifiers = new Set(source.match(IDENTIFIER));
  known.set(source, identifiers);
  return identifiers;
};
