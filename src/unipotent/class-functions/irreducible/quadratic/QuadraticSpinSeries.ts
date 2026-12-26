import {
  CyclotomicHalfPolynomial as Polynomial,
  type CyclotomicHalfInput,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q as variable } from '../../../../algebra/LaurentPolynomial.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import {
  bipartitions,
  type Bipartition,
  type ClassicalSymbol,
} from '../../../classical/characters/ClassicalSymbols.js';
import {
  signedCharacter,
  signedCycleCentralizer,
} from '../../../classical/characters/SignedCharacters.js';
import { symbolBipartition } from '../../../levi/shared/ClassicalLeviCharacters.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { pairedSpectrum } from '../paired/PairedSpectrum.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type {
  Sign,
  SignedSpinFixed,
  SignedSpinFree,
  SignedSpinPrimary,
} from '../signed/SignedSpinTypes.js';
import type { SpinTrace } from '../spin/SpinTrace.js';
import {
  matchesReference,
  triangularSpace,
  orderedQuadraticPair,
  quadraticSpinOrder,
  type CuspidalSpinPoint,
  type QuadraticSpinReference,
} from './CuspidalSpinCharacter.js';
import { higherSymbol } from './QuadraticHooks.js';
import type { QuadraticSpinColumn } from './QuadraticPoint.js';
import {
  ordinaryQuadraticReturn,
  type QuadraticSpinSum,
  type QuadraticSpinSumParameter,
} from './QuadraticSpinSum.js';

/** Pure symplectic return with odd defect d ≥ 3 and positive relative rank m. */
export interface QuadraticSpinSeriesParameter
  extends Pick<QuadraticSpinSumParameter, 'multiplier' | 'symbol' | 'maximumTerms'> {
  /** Sign of the chosen lift x_m relative to the marked positive lift. Defaults to +1. */
  readonly referenceLift?: Sign;
}

/** Marked input for the cycle expansion in Section 24. */
export interface QuadraticSpinSeriesPoint extends CuspidalSpinPoint {
  /**
   * In relative rank one, the common local transport sign relative to the
   * reference tuple, before the scalar character, lift and spinor signs.
   * Use the linear column when active, otherwise the dual column with its twist.
   * Required on the support outside the reference class.
   */
  readonly transport?: Sign;
  /**
   * For m ≥ 2 away from the reference, supply B_w(x)/B_w(x_m) of (24.10)
   * with lift, spinor and referenceLift all set to +1. Include tuple
   * transport, local Green factors and torus weights in the same frames.
   */
  localRatio?(cycles: Bipartition): CyclotomicHalfInput;
}

/** A nonzero Fourier coefficient in the signed cycle basis. */
export interface QuadraticSpinWeight {
  /** Linear and dual return lengths of w, before squaring. */
  readonly cycles: Bipartition;
  /** φ_{α,β}(w) / |C(w)|. */
  readonly coefficient: Rational;
}

/** One normalized column of the signed expansion, with its Fourier coefficient. */
export interface QuadraticSpinSeriesTerm extends QuadraticSpinWeight {
  /** P_w on the actual marked lift, before Fourier averaging. */
  readonly normalized: Polynomial;
  /** Product of the normalized column and its Fourier coefficient. */
  readonly contribution: Polynomial;
}

/** Signed Fourier expansion with Clifford reconstruction in the faithful sector. */
export type QuadraticSpinSeriesTrace = SpinTrace<QuadraticSpinSeriesTerm>;

