/**
 * Format a partition in the compact CHEVIE convention: 321 for [3,2,1],
 * or (10,2) when a part has multiple digits. Preserve the supplied order;
 * an empty partition has the empty label used in unitary relative parameters.
 */
export function partitionName(parts: readonly number[]): string {
  if (parts.some((part) => part >= 10)) {
    return `(${parts.join(',')})`;
  }

  return parts.join('');
}
