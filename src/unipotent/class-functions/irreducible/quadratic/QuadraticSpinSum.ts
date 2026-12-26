import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { safeNumber } from '../../../../algebra/Rational.js';
import {
  ClassicalSymbol,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { selectOrthogonalBlock } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { DominoSpinParameter } from '../domino/DominoSpinTypes.js';
import { pairedSpectrum, type PairedSpectrum } from '../paired/PairedSpectrum.js';
import { spinLift, spinTermCounter, type SpinLift } from '../spin/SpinEvaluation.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { sourceSigns } from '../spin/SpinReturnSigns.js';
import {
  quadraticTarget,
  quadraticIntersections,
  type QuadraticSpinPoint,
  type QuadraticSpinColumn,
} from './QuadraticPoint.js';
import { ordinaryMonomials } from '../spin/SpinReturnTori.js';
import { quadraticSources, type QuadraticSpinSource } from './QuadraticSources.js';

/** Label of the ordinary pair sum over a symplectic return, allowing every odd defect. */
export interface QuadraticSpinSumParameter
  extends Pick<DominoSpinParameter, 'dimension' | 'multiplier' | 'blocks' | 'maximumTerms'> {
  /** Increasing beta sets for the Sp(2r,q²) label, in either row order. */
  readonly symbol: SymbolRows;
}

/** Both constituents added together, including the nonuniform terms of Theorem 22.6. */
export interface QuadraticSpinSum {
  /** Dimension of the ambient orthogonal space, including the free paired factors. */
  readonly dimension: number;
  /** Ground field size q. The symplectic return has field size q². */
  readonly fieldSize: bigint;
  /** Normalized odd-defect symbol of the symplectic return. */
  readonly symbol: ClassicalSymbol;
  /** The nontrivial element above the identity acts as −1 on both rows. */
  readonly coveringSign: -1;
  /** Product of the rational rank signs of the group and dual centralizer. */
  readonly rankSign: Sign;
  /** The nonzero source expansion before appending the extra type A tori. */
  readonly sources: readonly QuadraticSpinSource[];
  /** Evaluate on a native SO unipotent column or its kernel translate. */
  unipotent(column: string, lift?: Sign): Polynomial;
  /**
   * Evaluate the full sum on the given covering lift. For a mixed class use
   * `{ plusOne, minusOne }`, omitting `minusOne` when that space is absent.
   * Use the SO columns with the same primitive signs and orientation as the point.
   */
  value(point: QuadraticSpinPoint, column: QuadraticSpinColumn): Polynomial;
}

/** Internal access to the same sum when the signed trace has already prepared the lift. */
export interface QuadraticReturn {
  readonly ordinary: QuadraticSpinSum;
  readonly maximumTerms: number;
  valueAt(vector: SpinLift, column: QuadraticSpinColumn): Polynomial;
}

/** A single symplectic return with no auxiliary free slots, including relative rank zero. */
export function pureQuadraticReturn(
  fieldSize: number | bigint,
  parameter: Pick<QuadraticSpinSumParameter, 'multiplier' | 'maximumTerms'>,
  symbol: ClassicalSymbol,
): QuadraticReturn {
  const dimension = safeNumber(4n * BigInt(symbol.rank) + 1n);
  const spectrum = pairedSpectrum(
    fieldSize,
    { ...parameter, dimension, blocks: [] },
    { symplecticRank: symbol.rank },
  );
  return ordinaryQuadraticReturn(spectrum, symbol);
}

/** Construct the complete ordinary sum from a validated rational spectrum. */
export function ordinaryQuadraticReturn(
  spectrum: Pick<
    PairedSpectrum,
    'dimension' | 'field' | 'maximumTerms' | 'inductionSign' | 'freeFactors' | 'multiplier'
  >,
  symbol: ClassicalSymbol,
): QuadraticReturn {
  const { dimension, field, maximumTerms, inductionSign: rankSign } = spectrum;
  const sign = sourceSigns(field.q, maximumTerms);
  let sources: readonly QuadraticSpinSource[] | undefined;
  let monomials: ReturnType<typeof ordinaryMonomials> | undefined;
  function expansion(): readonly QuadraticSpinSource[] {
    return (sources ??= quadraticSources(symbol, maximumTerms));
  }

  function evaluate(target: ReturnType<typeof quadraticTarget>): Polynomial {
    const count = spinTermCounter(maximumTerms, 'Ordinary Spin intersections exceed maximumTerms');
    let sum = new Polynomial([]);
    monomials ??= ordinaryMonomials(spectrum, expansion());
    for (const term of monomials) {
      const local = quadraticIntersections(target, term.source.height, term.cycles, field.q, count);
      if (!local.isZero) {
        // The two Levi ranks differ by k(k+1), which is even.
        const coefficient = term.coefficient.mul(rankSign * sign(term.source.height));
        sum = sum.add(local.scale(coefficient));
      }
    }
    return sum;
  }

  function valueAt(vector: SpinLift, column: QuadraticSpinColumn): Polynomial {
    return evaluate(quadraticTarget(field.q, vector, column));
  }

  const ordinary: QuadraticSpinSum = Object.freeze({
    dimension,
    fieldSize: field.q,
    coveringSign: -1 as const,
    rankSign,
    symbol,
    get sources(): readonly QuadraticSpinSource[] {
      return expansion();
    },
    unipotent(column: string, lift: Sign = 1): Polynomial {
      const positive = selectOrthogonalBlock((dimension - 1) / 2, column);
      return evaluate({ positive, others: [], lift: checkedSign(lift, 'Spin lift') });
    },
    value(point: QuadraticSpinPoint, column: QuadraticSpinColumn): Polynomial {
      return valueAt(spinLift(point, field.q, dimension), column);
    },
  });
  return { ordinary, valueAt, maximumTerms };
}

/**
 * Compute the full sum of the two Spin characters from an odd-defect symbol
 * of Sp(2r,q²). Use a nonsquare multiplier and matching free partitions.
 * Native SO columns distinguish the rational marks on the two fixed spaces.
 * @throws RangeError for an incompatible field, rational spectrum or symbol.
 * @example
 * const row = quadraticSpinSum(3, {
 *   dimension: 9, multiplier: new Rational(1, 2), symbol: [[0, 2], [1]], blocks: [],
 * });
 * row.unipotent('531(11,2)').evaluate(3).toBigInt(); // 36n
 */
export function quadraticSpinSum(
  fieldSize: number | bigint,
  parameter: QuadraticSpinSumParameter,
): QuadraticSpinSum {
  const symbol = new ClassicalSymbol(parameter.symbol);
  if (symbol.defect % 2 !== 1 || symbol.rank === 0) {
    throw new RangeError('Choose an odd-defect symbol of positive rank');
  }
  const spectrum = pairedSpectrum(fieldSize, parameter, { symplecticRank: symbol.rank });
  return ordinaryQuadraticReturn(spectrum, symbol).ordinary;
}
