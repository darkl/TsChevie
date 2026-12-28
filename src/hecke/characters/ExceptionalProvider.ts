import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type {
  HeckeCharacterProvider,
  HeckeCharacterProviderFactory,
  HeckeFactorOptions,
} from './HeckeCharacterTypes.js';

/** Load just one exceptional trace provider; preserve synchronous table APIs. */
export async function exceptionalHeckeProvider(
  algebra: HeckeAlgebra,
  options: HeckeFactorOptions = {},
): Promise<HeckeCharacterProvider> {
  const components = algebra.group.cartantype;
  if (components.length !== 1) {
    throw new RangeError('An exceptional provider requires one component');
  }
  const [type, frame] = components[0];
  let create: HeckeCharacterProviderFactory;
  if (type === 'G' && frame.length === 2) {
    create = (await import('./G2CharacterProvider.js')).g2CharacterProvider;
  } else if (type === 'F' && frame.length === 4) {
    create = (await import('./f4/F4CharacterProvider.js')).f4CharacterProvider;
  } else if (type === 'E' && frame.length === 6) {
    create = (await import('./e6/E6CharacterProvider.js')).e6CharacterProvider;
  } else if (type === 'E' && frame.length === 7) {
    create = (await import('./e7/E7CharacterProvider.js')).e7CharacterProvider;
  } else if (type === 'E' && frame.length === 8) {
    create = (await import('./e8/E8CharacterProvider.js')).e8CharacterProvider;
  } else {
    throw new RangeError('Unsupported finite crystallographic Hecke component');
  }
  const provider = create(algebra, options);
  if (provider === undefined) {
    throw new Error('Missing exceptional Hecke provider');
  }
  return provider;
}
