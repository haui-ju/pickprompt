/** The value that appears most often; on a tie, the one that appeared first. */
export const mostFrequent = <Value>(values: Value[]): Value | undefined => {
  const counts = new Map<Value, number>();
  values.forEach(value => counts.set(value, (counts.get(value) ?? 0) + 1));
  let best: Value | undefined;
  let bestCount = 0;
  counts.forEach((count, value) => {
    if (count <= bestCount) return;
    best = value;
    bestCount = count;
  });
  return best;
};
