import type { RootDatumSubcoset } from '../../rootdata/RootDatumSubcoset.js';
import { snapshotIndices } from '../../coxeter/Words.js';
export { checkedWord } from '../../coxeter/Words.js';

/** Preserve the embedding of an existing subcoset or snapshot the generating
 * roots before loading either the normalizer or the ordinary fusion provider. */
export function subgroupSelection(
  input: readonly number[] | RootDatumSubcoset,
): readonly number[] | RootDatumSubcoset {
  if (input !== null && typeof input === 'object' && 'simpleRootIndices' in input) {
    return input;
  }
  return snapshotIndices(input, 'Subgroup roots');
}