/** A pure noncuspidal higher-defect symbol and the order fixed by its lengthened chain. */
export interface QuadraticSpinSeries {
  readonly dimension: number;
  readonly fieldSize: bigint;
  readonly coveringSign: -1;
  readonly symbol: ClassicalSymbol;
  /** Partition on the longer beta set first. */
  readonly bipartition: Bipartition;
  /** Number m of two-space blocks separated from the cuspidal seed. */
  readonly relativeRank: number;
  /** Ordinary sum for this same symbol on the return over q². */
  readonly ordinary: QuadraticSpinSum;
  /** Oriented reference x_m with the largest chain on T_d lengthened by 4m. */
  readonly reference: QuadraticSpinReference;
  /** Common value C_m of all normalized cycle columns at x_m. */
  readonly coefficient: Polynomial;
  /** Nonzero signed character weights, in bipartition order. */
  readonly weights: readonly QuadraticSpinWeight[];
  /** Evaluate the signed expansion using only the local inputs needed at this point. */
  trace(point: QuadraticSpinSeriesPoint): QuadraticSpinSeriesTrace;
  /** Recover the ordered pair. Supply the ordinary columns unless an odd chain occurs at −1. */
  values(
    point: QuadraticSpinSeriesPoint,
    column?: QuadraticSpinColumn,
  ): readonly [Polynomial, Polynomial];
}

function expansion(pair: Bipartition, rank: number, limit: number): readonly QuadraticSpinWeight[] {
  const result: QuadraticSpinWeight[] = [];
  for (const cycles of bipartitions(rank)) {
    const multiplicity = signedCharacter(pair, cycles);
    if (multiplicity === 0n) {
      continue;
    }
    if (result.length >= limit) {
      throw new RangeError('Signed cycle weights exceed maximumTerms');
    }
    const coefficient = new Rational(multiplicity, signedCycleCentralizer(cycles));
    result.push(Object.freeze({ cycles, coefficient }));
  }
  return Object.freeze(result);
}

const one = new Polynomial([1]);
const zero = new Polynomial([]);
type Ratio = (cycles: Bipartition) => CyclotomicHalfInput;

function fixed(primary: readonly SignedSpinPrimary[], sign: Sign): SignedSpinFixed | undefined {
  return primary.find((b): b is SignedSpinFixed => 'eigenvalue' in b && b.eigenvalue === sign);
}

function same(left: readonly number[], right: readonly number[]): boolean {
  return left.length === right.length && left.every((n, i) => n === right[i]);
}

// In relative rank one the only enlarged partitions are the upper
// chain and the seed with a pair of two-chains. Section 24.7 fixes the
// two local polynomials up to the same transport sign on the class.
function rankOne(
  primary: readonly SignedSpinPrimary[],
  d: number,
  q: bigint,
  transport: Sign | undefined,
): Ratio | undefined {
  const large = triangularSpace(d, 0);
  const free = primary.find((b): b is SignedSpinFree => !('eigenvalue' in b));
  let lower = false;
  let enlarged: SignedSpinFixed | undefined;
  for (const space of [large, triangularSpace(d - 1, 0)]) {
    const block = fixed(primary, space.eigenvalue);
    if (block === undefined) {
      return;
    }
    const seed = space.partition;
    if (same(seed, block.partition)) {
      continue;
    }
    if (enlarged !== undefined || free !== undefined) {
      return;
    }
    enlarged = space;
    const upper = [...seed];
    upper[0] += 4;
    if (same(upper, block.partition)) {
      continue;
    }
    if (
      !same(
        [...seed, 2, 2].sort((x, y) => y - x),
        block.partition,
      )
    ) {
      return;
    }
    lower = true;
  }
  if (free !== undefined) {
    if (free.degree !== 1 || !same(free.partition, [2])) {
      return;
    }
    const order = q - BigInt(free.sign);
    let exponent = free.phase.mul(order).toBigInt();
    if (large.eigenvalue === -1) {
      exponent += order / 2n;
    }
    let scalar = BigInt(checkedSign(transport, 'Local transport'));
    if (exponent % 2n !== 0n) {
      scalar = -scalar;
    }
    // The inverse scalar gives a second distinct point with identical weight.
    return ([positive]) => {
      if ((positive.length === 1) === (free.sign === 1)) {
        return one.scale(2n * scalar);
      }
      return zero;
    };
  }
  if (enlarged === undefined) {
    return;
  }
  let scalar = checkedSign(transport, 'Local transport');
  // Compare the split returns at the two scalar positions. On the dual
  // return the scalar ratio changes sign exactly with the geometric twist.
  let index = d;
  if (enlarged !== large) {
    index--;
    if (q % 4n === 3n) {
      scalar = -scalar as Sign;
    }
  }
  if (!lower) {
    return () => one.scale(scalar);
  }
  const power = variable.pow(index).mul(scalar);
  return ([positive]) => {
    if (positive.length === 1) {
      return power.mul(variable.add(1));
    }
    return power.mul(variable.mul(-1).add(1));
  };
}

