import { dispatch, type Providers } from './Dispatch.js';
import type { OrdinaryCharacterSelector, OrdinaryGroup, OrdinarySelectorOptions } from './Types.js';
import type { ordinaryTypeABranches } from './type-a/Branches.js';
import type { OrdinaryTypeAChoice } from './type-a/Types.js';

// Literal module specifiers let bundlers discover every split point statically.
// No promise is created, and no provider is initialized, while listing groups.
const providers: Providers<Promise<OrdinaryCharacterSelector>> = {
  rationalTorus: async (...args) => (await import('./RationalTorus.js')).rationalTorus(...args),
  typeA: async (...args) => (await import('./type-a/Catalog.js')).typeA(...args),
  linear: async (...args) => (await import('./Linear.js')).linear(...args),
  reciprocal: async (...args) => (await import('./Reciprocal.js')).reciprocal(...args),
  symplecticSelector: async (...args) =>
    (await import('./symplectic/Values.js')).symplecticSelector(...args),
  orthogonalSelector: async (...args) =>
    (await import('./orthogonal/Values.js')).orthogonalSelector(...args),
  triality: async (...args) => (await import('./triality/Catalog.js')).triality(...args),
  regularSpin: async (...args) => (await import('./spin/RegularSpin.js')).regularSpin(...args),
  generalSpin: async (...args) => (await import('./spin/GeneralSpin.js')).generalSpin(...args),
  spin: async (...args) => (await import('./spin/Catalog.js')).spin(...args),
  plane: async (...args) => (await import('./Plane.js')).plane(...args),
  suzuki: async (...args) => (await import('./exceptional/Suzuki.js')).suzuki(...args),
  splitG2: async (...args) => (await import('./exceptional/G2.js')).splitG2(...args),
  reeG2: async (...args) => (await import('./exceptional/ReeG2.js')).reeG2(...args),
  reeF4: async (...args) => (await import('./exceptional/ReeF4.js')).reeF4(...args),
  splitF4: async (...args) => (await import('./exceptional/F4.js')).splitF4(...args),
  tits: async (...args) => (await import('./exceptional/Tits.js')).tits(...args),
  e6: async (...args) => (await import('./exceptional/E6.js')).e6(...args),
  e7: async (...args) => (await import('./exceptional/E7.js')).e7(...args),
  e8: async (...args) => (await import('./exceptional/E8.js')).e8(...args),
};

/**
 * Load the requested provider and open its synchronous symbolic selector.
 * The group is plain replay data. Snapshot nested matrices before waiting for code.
 * @throws RangeError for the same invalid requests as ordinaryCharacterSelector.
 */
export async function loadOrdinaryCharacterSelector(
  input: OrdinaryGroup,
  limits: OrdinarySelectorOptions = {},
): Promise<OrdinaryCharacterSelector> {
  return dispatch(structuredClone(input), { ...limits }, providers);
}

/** Resolve all attainable determinant branches after changing size or central data. */
export async function loadOrdinaryTypeABranches(
  ...args: Parameters<typeof ordinaryTypeABranches>
): Promise<readonly OrdinaryTypeAChoice[]> {
  const { ordinaryTypeABranches: resolve } = await import('./type-a/Branches.js');
  return resolve(...args);
}
