import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { DecoratedTraceOrbit } from '../../../catalogs/TraceOrbits.js';
import type { SignedJordanCycle } from '../../../symbolic/ConstrainedExpressionTypes.js';
import { evenJordanForm } from '../../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { evenOrthogonalRegularClass } from '../../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import { evenOrthogonalJordanClass } from '../../../symbolic/orthogonal/OrthogonalJordanCycles.js';
import type { SymbolicElement } from '../../../symbolic/SymbolicElementTypes.js';
import { elementPower, immutableElement } from '../../../symbolic/SymbolicElementArithmetic.js';
import { orthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import type { OddFieldOrthogonalOuterClass } from '../../full-orthogonal/OuterTypes.js';
import {
  nonsquareClass,
  nonsquareOuterClass,
  squareOuterClass,
  squareScalars,
} from '../GSOClass.js';
import type { GOClass, GSONonsquareClass, GSOSquareClass } from '../GSOTypes.js';

type SquareIsometry = GSOSquareClass['orthogonal'] | OddFieldOrthogonalOuterClass;

/** A scalar in the base field and a marked SO or improper O class for h in g = c h. */
export interface GOSquareClassInput<P extends SquareIsometry = SquareIsometry> {
  /** Rational scalar c. Replacing it by −c for the same g requires the class of −h. */
  readonly scalarRoot: SymbolicElement;
  /** Defaults to c². Supply a separate symbol to retain the equation c² = μ. */
  readonly multiplier?: SymbolicElement;
  /** A regular or Jordan parameter from evenOrthogonalClassTypes, or an odd-field outer O class. */
  readonly orthogonal: P;
}

/** A square-multiplier class with the component and SO stratum inferred from the isometry. */
export type GOSquareClass<P extends SquareIsometry = SquareIsometry> = P extends {
  readonly stratum: infer S;
}
  ? {
      readonly kind: 'connected';
      readonly class: Omit<GSOSquareClass, 'orthogonal'> & {
        readonly orthogonal: Extract<GSOSquareClass['orthogonal'], { stratum: S }>;
      };
    }
  : Extract<GOClass, { kind: 'square-outer' }>;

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

/** Construct a square-multiplier GO class in an even SO vector frame at odd q.
 * For h = g/c, a marked SO class gives a connected lift and an improper O
 * class gives the square outer component. The same lift works in full PGO.
 * @see goClass
 * @see goCharacterParameters
 * @throws RangeError for incompatible fields, dimensions, Witt form or rational marks. */
export function goSquareClass<P extends SquareIsometry>(
  input: RootDatum | RootDatumCoset,
  data: GOSquareClassInput<P>,
): GOSquareClass<P>;
export function goSquareClass(
  input: RootDatum | RootDatumCoset,
  data: GOSquareClassInput,
): GOClass {
  const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
  const { orthogonal: h, scalarRoot } = data;
  if ('cycles' in data || 'returnLabel' in data || 'orientation' in data) {
    throw new RangeError('Mark the cycles and orientation on the isometry for a square multiplier');
  }
  const multiplier = data.multiplier ?? elementPower(scalarRoot, 2);
  if (h.kind === 'odd-field') {
    const { parameter } = squareOuterClass(domain, {
      kind: 'square-outer',
      scalarRoot,
      multiplier,
      orthogonal: h,
    });
    const cycles = retainedCycles(h.cycles, parameter.orthogonal.cycles);
    return Object.freeze({
      ...parameter,
      orthogonal: Object.freeze({ ...parameter.orthogonal, cycles }),
    });
  }

  const { mu, c } = squareScalars({ kind: 'square', scalarRoot, multiplier, orthogonal: h });
  let orthogonal: GSOSquareClass['orthogonal'];
  if (h.stratum === 'regular-cycles') {
    orthogonal = evenOrthogonalRegularClass(domain.rank, domain.form, h).marked;
  } else if (h.stratum === 'semisimple-cycles') {
    const { marked } = evenOrthogonalJordanClass(domain.rank, domain.form, h);
    orthogonal = Object.freeze({ ...marked, cycles: retainedCycles(h.cycles, marked.cycles) });
  } else {
    throw new RangeError('Choose a regular or Jordan SO class');
  }
  return Object.freeze({
    kind: 'connected',
    class: Object.freeze({ kind: 'square', scalarRoot: c, multiplier: mu, orthogonal }),
  });
}

/** The dimension on one quadratic root fixes the component and any return Witt form.
 * In dimension zero the residual form must be split. */
export function goReturnSpace(
  dimension: number,
  primary: readonly (DecoratedTraceOrbit | SignedJordanCycle)[],
  domain: { readonly form: 'split' | 'nonsplit' },
) {
  if (dimension % 2 !== 0) {
    return { kind: 'nonsquare-outer', rank: (dimension - 1) / 2, form: undefined } as const;
  }
  return { kind: 'nonsquare', rank: dimension / 2, form: evenJordanForm(primary, domain) } as const;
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
  const space = goReturnSpace(dimension, data.cycles, domain);
  if (space.kind === 'nonsquare-outer') {
    if (orientation !== undefined) {
      throw new RangeError('An improper nonsquare GO class has no orientation mark');
    }
    const { parameter } = nonsquareOuterClass(domain.rank, {
      ...primary,
      exchanged: { rank: space.rank, ...label },
    });
    return Object.freeze({
      kind: 'nonsquare-outer',
      ...parameter,
      cycles: retainedCycles(cycles, parameter.cycles),
    });
  }

  let exchanged: GSONonsquareClass['exchanged'];
  if (dimension > 0) {
    exchanged = { rank: space.rank, form: space.form, ...label };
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

/** Input for a rational GO lift of either multiplier type in the SO vector frame. */
export type GOClassInput = GOSquareClassInput | GONonsquareClassInput;

/** Build a rational GO class at odd q for either Witt form.
 * Supply the isometry h = g/c in `orthogonal` for a rational scalar root.
 * For a quadratic root supply `cycles` of g and any rational return label.
 * The result can be evaluated on GO or on the matching projective datum.
 * @see goSquareClass
 * @see goNonsquareClass
 * @see goCharacterParameters
 * @throws RangeError for incompatible scalar, vector frame or rational class data. */
export function goClass<T extends GOClassInput>(
  input: RootDatum | RootDatumCoset,
  data: T,
): T extends GOSquareClassInput ? GOSquareClass<T['orthogonal']> : GONonsquareClass;
export function goClass(input: RootDatum | RootDatumCoset, data: GOClassInput): GOClass {
  if ('orthogonal' in data) {
    return goSquareClass(input, data);
  }
  return goNonsquareClass(input, data);
}
