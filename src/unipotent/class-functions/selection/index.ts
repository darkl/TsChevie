import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import {
  spinExtensionPresentation,
  type SpinExtensionPresentation,
} from '../irreducible/spin/SpinExtension.js';
import { rationalTorus } from './RationalTorus.js';
import { typeA } from './type-a/Catalog.js';
import { linear } from './Linear.js';
import { reciprocal } from './Reciprocal.js';
import { symplecticSelector } from './symplectic/Values.js';
import { orthogonalSelector } from './orthogonal/Values.js';
import { triality } from './triality/Catalog.js';
import { regularSpin } from './spin/RegularSpin.js';
import { generalSpin } from './spin/GeneralSpin.js';
import { spin } from './spin/Catalog.js';
import { orbital } from './Orbit.js';
import { splitG2 } from './exceptional/G2.js';
import { reeG2 } from './exceptional/ReeG2.js';
import { reeF4 } from './exceptional/ReeF4.js';
import { splitF4 } from './exceptional/F4.js';
import { tits } from './exceptional/Tits.js';
import { e6 } from './exceptional/E6.js';
import { e7 } from './exceptional/E7.js';
import { e8 } from './exceptional/E8.js';
import { dispatch, type Providers } from './Dispatch.js';
export type * from './triality/Types.js';
import type { OrdinaryGroup, OrdinaryCharacterSelector, OrdinarySelectorOptions } from './Types.js';

export type * from './orthogonal/Types.js';
export type * from './exceptional/Types.js';
export * from './exceptional/ComponentTransport.js';
export type * from './symplectic/Types.js';
export type * from './type-a/Types.js';
export { ordinaryTypeABranches, type OrdinaryTypeAInput } from './type-a/Branches.js';
export { ordinarySelectionGroups, type OrdinaryGroupChoice } from './Field.js';
export type * from './spin/Types.js';
export * from './transport/index.js';
export type * from './Types.js';

const providers: Providers<OrdinaryCharacterSelector> = {
  rationalTorus,
  typeA,
  linear,
  reciprocal,
  symplecticSelector,
  orthogonalSelector,
  triality,
  regularSpin,
  generalSpin,
  spin,
  orbital,
  splitG2,
  reeG2,
  reeF4,
  splitF4,
  tits,
  e6,
  e7,
  e8,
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
  return dispatch(input, limits, providers);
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
