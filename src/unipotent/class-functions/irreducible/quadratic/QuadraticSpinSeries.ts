import type {
  CyclotomicHalfPolynomial as Polynomial,
  CyclotomicHalfInput,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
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
import type { PairedSpinPrimary } from '../paired/PairedSpinTypes.js';
import { pairedSpectrum } from '../paired/PairedSpectrum.js';
import type { Sign, SignedSpinColumn, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type { SpinTrace } from '../spin/SpinTrace.js';
import {
  orderedQuadraticPair,
  quadraticSpinOrder,
  type CuspidalSpinPoint,
  type QuadraticSpinReference,
} from './CuspidalSpinCharacter.js';
import { localRatios } from './QuadraticIntersections.js';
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

/** A surviving split flag on one of the two sign spaces of Section 24. */
export interface QuadraticSpinFlag {
  /** Position in the input list of vector primaries. */
  readonly primary: number;
  /** Triangular seed index i, equal to d or d−1. */
  readonly index: number;
  /** Ordered two-chain frames (Lw,w) in the successive perpendicular quotients. */
  readonly columns: readonly SignedSpinColumn[];
  /** Final triangular class in the prescribed primitive signs. */
  readonly residual: SignedSpinFixed;
}

/** One distinct tuple in (24.10), in the supplied vector frame. */
export interface QuadraticSpinTuple {
  /** Linear then dual cycles. Equal cycles retain their positions. */
  readonly cycles: Bipartition;
  /** One scalar per cycle. The block index counts the linear cycles first. */
  readonly primaries: readonly PairedSpinPrimary[];
}

/** Rational orientation data for the cycle expansion in Section 24. */
export interface QuadraticSpinSeriesPoint extends CuspidalSpinPoint {
  /**
   * A constant tuple transport sign when the same sign applies throughout.
   * For the rank-one free unitary case use the twisted reference as in §24.7.
   */
  readonly transport?: Sign;
  /**
   * Ratio of the transported source signs for this tuple and the one at x_m,
   * before torus scalars, geometric corrections and external lift and spinor signs.
   * Takes precedence over transport. Include any unique unmarked flag completions.
   */
  transportTuple?(tuple: QuadraticSpinTuple): Sign;
  /**
   * Spinor sign of the proper flag completion including transport to the prescribed
   * triangular seed. Required for multiple surviving flag models on one space.
   */
  complete?(flag: QuadraticSpinFlag): Sign;
  /**
   * Optional precomputed B_w(x)/B_w(x_m) for m ≥ 2 away from the reference.
   * This replaces the local calculation. Include transport, Green factors and torus
   * weights with lift, spinor and referenceLift all set to +1.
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

/**
 * Construct the normalized signed cycle expansion of Theorem 24.1 on a pure return.
 * Computes the local Green ratios from marked flags and transported scalar tuples.
 * Use cuspidalSpinCharacter for the seed m = 0.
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
      const ratio = localRatios(
        ordinary,
        reference,
        relativeRank,
        primary,
        point,
        spectrum.maximumTerms,
      );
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
