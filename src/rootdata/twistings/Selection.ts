import { RootDatum } from '../RootDatum.js';

/** Verify the actual paired embedding, retaining the full ambient lattice owner. */
export function embeddedTwistingRoots(
  W: RootDatum,
  input: readonly number[] | RootDatum,
): number[] {
  if (!(input instanceof RootDatum)) {
    return Array.from(input);
  }
  if (input.rank !== W.rank) {
    throw new RangeError('An embedded subsystem must retain the full ambient lattice rank');
  }
  const locate = new Map(W.roots.map((root, i) => [root.join(','), i]));
  return input.simpleroots.map((root, i) => {
    const index = locate.get(root.join(','));
    if (
      index === undefined ||
      !W.coroots[index].every((entry, j) => entry === input.simplecoroots[i][j])
    ) {
      throw new RangeError('Subsystem roots and paired coroots must be embedded in the parent');
    }
    return index;
  });
}
