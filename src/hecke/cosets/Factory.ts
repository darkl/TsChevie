import type { HeckeFactorOptions } from '../characters/HeckeCharacterTypes.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { HeckeCosetOptions, HeckeCosetTable } from './Types.js';

/**
 * Load native generic Hecke coset traces and sparse intertwiners. Ordered
 * parameters must be invariant under the normalized forward diagram action.
 * Root choices are per component cycle. Matrices are constructed only by model().
 * Specialization keeps generic labels without asserting singular irreducibility.
 */
export async function heckeCosetTable(
  algebra: HeckeAlgebra,
  coset: RootDatumCoset,
  options: HeckeCosetOptions = {},
): Promise<HeckeCosetTable> {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Supply a Hecke coset option record');
  }
  const snapshot = { ...options };
  if (options.factors !== undefined) {
    if (!Array.isArray(options.factors)) {
      throw new RangeError('Supply one option record per component cycle');
    }
    snapshot.factors = Object.freeze(
      Array.from(options.factors, (f: HeckeFactorOptions) => {
        if (f === null || typeof f !== 'object' || Array.isArray(f)) {
          throw new RangeError('Every coset factor must be an option record');
        }
        return Object.freeze({ ...f });
      }),
    );
  }
  const { genericCosetTable } = await import('./Table.js');
  return genericCosetTable(algebra, coset, Object.freeze(snapshot));
}
