import type { RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import { weylCharacterTable } from '../WeylCharacterTable.js';
import type { WeylCharacterTable } from '../Types.js';
import type { WeylClassFusion } from './Types.js';

/**
 * Certify a reflection-subgroup embedding from actual target roots, one
 * per source simple generator in its original order. Paired Cartan entries
 * and the full root action are checked. The returned fusion is synchronous
 * and lazy; no ordinary character values are needed to identify classes.
 */
export async function weylClassFusion(
  source: WeylCharacterTable,
  target: WeylCharacterTable,
  simpleRootImages: readonly number[],
): Promise<WeylClassFusion> {
  const roots = Object.freeze(Array.from(simpleRootImages));
  const [{ fusionEmbedding }, { EmbeddedFusion }] = await Promise.all([
    import('./Embedding.js'),
    import('./ClassFusion.js'),
  ]);
  return new EmbeddedFusion(source, target, fusionEmbedding(source.group, target.group, roots));
}

/**
 * Generate a reflection subsystem from ambient root indices and derive its
 * source table and embedding. Simple-root inputs retain their supplied order;
 * arbitrary generating roots use the existing canonical positive subsystem base.
 * An existing RootDatumSubcoset supplies that actual base directly. Its parent
 * must have the same based root system as the target; Frobenius is not used
 * for this ordinary Weyl-group fusion.
 */
export async function weylSubgroupFusion(
  target: WeylCharacterTable,
  input: readonly number[] | RootDatumSubcoset,
): Promise<WeylClassFusion> {
  let selection = input;
  if ('length' in input) {
    selection = Object.freeze(Array.from(input));
  }
  const [{ subgroupEmbedding }, { EmbeddedFusion }] = await Promise.all([
    import('./Embedding.js'),
    import('./ClassFusion.js'),
  ]);
  const data = subgroupEmbedding(target.group, selection),
    source = await weylCharacterTable(data.group);
  return new EmbeddedFusion(source, target, data.embedding);
}
