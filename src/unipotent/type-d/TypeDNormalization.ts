/**
 * Restrict characteristic-two twisted D tables by their cuspidal source.
 * Shoji's generalized Green normalization and positive one-cycle restriction
 * propagate the ordered D4 comparison through its complete relative B series.
 * The next source has rank 16 and requires a separate cuspidal comparison.
 * See docs/even-twisted-d-normalization.md for conventions and proof.
 */
export function twistedDValueRestriction(rank: number): string | undefined {
  const firstUnnormalizedSource = 4 * 2 ** 2;
  if (rank >= firstUnnormalizedSource) {
    return (
      'Characteristic-two twisted D values require the normalized cuspidal source of rank ' +
      firstUnnormalizedSource
    );
  }
  return undefined;
}
