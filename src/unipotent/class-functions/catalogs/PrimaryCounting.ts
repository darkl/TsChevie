import { ONE } from '../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import { factorial } from '../../classical/characters/SymmetricCharacters.js';

/** Integer Mobius function on positive integers, used for primitive Frobenius orbits. */
export function mobius(n: number): number {
  let result = 1;
  for (let p = 2; p * p <= n; p++) {
    if (n % p === 0) {
      n /= p;
      result = -result;
      if (n % p === 0) {
        return 0;
      }
    }
  }
  if (n > 1) {
    result = -result;
  }
  return result;
}

interface PrimaryPool {
  readonly count: RationalLaurentPolynomial;
  readonly decorations: readonly string[];
}

/** Distinct primary choices, divided only by permutations carrying identical decorations. */
export function primaryMultiplicity(pools: readonly PrimaryPool[]): RationalLaurentPolynomial {
  let numerator = ONE;
  let denominator = 1n;
  for (const { count, decorations } of pools) {
    for (let j = 0; j < decorations.length; j++) {
      numerator = numerator.mul(count.numerator.sub(BigInt(j) * count.denominator));
      denominator *= count.denominator;
    }
    const equal = new Map<string, number>();
    for (const decoration of decorations) {
      equal.set(decoration, (equal.get(decoration) ?? 0) + 1);
    }
    for (const m of equal.values()) {
      denominator *= factorial(m);
    }
  }
  return new RationalLaurentPolynomial(numerator, denominator);
}
