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
