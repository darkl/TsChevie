import { primePower } from '../../../algebra/FiniteField.js';
import { gcd } from '../../../algebra/Rational.js';
import { CyclotomicHalfPolynomial } from '../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import { integer, turn } from './Exact.js';
import type { OrdinaryField, OrdinaryFamily, OrdinaryPolynomial } from './Types.js';

/** Test the whole field branch once, independently of the chosen pair of orbits. */
function admits(field: OrdinaryField, q: bigint): boolean {
  const { characteristic: p, exponent } = primePower(q);
  switch (field.kind) {
    case 'fixed':
      return q === BigInt(field.fieldSize);
    case 'suzuki':
    case 'ree-g2':
    case 'ree-f4': {
      const m = (exponent - 1) / 2;
      let prime = 2n;
      if (field.kind === 'ree-g2') {
        prime = 3n;
      }
      return (
        p === prime &&
        Number.isInteger(m) &&
        (field.mParity === undefined || m % 2 === field.mParity)
      );
    }
    case 'determinant': {
      const { characteristic, modulus, step, index } = field;
      if (
        (characteristic === 'odd' && p === 2n) ||
        (typeof characteristic === 'number' && p !== BigInt(characteristic))
      ) {
        return false;
      }
      // An incompatible kernel action already fixes the characteristic in the branch.
      return gcd(BigInt(modulus), q - BigInt(step)) === BigInt(index);
    }
    case 'prime-power': {
      const { characteristic, residues } = field;
      if (typeof characteristic === 'number' && p !== BigInt(characteristic)) {
        return false;
      }
      if ((characteristic === 'odd' && p === 2n) || (characteristic === 'above-three' && p <= 3n)) {
        return false;
      }
      return residues.every(({ modulus, residue }) => q % BigInt(modulus) === BigInt(residue));
    }
  }
}

// Read exactly the advertised polynomial, including the cyclotomic coefficients
// of √Q in the Suzuki and Ree counts. Resolve the radical after collecting terms.
export function coefficients({ terms }: OrdinaryPolynomial): CyclotomicHalfPolynomial {
  if (terms.length === 0) {
    return new CyclotomicHalfPolynomial([]);
  }
  const low = terms[0].twicePower;
  const values = Array<CyclotomicNumber>(terms[terms.length - 1].twicePower - low + 1).fill(
    CyclotomicNumber.of(0),
  );
  for (const { twicePower, coefficient } of terms) {
    values[twicePower - low] = new CyclotomicNumber(
      coefficient.order,
      coefficient.coefficients.map(turn),
    );
  }
  return new CyclotomicHalfPolynomial(values, low / 2);
}

function evaluate(p: OrdinaryPolynomial, q: bigint): bigint {
  return coefficients(p).evaluate(q).toBigInt();
}

/** Count complete orbits. Having enough starts is necessary but does not impose
 * the determinant fibre or the exact scalar stabilizer, which enter multiplicity. */
export function multiplicity(
  field: OrdinaryField,
  family: OrdinaryFamily,
  size: number | string,
): string {
  const q = integer(size);
  if (!admits(field, q)) {
    throw new RangeError('Field size is outside the selected field branch');
  }
  if (family.capacities.some((c) => evaluate(c.available, q) < BigInt(c.required))) {
    return '0';
  }
  const count = evaluate(family.multiplicity, q);
  if (count < 0n) {
    throw new Error('Negative orbit count for ' + family.id);
  }
  return String(count);
}