function localRatios(
  ordinary: QuadraticSpinSum,
  reference: QuadraticSpinReference,
  m: number,
  primary: readonly SignedSpinPrimary[],
  point: QuadraticSpinSeriesPoint,
): Ratio | undefined {
  if (matchesReference(primary, reference)) {
    return () => one;
  }
  const d = ordinary.symbol.defect;
  if (m === 1) {
    return rankOne(primary, d, ordinary.fieldSize, point.transport);
  }
  // Each fixed scalar contributes four dimensions to its seed space.
  for (const index of [d, d - 1]) {
    const space = triangularSpace(index, 0);
    const block = fixed(primary, space.eigenvalue);
    const size = primaryBlockSize(space);
    if (block === undefined) {
      return;
    }
    const excess = primaryBlockSize(block) - size;
    if (excess < 0 || excess % 4 !== 0) {
      return;
    }
  }
  if (point.localRatio === undefined) {
    throw new RangeError(
      'Supply the normalized local Green ratios for this signed cycle expansion',
    );
  }
  return point.localRatio.bind(point);
}

/**
 * Construct the normalized signed cycle expansion of Theorem 24.1 on a pure return.
 * The reference and relative rank one use the chain formulas. Other supported
 * classes require marked local ratios. Use cuspidalSpinCharacter for m = 0.
 * @throws RangeError for an incompatible symbol, reference mark, field or multiplier.
 * @example
 * const row = quadraticSpinSeries(3, { multiplier: new Rational(1, 2), symbol: [[0, 1, 3], []] });
 * row.trace(row.reference).difference.evaluate(3).b.toBigInt(); // -18n
 */
export function quadraticSpinSeries(
  fieldSize: number | bigint,
  parameter: QuadraticSpinSeriesParameter,
): QuadraticSpinSeries {
  const symbol = higherSymbol(parameter.symbol);
  const h = (symbol.defect - 1) / 2;
  const relativeRank = symbol.rank - h * (h + 1);
  if (relativeRank === 0) {
    throw new RangeError('Use cuspidalSpinCharacter for the pure cuspidal seed');
  }
  const dimension = safeNumber(4n * BigInt(symbol.rank) + 1n);
  const spectrum = pairedSpectrum(
    fieldSize,
    { ...parameter, dimension, blocks: [] },
    { symplecticRank: symbol.rank },
  );
  const ordinary = ordinaryQuadraticReturn(spectrum, symbol);
  const { reference, coefficient } = quadraticSpinOrder(ordinary, parameter.referenceLift ?? 1);
  const [positive, negative] = symbolBipartition(symbol);
  const bipartition: Bipartition = Object.freeze([
    Object.freeze(positive),
    Object.freeze(negative),
  ]);
  let cache: readonly QuadraticSpinWeight[] | undefined;
  function weights(): readonly QuadraticSpinWeight[] {
    return (cache ??= expansion(bipartition, relativeRank, spectrum.maximumTerms));
  }

  const pair = orderedQuadraticPair<QuadraticSpinSeriesPoint, QuadraticSpinSeriesTerm>(
    ordinary,
    reference,
    (point, primary, mark) => {
      const ratio = localRatios(ordinary, reference, relativeRank, primary, point);
      if (ratio === undefined) {
        return [];
      }
      return weights().map((weight) => {
        const normalized = coefficient.mul(ratio(weight.cycles)).scale(mark);
        return Object.freeze({
          ...weight,
          normalized,
          contribution: normalized.scale(weight.coefficient),
        });
      });
    },
  );
  return Object.freeze({
    ...pair,
    dimension,
    fieldSize: ordinary.fieldSize,
    coveringSign: ordinary.coveringSign,
    symbol,
    bipartition,
    relativeRank,
    ordinary,
    reference,
    coefficient,
    get weights(): readonly QuadraticSpinWeight[] {
      return weights();
    },
  });
}
