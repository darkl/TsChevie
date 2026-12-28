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
  return new EmbeddedFusion(source, target, fusionEmbedding(source, target, roots));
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
  const [{ Coxeter }, { rootSubsystem }, { RootDatumSubcoset }, { equalMatrices }] =
    await Promise.all([
      import('../../../coxeter/Coxeter.js'),
      import('../../../rootdata/RootSubsystem.js'),
      import('../../../rootdata/RootDatumSubcoset.js'),
      import('../../../algebra/Matrix.js'),
    ]);
  let roots: readonly number[], cartan: readonly (readonly number[])[];
  if (selection instanceof RootDatumSubcoset) {
    if (
      !equalMatrices(selection.parent.W.cartan, target.group.cartan) ||
      !equalMatrices(selection.parent.W.rootdec, target.group.datum.rootdec)
    ) {
      throw new RangeError('The embedded subsystem parent must match the target based root system');
    }
    roots = selection.simpleRootIndices;
    cartan = selection.W.cartan;
  } else {
    const subsystem = rootSubsystem(target.group.datum, selection);
    roots = subsystem.simpleRootIndices;
    cartan = subsystem.W.cartan;
  }
  const source = await weylCharacterTable(new Coxeter(cartan));
  return weylClassFusion(source, target, roots);
}
