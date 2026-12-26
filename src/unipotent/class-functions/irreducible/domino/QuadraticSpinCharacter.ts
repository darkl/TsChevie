import {
  ClassicalSymbol,
  type Bipartition,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { symbolBipartition } from '../../../levi/shared/ClassicalLeviCharacters.js';
import { pairedSpectrum } from '../paired/PairedSpectrum.js';
import { fixedWeylDifference } from './DominoSpinCharacter.js';
import type {
  DominoSpinParameter,
  DominoSpinTwist,
  SpinWeylDifference,
} from './DominoSpinTypes.js';
import { fixedWeylDomain } from './DominoWeyl.js';

/** Nonsquare multiplier, a symplectic return over q² and any further matched four-sets. */
export interface QuadraticSpinParameter
  extends Pick<
    DominoSpinParameter,
    'dimension' | 'multiplier' | 'blocks' | 'additiveScaleProduct' | 'maximumTerms'
  > {
  /** Two increasing beta sets of absolute defect one for Sp(2r,q²), with r positive. */
  readonly symbol: SymbolRows;
}

/** Ordered difference for two symplectic factors exchanged by the based Frobenius. */
export interface QuadraticSpinCharacter extends SpinWeylDifference {
  /** Normalized symbol of the rational return. */
  readonly symbol: ClassicalSymbol;
  /** Positive and negative colours of the diagonal signed permutation character. */
  readonly bipartition: Bipartition;
}

/**
 * Evaluate Theorem 20.1 in odd characteristic, including nonuniform defect-one labels.
 * The first constituent on the semisimple pair is ρ₁ for the pinned additive character.
 * Use `trace(point).constituents(sum)` with the full ordinary sum on the same lift.
 * @throws RangeError for a square multiplier, invalid symbol or incompatible paired spectrum.
 * @example
 * const row = quadraticSpinCharacter(3, {
 *   dimension: 9, multiplier: new Rational(1, 2), symbol: [[0, 2], [1]], blocks: [],
 * });
 * row.bipartition; // [[1], [1]]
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
  return Object.freeze({
    ...difference.common,
    symbol,
    bipartition,
    get twists(): readonly DominoSpinTwist[] {
      return difference.twists;
    },
  });
}
