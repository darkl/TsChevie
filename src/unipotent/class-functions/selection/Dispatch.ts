import { enumerationBudget } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { OrdinaryGroup, OrdinarySelectorOptions } from './Types.js';

/** Type-only references keep the dispatch table independent of provider initialization. */
interface NativeProviders {
  readonly rationalTorus: typeof import('./RationalTorus.js').rationalTorus;
  readonly typeA: typeof import('./type-a/Catalog.js').typeA;
  readonly linear: typeof import('./Linear.js').linear;
  readonly reciprocal: typeof import('./Reciprocal.js').reciprocal;
  readonly symplecticSelector: typeof import('./symplectic/Values.js').symplecticSelector;
  readonly orthogonalSelector: typeof import('./orthogonal/Values.js').orthogonalSelector;
  readonly triality: typeof import('./triality/Catalog.js').triality;
  readonly regularSpin: typeof import('./spin/RegularSpin.js').regularSpin;
  readonly generalSpin: typeof import('./spin/GeneralSpin.js').generalSpin;
  readonly spin: typeof import('./spin/Catalog.js').spin;
  readonly plane: typeof import('./Plane.js').plane;
  readonly suzuki: typeof import('./exceptional/Suzuki.js').suzuki;
  readonly splitG2: typeof import('./exceptional/G2.js').splitG2;
  readonly reeG2: typeof import('./exceptional/ReeG2.js').reeG2;
  readonly reeF4: typeof import('./exceptional/ReeF4.js').reeF4;
  readonly splitF4: typeof import('./exceptional/F4.js').splitF4;
  readonly tits: typeof import('./exceptional/Tits.js').tits;
  readonly e6: typeof import('./exceptional/E6.js').e6;
  readonly e7: typeof import('./exceptional/E7.js').e7;
  readonly e8: typeof import('./exceptional/E8.js').e8;
}

export type Providers<T> = {
  readonly [K in keyof NativeProviders]: (...args: Parameters<NativeProviders[K]>) => T;
};

// A worker can receive stale options when the user switches groups.
// Reject them before deriving either a field condition or a replay key.
const determinantOptions = ['dimension', 'fieldIndex'];
const symplecticOptions = ['rank', 'characteristic', 'qMod4'];
const spinOptions = ['dimension', 'form', 'sector', 'qMod8', 'characteristic'];
const options: Record<OrdinaryGroup['kind'], readonly string[]> = {
  torus: ['frobenius'],
  sl: determinantOptions,
  su: determinantOptions,
  psl: determinantOptions,
  psu: determinantOptions,
  pgl: determinantOptions,
  pgu: determinantOptions,
  'type-a': [...determinantOptions, 'form', 'kernelOrder', 'kernelCoordinates', 'frobenius'],
  gl: ['dimension'],
  gu: ['dimension'],
  gsp: symplecticOptions,
  psp: symplecticOptions,
  pgsp: symplecticOptions,
  sp: ['rank', 'characteristic'],
  'so-odd': ['rank'],
  orthogonal: ['group', 'form', 'dimension', 'characteristic', 'qMod4'],
  spin: spinOptions,
  'regular-spin': ['dimension', 'form', 'qMod8', 'characteristic'],
  gspin: ['dimension', 'form', 'qMod8', 'characteristic'],
  omega: spinOptions,
  pomega: spinOptions,
  'half-spin': [
    ...spinOptions,
    'quotient',
    'volume',
    'coveringSign',
    'fixedDimension',
    'dualFixedRank',
  ],
  'half-spin-image': [...spinOptions, 'quotient'],
  plane: ['group', 'form', 'qMod4'],
  suzuki: ['mParity'],
  'ree-g2': ['mParity'],
  'ree-f4': ['mParity'],
  f4: ['qMod12'],
  g2: ['characteristic', 'qMod3', 'qMod4'],
  triality: [
    'isogeny',
    'orientation',
    'centralFrobenius',
    'characteristic',
    'simpleRoots',
    'simpleCoroots',
    'frobenius',
  ],
  tits: [],
  e6: ['form', 'isogeny', 'characteristic', 'qMod3'],
  e7: ['isogeny', 'characteristic', 'qMod3', 'qMod12'],
  e8: ['qMod15', 'qMod60'],
};

/** Synchronous and deferred openings share all option checks and the group partition. */
export function dispatch<T>(
  input: OrdinaryGroup,
  limits: OrdinarySelectorOptions,
  providers: Providers<T>,
): T {
  const group = Object.freeze({ ...input });
  if (!Object.hasOwn(options, group.kind)) {
    throw new RangeError('Unsupported ordinary selection group');
  }
  for (const key of Object.keys(group)) {
    if (key !== 'kind' && !options[group.kind].includes(key)) {
      throw new RangeError('Unexpected option ' + key + ' for ' + group.kind);
    }
  }

  const { maximumTerms } = limits;
  if (maximumTerms !== undefined) {
    if (!('dimension' in group) && !('rank' in group)) {
      throw new RangeError('maximumTerms applies to type A, symplectic and orthogonal expansions');
    }
    enumerationBudget(maximumTerms, 'maximumTerms');
  }

  switch (group.kind) {
    case 'torus':
      return providers.rationalTorus(group);
    case 'sl':
    case 'su':
    case 'psl':
    case 'psu':
    case 'pgl':
    case 'pgu':
    case 'type-a':
      return providers.typeA(group, limits);
    case 'gl':
    case 'gu':
      if (!Number.isSafeInteger(group.dimension) || group.dimension < 1) {
        throw new RangeError('Choose a positive dimension');
      }
      return providers.linear(group, maximumTerms);
    case 'gsp':
    case 'psp':
    case 'pgsp':
    case 'sp':
    case 'so-odd':
      if (!Number.isSafeInteger(group.rank) || group.rank < 1) {
        throw new RangeError('Choose a positive rank');
      }
      if (group.kind === 'sp' || group.kind === 'so-odd') {
        return providers.reciprocal(group, maximumTerms);
      }
      return providers.symplecticSelector(group, maximumTerms);
    case 'orthogonal':
      return providers.orthogonalSelector(group, maximumTerms);
    case 'triality':
      return providers.triality(group);
    case 'regular-spin':
    case 'gspin':
    case 'spin':
    case 'omega':
    case 'pomega':
    case 'half-spin':
    case 'half-spin-image':
      // The vector isogeny and its central torus already determine the
      // rational group at two. Load only the corresponding provider.
      if ('characteristic' in group) {
        return providers.orthogonalSelector(group, maximumTerms);
      }
      if (group.kind === 'regular-spin') {
        return providers.regularSpin(group, maximumTerms);
      }
      if (group.kind === 'gspin') {
        return providers.generalSpin(group, maximumTerms);
      }
      return providers.spin(group, maximumTerms);
    case 'plane':
      return providers.plane(group);
    case 'suzuki':
      return providers.suzuki(group);
    case 'g2':
      return providers.splitG2(group);
    case 'ree-g2':
      return providers.reeG2(group);
    case 'ree-f4':
      return providers.reeF4(group);
    case 'f4':
      return providers.splitF4(group);
    case 'tits':
      return providers.tits(group);
    case 'e6':
      return providers.e6(group);
    case 'e7':
      return providers.e7(group);
    case 'e8':
      return providers.e8(group);
  }
}
