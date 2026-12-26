import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { SignedJordanCycle } from '../../../symbolic/ConstrainedExpressionTypes.js';
import { orthogonalWittSign } from '../../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { immutableElement } from '../../../symbolic/SymbolicElementArithmetic.js';
import { orthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import { nonsquareClass, nonsquareOuterClass } from '../GSOClass.js';
import type { GOClass, GSONonsquareClass } from '../GSOTypes.js';

/** Signed primary data of g at a nonsquare multiplier, before determining its GO component. */
export interface GONonsquareClassInput
  extends Pick<GSONonsquareClass, 'multiplier' | 'scalarRoot' | 'cycles'> {
  /** Native SO unipotent label on the c-eigenspace over the quadratic field.
   * Omit for identity or when there is no such space. */
  readonly returnLabel?: string;
  /** GSO orientation for a proper similitude. The default is the forward frame.
   * The two choices give the same full GO class. Omit on the improper component. */
  readonly orientation?: GSONonsquareClass['orientation'];
}

/** A nonsquare GO class. Narrow on kind to obtain the marked GSO or odd-return data. */
export type GONonsquareClass =
  | { readonly kind: 'connected'; readonly class: GSONonsquareClass }
  | Extract<GOClass, { kind: 'nonsquare-outer' }>;

// Evaluation merges repeated primaries and collects assumptions from every
// representative. A reusable input must retain those assumptions until then.
function retainedCycles(
  supplied: readonly SignedJordanCycle[],
  normalized: readonly SignedJordanCycle[],
): readonly SignedJordanCycle[] {
  if (supplied.length === normalized.length) {
    return normalized;
  }
  return Object.freeze(
    supplied.map(({ length, sign, multiplicity, element, unipotentPartition }) =>
      Object.freeze({
        length,
        sign,
        multiplicity,
        element: immutableElement(element),
        ...(unipotentPartition && { unipotentPartition: Object.freeze([...unipotentPartition]) }),
      }),
    ),
  );
}

/** Construct a nonsquare GO class in either even SO vector frame at odd q.
 * The cycles use eigenvalues of g paired by x ↦ μ/x. The remaining dimension
 * on one root of μ determines the component, return rank and any even Witt form.
 * The result is ready for GO or for PGO on the corresponding adjoint datum.
 * Field-dependent orbit and multiplier conditions are checked at specialization.
 * @see goCharacterExpression
 * @see pgoCharacterExpression
 * @throws RangeError for inconsistent dimensions, primary data, form or rational marks. */
export function goNonsquareClass(
  input: RootDatum | RootDatumCoset,
  data: GONonsquareClassInput,
): GONonsquareClass {
  const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
  const { multiplier, scalarRoot, cycles, returnLabel, orientation } = data;
  if (!Array.isArray(cycles)) {
    throw new RangeError('Supply the signed GO primary cycles');
  }
  const primary = { multiplier, scalarRoot, cycles };
  let dimension = domain.rank;
  for (const cycle of data.cycles) {
    dimension -= cycle.length * cycle.multiplicity;
  }
  if (!Number.isSafeInteger(dimension) || dimension < 0 || dimension > domain.rank) {
    throw new RangeError('The signed GO primary dimensions must fit the defining rank');
  }

  const label = { ...(returnLabel !== undefined && { unipotentLabel: returnLabel }) };
  if (dimension % 2 !== 0) {
    if (orientation !== undefined) {
      throw new RangeError('An improper nonsquare GO class has no orientation mark');
    }
    const { parameter } = nonsquareOuterClass(domain.rank, {
      ...primary,
      exchanged: { rank: (dimension - 1) / 2, ...label },
    });
    return Object.freeze({
      kind: 'nonsquare-outer',
      ...parameter,
      cycles: retainedCycles(cycles, parameter.cycles),
    });
  }

  let exchanged: GSONonsquareClass['exchanged'];
  if (dimension > 0) {
    let form: 'split' | 'nonsplit' = 'split';
    if (orthogonalWittSign(data.cycles, domain) === -1) {
      form = 'nonsplit';
    }
    exchanged = { rank: dimension / 2, form, ...label };
  } else if (returnLabel !== undefined) {
    throw new RangeError('A return label requires a nonempty exchanged space');
  }
  const { parameter } = nonsquareClass(domain, {
    kind: 'nonsquare',
    ...primary,
    orientation: orientation ?? 'even',
    ...(exchanged && { exchanged }),
  });
  return Object.freeze({
    kind: 'connected',
    class: Object.freeze({ ...parameter, cycles: retainedCycles(cycles, parameter.cycles) }),
  });
}
