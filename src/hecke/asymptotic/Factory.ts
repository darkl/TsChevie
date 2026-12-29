import type { AsymptoticHeckeAlgebra } from './Algebra.js';
import type { AsymptoticCharacterTable, AsymptoticCharacterTableOptions } from './Types.js';
import type { KazhdanLusztigBasis } from '../KazhdanLusztigBasis.js';
import type { HeckeCharacterAsymptotics, HeckeCharacterAsymptoticsOptions } from './Types.js';

/** Load native character a/A endpoints and indexed Lusztigaw/LusztigAw vectors.
 * Endpoints support compatible positive integral weights. Virtual vectors
 * require equal weights or certified dihedral/F4 factors on each component;
 * unequal vectors are signed weighted extensions. Traces load only on request.
 * Root choices follow the existing native generic provider conventions. */
export async function heckeCharacterAsymptotics(
  basis: KazhdanLusztigBasis,
  options: HeckeCharacterAsymptoticsOptions = {},
): Promise<HeckeCharacterAsymptotics> {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Supply a character asymptotics option record');
  }
  const snapshot = Object.freeze({ ...options });
  const { characterAsymptotics } = await import('./Characters.js');
  return characterAsymptotics(basis, snapshot);
}

/** Load native J characters and on-demand rational models on certified domains.
 * Character entries transpose Lusztigaw, with the dagger C-prime normalization.
 * Models factor the inverse at v=1 through signed cyclic left cells and preserve the
 * generic model's root choice before specialization. Full-parent order and
 * linear-system allowances are computational guards, not theorem hypotheses.
 * @throws RangeError for invalid options, an exceeded allowance or an
 * unsupported existing generic model. For F4 pass { maximumElements: 1152 }.
 * No singular-parameter irreducibility is asserted. */
export async function asymptoticCharacterTable(
  algebra: AsymptoticHeckeAlgebra,
  options: AsymptoticCharacterTableOptions = {},
): Promise<AsymptoticCharacterTable> {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Supply an asymptotic character-table option record');
  }
  const snapshot = Object.freeze({ ...options });
  const { lusztigHomomorphism } = await import('./LusztigHomomorphism.js');
  const phi = lusztigHomomorphism(algebra, snapshot);
  const { asymptoticTable } = await import('./modules/Table.js');
  return asymptoticTable(phi, snapshot);
}
