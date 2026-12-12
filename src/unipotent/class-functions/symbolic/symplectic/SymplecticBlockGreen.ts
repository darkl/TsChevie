import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import type { SymplecticBlockClass } from './SymplecticBlockClasses.js';
import type { RelativeSignedCycle } from '../signed-cycles/SignedBlockMatching.js';
import { symplecticIdentityGreenDegree } from './SymplecticGreen.js';

/**
 * Select an ordinary signed-cycle row and exact rational column from the same
 * symplectic Green factors used by public tables. Generalized half-powers are
 * retained in the shared solver; this ordinary coefficient is integral in q.
 * Substitute q^degree only after selecting the return-field row and column.
 * Identity keeps the order-quotient shortcut and never constructs a Green table.
 */
export function symplecticBlockGreenValue(
  rank: number,
  degree: number,
  choice: SymplecticBlockClass | undefined,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial {
  if (choice === undefined || choice.identity) {
    return symplecticIdentityGreenDegree(rank, degree, cycles);
  }
  const positive = cycles
    .filter((cycle) => cycle.sign === 1)
    .map((cycle) => cycle.length)
    .sort((a, b) => b - a);
  const negative = cycles
    .filter((cycle) => cycle.sign === -1)
    .map((cycle) => cycle.length)
    .sort((a, b) => b - a);
  const key = JSON.stringify([positive, negative]);
  const row = choice.provider.torusBipartitions.findIndex((pair) => JSON.stringify(pair) === key);
  if (row < 0) {
    throw new Error('A self-dual symplectic torus must determine an ordinary signed-cycle row');
  }
  const value = choice.provider.squareRootTable('green')[row][choice.column].toRationalPolynomial();
  return integralLeviPolynomialPower(value, degree);
}
