import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { WeylCosetCharacters } from './Types.js';
import type { CosetContext } from './Context.js';

/** Load the common based coset decomposition for ordinary and generic providers. */
export async function cosetData(
  coset: RootDatumCoset,
): Promise<{ readonly characters: WeylCosetCharacters; readonly context: CosetContext }> {
  const [{ Coxeter }, { weylCharacterTable }, { cosetContext }, { preferredCharacters }] =
    await Promise.all([
      import('../../../coxeter/Coxeter.js'),
      import('../WeylCharacterTable.js'),
      import('./Orbits.js'),
      import('./Characters.js'),
    ]);
  const ordinary = await weylCharacterTable(new Coxeter(coset.W.cartan));
  const context = await cosetContext(coset, ordinary);
  return { context, characters: preferredCharacters(coset, context) };
}
