const PATTERN = /^(https?):\/\/([^:/]+)(?::(\d+|\*))?$/;

const matches = (pattern: string, origin: string) => {
  if (pattern === '*') return origin !== 'null';
  const [, scheme, host, port] = PATTERN.exec(pattern) ?? [];
  const [, originScheme, originHost, originPort] = PATTERN.exec(origin) ?? [];
  if (!scheme || scheme !== originScheme || host !== originHost) return false;
  return port === '*' || port === originPort;
};

export const createOriginMatcher =
  (patterns: string[]) =>
  (origin: string | undefined): origin is string =>
    origin !== undefined && patterns.some(pattern => matches(pattern, origin));
