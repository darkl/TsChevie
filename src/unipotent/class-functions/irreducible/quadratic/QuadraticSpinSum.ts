import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import {
  ClassicalSymbol,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { selectOrthogonalBlock } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { DominoSpinParameter } from '../domino/DominoSpinTypes.js';
import { pairedSpectrum, type PairedSpectrum } from '../paired/PairedSpectrum.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { sourceSigns } from './QuadraticGreen.js';
import {
  quadraticTarget,
  quadraticIntersections,
  type QuadraticSpinPoint,
  type QuadraticSpinColumn,
} from './QuadraticPoint.js';
import {
  ordinaryMonomials,
  quadraticSources,
  type QuadraticSpinSource,
} from './QuadraticSources.js';

/** Label of the ordinary pair sum over a symplectic return, allowing every odd defect. */
export interface QuadraticSpinSumParameter
  extends Pick<DominoSpinParameter, 'dimension' | 'multiplier' | 'blocks' | 'maximumTerms'> {
  /** Increasing beta sets for the Sp(2r,q²) label, in either row order. */
  readonly symbol: SymbolRows;
}

/** Both constituents added together, including the nonuniform terms of Theorem 22.6. */
export interface QuadraticSpinSum {
  readonly dimension: number;
  readonly fieldSize: bigint;
  readonly symbol: ClassicalSymbol;
  readonly coveringSign: -1;
  readonly rankSign: Sign;
  /** The nonzero source expansion before appending the extra type A tori. */
  readonly sources: readonly QuadraticSpinSource[];
  /** Evaluate on a native SO unipotent column or its kernel translate. */
  unipotent(column: string, lift?: Sign): Polynomial;
  /** Evaluate on a marked Spin lift with the connected SO columns on its fixed spaces. */
  value(point: QuadraticSpinPoint, column: QuadraticSpinColumn): Polynomial;
}

/** Construct the complete ordinary sum from a validated rational spectrum. */
export function ordinaryQuadraticReturn(
  spectrum: PairedSpectrum,
  symbol: ClassicalSymbol,
): QuadraticSpinSum {
  const { dimension, field, maximumTerms, inductionSign: rankSign } = spectrum;
  const sign = sourceSigns(field.q, maximumTerms);
  let sources: readonly QuadraticSpinSource[] | undefined;
  let monomials: ReturnType<typeof ordinaryMonomials> | undefined;
  function expansion(): readonly QuadraticSpinSource[] {
    return (sources ??= quadraticSources(symbol, maximumTerms));
  }
  function evaluate(target: ReturnType<typeof quadraticTarget>): Polynomial {
    let remaining = maximumTerms;
    function count(): void {
      if (--remaining < 0) {
        throw new RangeError('Ordinary Spin intersections exceed maximumTerms');
      }
    }
    let sum = new Polynomial([]);
    monomials ??= ordinaryMonomials(spectrum, expansion());
    for (const term of monomials) {
      const local = quadraticIntersections(target, term.height, term.cycles, field.q, count);
      if (!local.isZero) {
        // The two Levi ranks differ by k(k+1), which is even.
        const coefficient = term.coefficient.mul(rankSign * sign(term.height));
        sum = sum.add(local.scale(coefficient));
      }
    }
    return sum;
  }
  return Object.freeze({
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
      return evaluate(quadraticTarget(spectrum, point, column));
    },
  });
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
  return ordinaryQuadraticReturn(spectrum, symbol);
}
