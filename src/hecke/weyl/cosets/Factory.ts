import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { WeylCosetCharacters } from './Types.js';

/**
 * Load preferred ordinary extensions of invariant Weyl rows for the normalized
 * diagram action of a root-datum coset. Traces are exact and entrywise; matrices
 * are constructed only by extension.model(). Central-lattice action is inflated
 * from the diagram quotient. Unsupported noncrystallographic actions are rejected.
 */
export async function weylCosetCharacters(coset: RootDatumCoset): Promise<WeylCosetCharacters> {
  const [{ Coxeter }, { weylCharacterTable }, { cosetContext }, { preferredCharacters }] =
    await Promise.all([
      import('../../../coxeter/Coxeter.js'),
      import('../WeylCharacterTable.js'),
      import('./Orbits.js'),
      import('./Characters.js'),
    ]);
  const ordinary = await weylCharacterTable(new Coxeter(coset.W.cartan));
  return preferredCharacters(coset, await cosetContext(coset, ordinary));
}
