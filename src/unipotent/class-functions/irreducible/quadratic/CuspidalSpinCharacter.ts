import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { safeNumber } from '../../../../algebra/Rational.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { checkedSign, spinWeight, supported } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed, SignedSpinPrimary } from '../signed/SignedSpinTypes.js';
import { spinLift, type SpinLift } from '../spin/SpinEvaluation.js';
import { spinTrace, type SpinTrace } from '../spin/SpinTrace.js';
import type { QuadraticSpinColumn, QuadraticSpinPoint } from './QuadraticPoint.js';
import {
  pureQuadraticReturn,
  type QuadraticReturn,
  type QuadraticSpinSum,
  type QuadraticSpinSumParameter,
} from './QuadraticSpinSum.js';

/** A single symplectic return of rank h(h+1) and its chosen covering order. */
export interface CuspidalSpinParameter
  extends Pick<QuadraticSpinSumParameter, 'multiplier' | 'maximumTerms'> {
  /** Positive height h of the consecutive one-row symbol (0,…,2h | ∅). */
  readonly height: number;
  /** Sign of the initial oriented negative volume relative to the marked lift. Defaults to +1. */
  readonly referenceLift?: Sign;
}

/** A marked Spin element over a rational vector class in the spinor kernel. */
export interface CuspidalSpinPoint extends QuadraticSpinPoint {
  /** Spinor character of the proper transporter y in z^e · ʸx₀. Use lift = (−1)^e in the fixed frame. */
  readonly spinor: Sign;
}

/** Ordered positive and negative chain spaces and an oriented lift of their semisimple part. */
export interface QuadraticSpinReference extends CuspidalSpinPoint {
  readonly primary: readonly [SignedSpinFixed, SignedSpinFixed];
  readonly spinor: 1;
}

/** The single contribution on the mixed support of Theorem 23.1. */
export interface CuspidalSpinTerm {
  /** Covering sign times spinor sign relative to the chosen reference. */
  readonly mark: Sign;
  readonly contribution: Polynomial;
}

/** Ordered difference with no contributions away from the adjacent triangular class. */
export type CuspidalSpinTrace = SpinTrace<CuspidalSpinTerm>;

/** Faithful pair in Spin of dimension (2h+1)² with its ordinary sum and relative order. */
export interface CuspidalSpinCharacter {
  /** Dimension (2h+1)² of the orthogonal space. */
  readonly dimension: number;
  /** Odd ground field size q for the return over q². */
  readonly fieldSize: bigint;
  /** The central kernel element negates both rows. */
  readonly coveringSign: -1;
  /** Height h of the rank h(h+1) symplectic return. */
  readonly height: number;
  /** Consecutive one-row symbol of defect 2h+1. */
  readonly symbol: ClassicalSymbol;
  /** The ordinary sum of this one-row label, including all its lower sources. */
  readonly ordinary: QuadraticSpinSum;
  /** Positive and negative chains in the square-determinant model. */
  readonly reference: QuadraticSpinReference;
  /** Value of the ordered difference at the chosen reference lift. */
  readonly coefficient: Polynomial;
  /** Evaluate the difference at the actual lift with its rational transporter. */
  trace(point: CuspidalSpinPoint): CuspidalSpinTrace;
  /**
   * Evaluate the ordered pair. The sum vanishes when the negative space contains
   * an odd chain. Otherwise supply the connected SO columns for the ordinary sum.
   */
  values(point: CuspidalSpinPoint, column?: QuadraticSpinColumn): readonly [Polynomial, Polynomial];
}

/** Triangular seed in the square-determinant form, with its largest chain extended by extra. */
export function triangularSpace(index: number, extra: number): SignedSpinFixed {
  const dimension = (index * (index + 1)) / 2;
  let eigenvalue: Sign = 1;
  if (dimension % 2 === 0) {
    eigenvalue = -1;
  }
  const partition: number[] = [];
  for (let length = 2 * index - 1; length > 0; length -= 4) {
    partition.push(length);
  }
  partition[0] += extra;
  // With square ambient determinant the primitive sign at length 2i+1
  // is (−1)^(h+i), hence + on the odd space and − on the even space.
  return Object.freeze({
    eigenvalue,
    partition: Object.freeze(partition),
    signs: Object.freeze(partition.map(() => eigenvalue)),
  });
}

/** Initial order and phase for the pure higher-defect return of Sections 23–24. */
export function quadraticSpinOrder(
  ordinary: QuadraticSpinSum,
  lift: Sign,
): {
  readonly reference: QuadraticSpinReference;
  readonly coefficient: Polynomial;
} {
  const d = ordinary.symbol.defect;
  const h = (d - 1) / 2;
  const m = ordinary.symbol.rank - h * (h + 1);
  const large = triangularSpace(d, 4 * m);
  const small = triangularSpace(d - 1, 0);
  const primary: [SignedSpinFixed, SignedSpinFixed] = [large, small];
  if (large.eigenvalue === -1) {
    primary.reverse();
  }
  const reference: QuadraticSpinReference = Object.freeze({
    primary: Object.freeze(primary),
    lift: checkedSign(lift, 'Reference lift'),
    spinor: 1 as const,
  });
  const b = primary[1].partition.reduce((total, length) => total + length, 0);
  let phase = (b / 2) % 2;
  if (ordinary.fieldSize % 4n === 3n) {
    phase += m;
  }
  const scalar = CyclotomicNumber.rootOfUnity(4, phase % 4).mul(2n ** BigInt(h));
  const degree = safeNumber((BigInt(d) ** 3n - BigInt(d)) / 12n);
  return { reference, coefficient: new Polynomial([scalar], degree + m / 2) };
}

