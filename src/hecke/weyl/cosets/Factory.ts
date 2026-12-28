import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { WeylCosetCharacters } from './Types.js';
import type { WeylCosetTable } from './tables/Types.js';

/**
 * Load preferred ordinary extensions of invariant Weyl rows for the normalized
 * diagram action of a root-datum coset. Traces are exact and entrywise; matrices
 * are constructed only by extension.model(). Central-lattice action is inflated
 * from the diagram quotient. Unsupported noncrystallographic actions are rejected.
 */
export async function weylCosetCharacters(coset: RootDatumCoset): Promise<WeylCosetCharacters> {
  const { cosetData } = await import('./Data.js');
  return (await cosetData(coset)).characters;
}
/**
 * Load native ordered twisted classes and preferred character rows, with exact
 * W-centralizers and class powers into the actual target coset. Axes are lazy
 * and indexed by component cycles; no Cartesian catalog or Weyl group is enumerated.
 */
export async function weylCosetTable(coset: RootDatumCoset): Promise<WeylCosetTable> {
  const { cosetData } = await import('./Data.js');
  const [{ context, characters }, { nativeCosetTable }] = await Promise.all([
    cosetData(coset),
    import('./tables/Table.js'),
  ]);
  return nativeCosetTable(context, characters, weylCosetTable);
}
