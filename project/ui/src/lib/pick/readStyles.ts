const MAX_VALUE = 200;

export const readStyles = (element: Element, properties?: string[]) => {
  if (!properties?.length) return undefined;
  const computed = getComputedStyle(element);
  const entries = properties
    .map(name => [name, computed.getPropertyValue(name).slice(0, MAX_VALUE)] as const)
    .filter(([, value]) => value);
  return entries.length ? Object.fromEntries(entries) : undefined;
};
