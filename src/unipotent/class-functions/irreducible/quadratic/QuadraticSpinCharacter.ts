import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import {
  ClassicalSymbol,
  type Bipartition,
} from '../../../classical/characters/ClassicalSymbols.js';
import { symbolBipartition } from '../../../levi/shared/ClassicalLeviCharacters.js';
import { pairedSpectrum } from '../paired/PairedSpectrum.js';
import { fixedWeylDifference } from '../domino/DominoSpinCharacter.js';
import type {
  DominoSpinClass,
  DominoSpinTwist,
  SpinWeylDifference,
} from '../domino/DominoSpinTypes.js';
import { fixedWeylDomain } from '../domino/DominoWeyl.js';
import {
  ordinaryQuadraticReturn,
  type QuadraticSpinSum,
  type QuadraticSpinSumParameter,
} from './QuadraticSpinSum.js';
import type { QuadraticSpinColumn } from './QuadraticPoint.js';
import { spinLift } from '../spin/SpinEvaluation.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

/** Nonsquare multiplier, a defect-one symplectic label over q² and any further matched four-sets. */
export interface QuadraticSpinParameter extends QuadraticSpinSumParameter {
  /** Product of the quadratic signs of the active simple-root scales. Defaults to +1. */
  readonly additiveScaleProduct?: Sign;
}

/** Two ordered Spin rows over symplectic factors exchanged by the based Frobenius. */
export interface QuadraticSpinCharacter extends SpinWeylDifference {
  /** Normalized symbol of the rational return. */
  readonly symbol: ClassicalSymbol;
  /** Positive and negative colours of the diagonal signed permutation character. */
  readonly bipartition: Bipartition;
  /** Complete ordinary sum on the same covering lift. */
  readonly ordinary: QuadraticSpinSum;
  /**
   * Compute (S+Δ)/2 and (S−Δ)/2 on one marked covering lift.
   * Supply a single SO column for a unipotent projection, or the connected
   * columns at +1 and −1 for a mixed projection. The first row uses the pinning.
   */
  values(point: DominoSpinClass, column: QuadraticSpinColumn): readonly [Polynomial, Polynomial];
}

/**
 * Evaluate Theorem 20.1 in odd characteristic, including nonuniform defect-one labels.
 * The first constituent on the semisimple pair is ρ₁ for the pinned additive character.
 * Use `values(point, column)` for both rows or `trace(point)` for their ordered difference.
 * @throws RangeError for a square multiplier, invalid symbol or incompatible paired spectrum.
 * @example
 * const row = quadraticSpinCharacter(3, {
 *   dimension: 9, multiplier: new Rational(1, 2), symbol: [[0, 2], [1]], blocks: [],
 * });
 * const trace = row.trace({
 *   primary: [{ eigenvalue: 1, partition: [2, 2, 2, 2, 1], signs: [1] }],
 *   spinor: 1, lift: 1, complete: () => ({ spinor: 1 }),
 * });
 * trace.difference.toRationalPolynomial().toString(); // '-q^8 - q^6'
 */
export function quadraticSpinCharacter(
  fieldSize: number | bigint,
  parameter: QuadraticSpinParameter,
): QuadraticSpinCharacter {
  const symbol = new ClassicalSymbol(parameter.symbol);
  if (symbol.defect !== 1) {
    throw new RangeError('The signed quadratic return requires absolute defect one');
  }
  if (symbol.rank === 0) {
    throw new RangeError('The symplectic return must have positive rank');
  }
  const spectrum = pairedSpectrum(fieldSize, parameter, { symplecticRank: symbol.rank });
  const bipartition = symbolBipartition(symbol);
  const domain = fixedWeylDomain(
    spectrum,
    { quotient: bipartition, pairs: symbol.rank },
    parameter.additiveScaleProduct,
  );
  const difference = fixedWeylDifference(domain);
  const { ordinary, valueAt } = ordinaryQuadraticReturn(spectrum, symbol);
  return Object.freeze({
    ...difference.common,
    ordinary,
    values(point: DominoSpinClass, column: QuadraticSpinColumn): readonly [Polynomial, Polynomial] {
      const vector = spinLift(point, ordinary.fieldSize, ordinary.dimension);
      const sum = valueAt(vector, column);
      return difference.traceAt(point, vector).constituents(sum);
    },
    symbol,
    bipartition,
    get twists(): readonly DominoSpinTwist[] {
      return difference.twists;
    },
  });
}
