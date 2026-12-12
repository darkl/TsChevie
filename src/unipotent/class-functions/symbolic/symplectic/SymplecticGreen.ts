import { ONE, LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { equalMatrices, multiply, type Matrix } from '../../../../algebra/Matrix.js';
import { generalLinearGreenValue } from '../../GeneralLinearDeligneLusztig.js';
import type { SymplecticExpressionParameter } from '../ConstrainedExpressionTypes.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import { symbolicMatrixImage } from '../WeylExpressionOrbit.js';
import type { SymplecticStratum } from './SymplecticStrata.js';
import type { RelativeSignedCycle } from '../signed-cycles/SignedBlockMatching.js';

function isUnit(element: SymbolicElement): boolean {
  return element.expression.kind === 'constant' && element.expression.value === 1;
}

/** Signed permutation of the centralizing positive root lines under the actual torus action. */
function lineAction(
  lines: Matrix,
  action: Matrix,
): readonly { readonly target: number; readonly sign: number }[] {
  const result = lines.map((root) => {
    const image = multiply([root], action);
    for (const [target, line] of lines.entries()) {
      if (equalMatrices(image, [line])) {
        return { target, sign: 1 };
      }
      if (equalMatrices(image, [line.map((value) => -value)])) {
        return { target, sign: -1 };
      }
    }
    throw new RangeError('The symbolic centralizer action must preserve its rank-one root lines');
  });

  if (new Set(result.map((entry) => entry.target)).size !== lines.length) {
    throw new RangeError('The symbolic centralizer action must permute its rank-one factors');
  }
  return result;
}

/**
 * Each certified centralizer is a product of A1 factors. A length-d Frobenius
 * cycle contributes one shared A1 Green polynomial at q^d, with split or
 * anisotropic return torus according to the product of its root-line signs.
 * Exchanged symplectic eigenspaces give 1+q^2 for split return and 1-q^2
 * for anisotropic return; a fixed anisotropic A1 gives 1-q. Regular
 * unipotence contributes one in every case.
 */
export function symplecticGreenCoefficient(
  parameter: SymplecticExpressionParameter,
  stratum: SymplecticStratum,
  roots: Matrix,
  action: Matrix,
  point: readonly SymbolicElement[],
  regularAt?: (eigenvalue: SymbolicElement) => boolean,
): LaurentPolynomial {
  const lines = roots.filter((root) =>
    isUnit(symbolicMatrixImage([root], point, stratum.normalize)[0]),
  );
  if (lines.length !== stratum.centralizerRank) {
    throw new RangeError(
      'The symbolic stratum requires its verified rank-one centralizer decomposition',
    );
  }

  const permutation = lineAction(lines, action);
  const regular = (root: readonly number[]): boolean => {
    if (regularAt !== undefined) {
      const axis = root.slice(0, 2).findIndex((value) => value !== 0);
      if (axis < 0) {
        throw new RangeError('A selected centralizer factor requires its eigenspace root line');
      }
      return regularAt(point[axis]);
    }
    if (parameter.stratum === 'mixed-involution') {
      const axis = root.slice(0, 2).findIndex((value) => value !== 0);
      return isUnit(point[axis]);
    }
    return 'unipotent' in parameter && parameter.unipotent === 'regular';
  };

  const seen = new Set<number>();
  let result = ONE;
  for (let first = 0; first < lines.length; first++) {
    if (seen.has(first)) {
      continue;
    }

    let current = first;
    let length = 0;
    let sign = 1;
    const isRegular = regular(lines[first]);
    do {
      if (regular(lines[current]) !== isRegular) {
        throw new RangeError('Unipotent labels must be constant on a centralizer factor cycle');
      }
      seen.add(current);
      length++;
      sign *= permutation[current].sign;
      current = permutation[current].target;
    } while (current !== first);

    let cycles: readonly number[] = [1, 1];
    if (sign === -1) {
      cycles = [2];
    }
    let partition: readonly number[] = [1, 1];
    if (isRegular) {
      partition = [2];
    }

    result = result.mul(generalLinearGreenValue({ degree: length, partition }, cycles));
  }
  return result;
}

/**
 * Ordinary identity Green value for Sp_(2m)(q^d), with signed torus cycles
 * measured over the return field. The p-prime numerator is product(r^(2i)-1),
 * r=q^d, and the sign is (-1)^(m-number of positive cycles). A common central
 * multiplier torus cancels from the order quotient for GSp centralizers.
 */
export function symplecticIdentityGreenDegree(
  rank: number,
  degree: number,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial {
  let numerator = ONE;
  for (let i = 1; i <= rank; i++) {
    numerator = numerator.mul(new LaurentPolynomial([1], 2 * degree * i).sub(1));
  }
  let denominator = ONE;
  for (const cycle of cycles) {
    denominator = denominator.mul(
      new LaurentPolynomial([1], degree * cycle.length).sub(cycle.sign),
    );
  }
  const result = numerator.divExact(denominator);
  if ((rank - cycles.filter((cycle) => cycle.sign === 1).length) % 2 !== 0) {
    return result.neg();
  }
  return result;
}
