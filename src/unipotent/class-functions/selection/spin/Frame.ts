import type { OrdinaryOrthogonalGroup } from '../orthogonal/Types.js';
import type { GeneralSpinGroup, RegularSpinGroup, SelectionSpinGroup } from './Types.js';

type SpinGroup = GeneralSpinGroup | RegularSpinGroup | SelectionSpinGroup;
export type EvenSpinGroup = Extract<SpinGroup, { readonly characteristic: 2 }>;

/** Both rational characteristic branches use the same type D dimension
 * and fork conventions. Keep this check independent of either catalog. */
export function checkSpinFrame(group: SpinGroup): void {
  const { dimension, form } = group;
  if (group.kind === 'regular-spin') {
    if (dimension % 2 !== 0 || dimension < 4) {
      throw new RangeError(
        'Use even dimension at least four for a two-centre regular Spin embedding',
      );
    }
  }
  if (group.kind === 'half-spin' || group.kind === 'half-spin-image') {
    if (
      form !== 'split' ||
      dimension < 8 ||
      dimension % 4 !== 0 ||
      (group.quotient !== 0 && group.quotient !== 1)
    ) {
      throw new RangeError(
        'Half-spin requires quotient 0 or 1 in split dimension divisible by four, at least eight',
      );
    }
  }
}

/** At two the kernel is infinitesimal. Retain the requested target for
 * replay IDs while enumerating on the rational SO or GSO vector frame. */
export function vectorGroup(
  group: OrdinaryOrthogonalGroup | EvenSpinGroup,
): OrdinaryOrthogonalGroup {
  if (group.kind === 'orthogonal') {
    return group;
  }
  checkSpinFrame(group);
  if (
    'volume' in group ||
    'coveringSign' in group ||
    'fixedDimension' in group ||
    'dualFixedRank' in group
  ) {
    throw new RangeError('At two the central isogeny is bijective on rational points');
  }
  let vector: 'SO' | 'GSO' = 'SO';
  if (group.kind === 'gspin') {
    // Squaring is bijective on the scalar torus.
    vector = 'GSO';
  }

  return {
    kind: 'orthogonal',
    group: vector,
    dimension: group.dimension,
    form: group.form,
    characteristic: 2,
  };
}
