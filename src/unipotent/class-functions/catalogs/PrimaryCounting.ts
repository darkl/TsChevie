import { gcd } from '../../../algebra/Rational.js';
import { ONE, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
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

/** Number of relabelings of the primary slots that preserve every Jordan partition. */
export function decorationSymmetry(decorations: readonly string[]): bigint {
  const equal = new Map<string, number>();
  for (const decoration of decorations) {
    equal.set(decoration, (equal.get(decoration) ?? 0) + 1);
  }
  let result = 1n;
  for (const m of equal.values()) {
    result *= factorial(m);
  }
  return result;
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
    denominator *= decorationSymmetry(decorations);
  }
  return new RationalLaurentPolynomial(numerator, denominator);
}

type FieldCount = Pick<RationalLaurentPolynomial, 'evaluate'>;

interface ClassMultiplicity<Count extends FieldCount | bigint> {
  readonly classMultiplicity: Count;
}

/**
 * Filter by exact multiplicity after the catalog has checked the field. Keep the
 * original record so counting never reads its lazy parameters or Green data.
 */
export function* realizableProfiles<Info extends ClassMultiplicity<FieldCount>>(
  families: Iterable<Info>,
  fieldSize: bigint,
): Generator<readonly [info: Info, count: bigint], void, undefined> {
  for (const info of families) {
    const count = info.classMultiplicity.evaluate(fieldSize).toBigInt();
    if (count < 0n) {
      throw new Error('A class multiplicity must be nonnegative');
    }
    if (count > 0n) {
      yield [info, count];
    }
  }
}

/** Each realized profile can represent several rational classes over the same field. */
export function totalMultiplicity(families: Iterable<ClassMultiplicity<bigint>>): bigint {
  let total = 0n;
  for (const info of families) {
    total += info.classMultiplicity;
  }
  return total;
}

/** Divide out a constant component factor before exact polynomial division of the group order. */
export function rationalClassSize(
  groupOrder: LaurentPolynomial,
  centralizer: LaurentPolynomial,
): RationalLaurentPolynomial {
  const content = centralizer.coefficients.reduce(
    (factor, coefficient) => gcd(factor, coefficient),
    0n,
  );
  return new RationalLaurentPolynomial(groupOrder.divExact(centralizer.divExact(content)), content);
}
