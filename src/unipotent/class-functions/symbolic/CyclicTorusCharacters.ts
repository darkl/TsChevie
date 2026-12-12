import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { multiply, type Matrix } from '../../../algebra/Matrix.js';
import type { UnitaryJordanParameter } from '../catalogs/UnitaryClassCatalog.js';
import type { DeligneLusztigExpression } from './DeligneLusztigExpression.js';
import type {
  ConstrainedDeligneLusztigExpression,
  ConstrainedParameter,
} from './ConstrainedExpressionTypes.js';

/** One formal residue parameter for a cyclic factor of a full GL or U rational torus. */
export interface CyclicTorusCharacterParameter {
  /** Caller-selected identifier for the eventual integral character exponent. */
  readonly name: string;
  /** Zero-based position in each term.theta.argument and in specialize({ character }). */
  readonly coordinate: number;
  /** Exact modulus q^d−epsilon for the coordinate weight's length-d signed Frobenius return. */
  readonly modulus: LaurentPolynomial;
}

/** Adapt the existing ordered charts while rejecting determinant and central-quotient couplings. */
function coordinateWeights(
  expression: DeligneLusztigExpression | ConstrainedDeligneLusztigExpression<ConstrainedParameter>,
): Matrix {
  if ('torusCycles' in expression) {
    return expression.torusCycles.map((cycle) => expression.naturalWeights[cycle[0]]);
  }
  if (expression.parameter.kind !== 'unitary') {
    throw new RangeError(
      'Independent cyclic character parameters require a full GL or U expression',
    );
  }
  return expression.coordinateWeights;
}

/**
 * A defining weight traverses one signed permutation cycle. Its first return
 * to plus or minus itself gives q^d−epsilon from the rational fixed-point equation.
 * Matrix multiplication uses exact integral arithmetic, including in a transported basis.
 */
function cyclicModulus(weight: readonly number[], F: Matrix): LaurentPolynomial {
  let image = weight;
  for (let degree = 1; degree <= F.length; degree++) {
    image = multiply([image], F)[0];
    if (image.every((value, i) => value === weight[i])) {
      return q.pow(degree).sub(1);
    }
    if (image.every((value, i) => value === -weight[i])) {
      return q.pow(degree).add(1);
    }
  }
  throw new RangeError('A character coordinate needs a certified signed cyclic Frobenius return');
}

/**
 * Label independent character residues of a q-free full GL or U torus expression.
 * The signed return is computed from the original torus lattice and ordered character
 * weights. GL cycles have modulus q^d−1. In U, even cycles have q^d−1 and odd
 * cycles have q^d+1, including their norm-one coordinate constraint.
 * Names default to k1, k2, ... in theta-argument order and start with an ASCII
 * letter followed by letters, digits or underscores.
 *
 * The result describes formal parameters; no field, eigenvalues or residues
 * are selected. Later pass chosen integral residues to expression.specialize
 * in coordinate order, using the existing exact multiplicative-phase convention.
 * Full-group chart providers certify independence; determinant and central
 * quotients retain their coupled character lattice presentations.
 * @throws RangeError for coupled charts, unsupported returns or invalid/duplicate coordinate names.
 * @example
 * const f = deligneLusztigExpression(rootdatum('gl', 2), [0], [
 *   { eigenvalue: 'a', degree: 2, partition: [1] },
 * ]);
 * cyclicTorusCharacterParameters(f, ['r'])[0].modulus.coefficient(2); // 1n
 * @example
 * const f = unitaryClassTypes(rootdatum('u', 1)).expression([], {
 *   primary: [{ degree: 1, partition: [1] }],
 * });
 * cyclicTorusCharacterParameters(f)[0].modulus.coefficient(0); // 1n
 */
export function cyclicTorusCharacterParameters(
  expression:
    | DeligneLusztigExpression
    | ConstrainedDeligneLusztigExpression<UnitaryJordanParameter>,
  names?: readonly string[],
): readonly CyclicTorusCharacterParameter[] {
  const weights = coordinateWeights(expression);
  let labels: readonly string[];
  if (names === undefined) {
    labels = weights.map((_, i) => 'k' + (i + 1));
  } else {
    labels = names;
  }
  if (labels.length !== weights.length) {
    throw new RangeError('A cyclic torus character needs one name per coordinate');
  }

  const used = new Set<string>();
  return Object.freeze(
    weights.map((weight, coordinate) => {
      const name = labels[coordinate];
      if (typeof name !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) {
        throw new RangeError('A character parameter name must be an identifier');
      }
      if (used.has(name)) {
        throw new RangeError('Character parameter names must be distinct');
      }
      used.add(name);
      return Object.freeze({
        name,
        coordinate,
        modulus: cyclicModulus(weight, expression.torus.F),
      });
    }),
  );
}
