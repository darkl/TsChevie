import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import {
  spinExtensionPresentation,
  type SpinExtensionPresentation,
} from '../irreducible/spin/SpinExtension.js';
import { triality } from './triality/Catalog.js';
export type * from './triality/Types.js';
import { orthogonalSelector } from './orthogonal/Values.js';
import { tits } from './exceptional/Tits.js';
import { exceptionalCentres } from './exceptional/Centres.js';
import { symplecticSelector } from './symplectic/Values.js';
import { enumerationBudget } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { typeA } from './type-a/Catalog.js';
import { spin } from './spin/Catalog.js';
import { regularSpin } from './spin/RegularSpin.js';
import { generalSpin } from './spin/GeneralSpin.js';
import { reciprocal } from './Reciprocal.js';
import { reeG2, reeF4, splitF4 } from './exceptional/F4AndRee.js';
import { e8 } from './exceptional/E8.js';
import { linear } from './Linear.js';
import { orbital, splitG2 } from './Tori.js';
import { rationalTorus } from './RationalTorus.js';
import type { OrdinaryGroup, OrdinaryCharacterSelector, OrdinarySelectorOptions } from './Types.js';

export type * from './orthogonal/Types.js';
export type * from './exceptional/Types.js';
export * from './exceptional/ComponentTransport.js';
export type * from './symplectic/Types.js';
export type * from './type-a/Types.js';
export type { OrdinaryTypeAInput } from './type-a/Branches.js';
export {
  ordinaryTypeABranches,
  ordinarySelectionGroups,
  type OrdinaryGroupChoice,
} from './Field.js';
export type * from './spin/Types.js';
export * from './transport/index.js';
export type * from './Types.js';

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

/**
 * Open a symbolic catalog on a field branch, retaining its native parameter order.
 * Pass the returned IDs to expression before choosing q. The result can be sent from a worker as JSON.
 * For type A, symplectic and orthogonal groups, maximumTerms controls the native expansion separately from message paging.
 * @throws RangeError for incompatible group, size or field options.
 * @example
 * const picker=ordinaryCharacterSelector({kind:'gl',dimension:3});
 * picker.classes({limit:1}).items[0].capacities[0].required; // 3
 */
export function ordinaryCharacterSelector(
  input: OrdinaryGroup,
  limits: OrdinarySelectorOptions = {},
): OrdinaryCharacterSelector {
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
    if (
      !('fieldIndex' in group) &&
      !['gl', 'gu', 'sp', 'gsp', 'psp', 'pgsp', 'orthogonal', 'gspin', 'regular-spin'].includes(
        group.kind,
      )
    ) {
      throw new RangeError('maximumTerms applies to type A, symplectic and orthogonal expansions');
    }
    enumerationBudget(maximumTerms, 'maximumTerms');
  }

  switch (group.kind) {
    case 'torus':
      return rationalTorus(group);
    case 'sl':
    case 'su':
    case 'psl':
    case 'psu':
    case 'pgl':
    case 'pgu':
    case 'type-a':
      return typeA(group, limits);
    case 'gl':
    case 'gu':
      if (!Number.isSafeInteger(group.dimension) || group.dimension < 1) {
        throw new RangeError('Choose a positive dimension');
      }
      return linear(group, maximumTerms);
    case 'gsp':
    case 'psp':
    case 'pgsp':
    case 'sp':
    case 'so-odd':
      if (!Number.isSafeInteger(group.rank) || group.rank < 1) {
        throw new RangeError('Choose a positive rank');
      }
      if (group.kind === 'sp' || group.kind === 'so-odd') {
        return reciprocal(group, maximumTerms);
      }
      return symplecticSelector(group, maximumTerms);
    case 'orthogonal':
      return orthogonalSelector(group, maximumTerms);
    case 'triality':
      return triality(group);
    case 'regular-spin':
      return regularSpin(group, maximumTerms);
    case 'gspin':
      return generalSpin(group, maximumTerms);
    case 'spin':
    case 'omega':
    case 'pomega':
    case 'half-spin':
    case 'half-spin-image':
      return spin(group);
    case 'plane':
    case 'suzuki':
      return orbital(group);
    case 'g2':
      return splitG2(group);
    case 'ree-g2':
      return reeG2(group);
    case 'ree-f4':
      return reeF4(group);
    case 'f4':
      return splitF4(group);
    case 'tits':
      return tits(group);
    case 'e6':
    case 'e7':
      return exceptionalCentres(group);
    case 'e8':
      return e8(group);
  }
}

/** A field branch together with optional marked central cocharacters in Y. */
export type OrdinarySpinExtensionOptions = OrdinarySelectorOptions & {
  readonly centralBasis?: SpinExtensionPresentation['centralBasis'];
} & ({ readonly qMod8: 1 | 3 | 5 | 7 } | { readonly characteristic: 2 });

/** Recognize the paired lattice and full Frobenius in marked B or D order.
 * The catalog uses the recognized physical coordinates. The returned maps
 * convert weights and points between that frame and the supplied datum.
 * @throws RangeError for an incompatible lattice, graph action or field branch.
 * @example ordinarySpinExtensionSelector(rootdatum('gpin-',8), {qMod8:3})
 */
export function ordinarySpinExtensionSelector(
  input: RootDatum | RootDatumCoset,
  options: OrdinarySpinExtensionOptions,
): OrdinaryCharacterSelector & { readonly presentation: SpinExtensionPresentation } {
  const { centralBasis, maximumTerms, ...branch } = options;
  const presentation = spinExtensionPresentation(input, centralBasis);
  const { dimension, form } = presentation;
  let group: OrdinaryGroup = { ...branch, kind: 'gspin', dimension, form };
  if (presentation.centralBasis.length === 2) {
    group = { ...branch, kind: 'regular-spin', dimension, form };
  }
  const catalog = ordinaryCharacterSelector(group, {
    ...(maximumTerms !== undefined && { maximumTerms }),
  });
  return { ...catalog, presentation };
}