/** Compare the chain lengths on one fixed space, independent of primitive marks. */
export function sameChains(x: SignedSpinFixed, y: SignedSpinFixed): boolean {
  return (
    x.partition.length === y.partition.length && x.partition.every((n, i) => y.partition[i] === n)
  );
}

/** Match both sign partitions in either input order and allow simultaneous rescaling. */
export function matchesReference(
  primary: readonly SignedSpinPrimary[],
  reference: QuadraticSpinReference,
): boolean {
  return (
    primary.length === 2 &&
    reference.primary.every((space) =>
      primary.some(
        (block) =>
          'eigenvalue' in block &&
          space.eigenvalue === block.eigenvalue &&
          sameChains(space, block),
      ),
    )
  );
}

/** Common lift, transporter and reflection rules for the pure higher-defect series. */
export function orderedQuadraticPair<
  Point extends CuspidalSpinPoint,
  Term extends { readonly contribution: Polynomial },
>(
  sum: QuadraticReturn,
  reference: QuadraticSpinReference,
  contributions: (point: Point, vector: SpinLift, mark: Sign) => readonly Term[],
): Pick<
  CuspidalSpinCharacter,
  'dimension' | 'fieldSize' | 'coveringSign' | 'symbol' | 'ordinary'
> & {
  trace(point: Point): SpinTrace<Term>;
  values(point: Point, column?: QuadraticSpinColumn): readonly [Polynomial, Polynomial];
} {
  const { ordinary } = sum;
  const { dimension, fieldSize, coveringSign, symbol } = ordinary;

  function evaluate(point: Point): {
    readonly vector: SpinLift;
    readonly trace: SpinTrace<Term>;
    readonly reflected: boolean;
  } {
    const vector = spinLift(point, fieldSize, dimension);
    const weight = spinWeight(point.spinor, vector.lift, coveringSign);
    const mark = (reference.lift * weight) as Sign;
    const { primary } = vector;
    let terms: readonly Term[] = [];
    if (supported(primary, coveringSign)) {
      terms = contributions(point, vector, mark);
    }

    // The positive space is odd. A reflection on each side centralizes
    // the vector point, preserves the sum and changes the oriented volume.
    const reflected = primary.some(
      (block) => 'eigenvalue' in block && block.eigenvalue === -1 && block.signs.length > 0,
    );
    return { vector, trace: spinTrace(fieldSize, coveringSign, terms), reflected };
  }

  return Object.freeze({
    dimension,
    fieldSize,
    coveringSign,
    symbol,
    ordinary,
    trace(point: Point): SpinTrace<Term> {
      return evaluate(point).trace;
    },
    values(point: Point, column?: QuadraticSpinColumn): readonly [Polynomial, Polynomial] {
      const { trace, reflected, vector } = evaluate(point);
      if (reflected) {
        return trace.constituents(new Polynomial([]));
      }
      if (column === undefined) {
        throw new RangeError('Supply the connected SO column for the ordinary sum');
      }
      return trace.constituents(sum.valueAt(vector, column));
    },
  });
}

/**
 * Order the pure one-row cuspidal pair on the quadratic symplectic return
 * (Theorem 23.1). The multiplier is a nonsquare phase in turns. Reversing
 * the reference volume interchanges the two rows at every fixed point.
 * @throws RangeError for an invalid height, field, multiplier or reference sign.
 * @example
 * const row = cuspidalSpinCharacter(3, { height: 1, multiplier: new Rational(1, 2) });
 * const delta = row.trace(row.reference);
 * delta.column(delta).evaluate(3).toBigInt(); // 324n
 */
export function cuspidalSpinCharacter(
  fieldSize: number | bigint,
  parameter: CuspidalSpinParameter,
): CuspidalSpinCharacter {
  const { height } = parameter;
  if (!Number.isSafeInteger(height) || height < 1) {
    throw new RangeError('The cuspidal height must be a positive integer');
  }
  // Reject unsafe dimensions before materializing the consecutive beta set.
  safeNumber((2n * BigInt(height) + 1n) ** 2n);
  const symbol = ClassicalSymbol.fromBipartition([[], []], 2 * height + 1);
  const sum = pureQuadraticReturn(fieldSize, parameter, symbol);
  const { reference, coefficient } = quadraticSpinOrder(sum.ordinary, parameter.referenceLift ?? 1);
  const pair = orderedQuadraticPair<CuspidalSpinPoint, CuspidalSpinTerm>(
    sum,
    reference,
    (_point, { primary }, mark) => {
      if (!matchesReference(primary, reference)) {
        return [];
      }
      return [Object.freeze({ mark, contribution: coefficient.scale(mark) })];
    },
  );
  return Object.freeze({
    ...pair,
    height,
    reference,
    coefficient,
  });
}
