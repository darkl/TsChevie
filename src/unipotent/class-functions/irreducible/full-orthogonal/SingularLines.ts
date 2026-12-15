import { q, ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import { expressionPower } from '../../symbolic/SymbolicElementArithmetic.js';
import type { OrthogonalCharacterTerm } from '../orthogonal/OrthogonalCharacterTypes.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import type { OrthogonalOuterSummand, EvenFieldData } from './OuterTypes.js';

// Count zero vectors including zero in the kernel of u−1. W(1)
// supplies the nonsingular quotient. A V(2) makes the radical
// nonzero as a quadratic space, hence determines one coordinate.
function fixedSingularLines(summands: readonly OrthogonalOuterSummand[]): LaurentPolynomial {
  let dim = 0,
    planes = 0,
    sign = 1;
  let anisotropicRadical = false;
  for (const b of summands) {
    dim += 1 + Number(b.kind === 'paired');
    if (b.length === 1) {
      planes++;
      sign *= 1 - 2 * Number(b.form === 'nonsplit');
    } else if (b.kind === 'cyclic' && b.length === 2) {
      anisotropicRadical = true;
    }
  }
  let zeros = q.pow(dim - 1);
  if (!anisotropicRadical) {
    if (planes === 0) {
      zeros = q.pow(dim);
    } else {
      zeros = zeros.add(
        q
          .pow(dim - planes - 1)
          .mul(q.sub(1))
          .mul(sign),
      );
    }
  }
  return zeros.sub(ONE).divExact(q.sub(ONE));
}

/** Ordinary parabolic induction from a marked GL₁ and the trivial O row. */
export function outerLineTerms(
  data: EvenFieldData,
  extension: 1 | -1,
  budget: number,
): readonly OrthogonalCharacterTerm[] {
  const { fixed, cycles } = data.parameter;
  if (typeof fixed === 'string') {
    throw new Error('Expected a supplied sum of orthogonal blocks');
  }
  const terms = new OrthogonalCharacterTerms();
  const weight = new Rational(extension);
  terms.add([symbolicConstant(1).expression], fixedSingularLines(fixed), weight);
  for (const c of cycles) {
    if (c.sign !== 1 || c.length !== 1) {
      continue;
    }
    const lines = q
      .pow(c.unipotentPartition?.length ?? c.multiplicity)
      .sub(1)
      .divExact(q.sub(1));
    for (const power of [1, -1]) {
      terms.add([expressionPower(c.element.expression, power)], lines, weight);
    }
  }
  const result = terms.finish();
  if (result.length > budget) {
    throw new RangeError('Line character expansion exceeds maximumTerms');
  }
  return result;
}
