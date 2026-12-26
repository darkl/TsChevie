import type {
  CyclotomicHalfPolynomial as Polynomial,
  CyclotomicHalfInput,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { bipartitions, type Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import {
  signedCharacter,
  signedCycleCentralizer,
} from '../../../classical/characters/SignedCharacters.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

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

interface Cycle {
  readonly degree: number;
  readonly sign: Sign;
}

/** List split cycles first, retaining the positions of equal cycles. */
export function orbits([positive, negative]: Bipartition): Cycle[] {
  return [
    ...positive.map((degree) => ({ degree, sign: 1 as const })),
    ...negative.map((degree) => ({ degree, sign: -1 as const })),
  ];
}

/** Compute the nonzero signed character coefficients of a relative label. */
export function expansion(
  pair: Bipartition,
  rank: number,
  limit: number,
): readonly QuadraticSpinWeight[] {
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

/** Normalize a Green column before applying its signed Fourier coefficient. */
export function cycleTerms(
  weights: readonly QuadraticSpinWeight[],
  coefficient: Polynomial,
  mark: Sign,
  ratio: (cycles: Bipartition) => CyclotomicHalfInput,
): readonly QuadraticSpinSeriesTerm[] {
  return weights.map((weight) => {
    const normalized = coefficient.mul(ratio(weight.cycles)).scale(mark);
    return Object.freeze({
      ...weight,
      normalized,
      contribution: normalized.scale(weight.coefficient),
    });
  });
}
