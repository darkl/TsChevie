import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { supported, type QuadraticSigns } from '../signed/SignedSpinDomain.js';
import { signedQuotients } from '../signed/SignedQuotients.js';
import type { SignedSpinColumn, SignedSpinFixed } from '../signed/SignedSpinTypes.js';

const zero = new Polynomial([]);

/**
 * Section 17.7 iterates one width-one column of the signed flag calculation.
 * The caller supplies the residual regular trace and the proper frame sign.
 */
export function twoBlockFlags(
  field: QuadraticSigns,
  primary: number,
  block: SignedSpinFixed,
  rank: number,
  finish: (columns: readonly SignedSpinColumn[], residual?: SignedSpinFixed) => Polynomial,
): Polynomial {
  const step = { primary, inverse: false, degree: 1, width: 1, phase: new Rational(0) };

  function visit(
    current: SignedSpinFixed | undefined,
    columns: readonly SignedSpinColumn[],
  ): Polynomial {
    if (columns.length === rank) {
      return finish(Object.freeze(columns), current);
    }
    if (current === undefined || current.partition[0] === 1) {
      return zero;
    }

    let value = zero;
    for (const { column, weight } of signedQuotients(field, step, current)) {
      const next = column.quotient;
      if (next !== undefined && !('eigenvalue' in next)) {
        throw new Error('A fixed space must have a fixed perpendicular quotient');
      }
      if (supported([next], -1)) {
        value = value.add(weight.mul(visit(next, [...columns, column])));
      }
    }
    return value;
  }

  return visit(block, []);
}
