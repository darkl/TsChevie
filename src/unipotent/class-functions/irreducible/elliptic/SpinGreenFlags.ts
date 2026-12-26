import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { checkedSign, supported, type QuadraticSigns } from '../signed/SignedSpinDomain.js';
import { signedQuotients } from '../signed/SignedQuotients.js';
import type { SignedSpinColumn, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { twoBlockTwist, type LocalTwist } from './SpinGreenSeries.js';
import type { SpinGreenParameter } from './SpinGreenTypes.js';

const zero = new Polynomial([]);
const one = new Polynomial([1]);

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

/** Normalized three- or six-space series on one primary of an already validated vector class. */
export function twoChainTwist(
  field: QuadraticSigns,
  primary: number,
  block: SignedSpinFixed,
  input: Exclude<SpinGreenParameter, { residualDimension: 4 }>,
  rank: number,
  count: () => void,
): LocalTwist {
  const spinor = checkedSign(input.spinor, 'Input spinor');
  if (typeof input.complete !== 'function') {
    throw new RangeError('Supply the spinor signs of the two-chain frame completions');
  }
  if (input.residualDimension === 6) {
    checkedSign(input.cutZeroSign, 'Primitive sign at cut zero');
    checkedSign(input.primitive, 'Primitive quartic character');
  }
  if (!supported([block], -1)) {
    return () => zero;
  }

  function flags(): Polynomial {
    return twoBlockFlags(field, primary, block, rank, (columns, residual) => {
      if (residual === undefined) {
        return zero;
      }
      // The residual regular projection has shape (3) or (5,1).
      const expected = input.residualDimension;
      if (
        (expected === 3 && residual.partition[0] !== 3) ||
        (expected === 6 && residual.partition[0] !== 5)
      ) {
        return zero;
      }
      count();
      const mark = input.complete({ columns, residual });
      const scalar = spinor * checkedSign(mark, 'Proper frame completion');

      // The two vector classes in dimension six are the parity of the
      // determinant cut. The spinor sign accounts for the other two cuts.
      if (input.residualDimension === 6 && residual.signs[0] !== input.cutZeroSign) {
        return one.scale(CyclotomicNumber.rootOfUnity(4, input.primitive).mul(scalar));
      }
      return one.scale(scalar);
    });
  }

  return twoBlockTwist(block.partition, input.residualDimension, flags);
}
