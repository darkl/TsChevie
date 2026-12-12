import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { multiply, type Matrix } from '../../../algebra/Matrix.js';
import {
  characterParameterNames,
  torusCharacterChart,
  type TorusCharacterExpression,
} from './TorusCharacterCharts.js';

/** One formal residue parameter for a cyclic factor of a full GL, U, split Sp or supported SO torus. */
export interface CyclicTorusCharacterParameter {
  /** Caller-selected identifier for the eventual integral character exponent. */
  readonly name: string;
  /**
   * Zero-based position in each theta argument and specialize({ character }) tuple.
   * A full presentation uses separate generator indices.
   */
  readonly coordinate: number;
  /** Exact modulus q^d−epsilon for the coordinate weight's length-d signed Frobenius return. */
  readonly modulus: LaurentPolynomial;
}

/** Adapt the existing ordered charts while rejecting determinant and central-quotient couplings. */
function independentCharacterWeights(expression: TorusCharacterExpression): Matrix {
  const chart = torusCharacterChart(expression);
  if (chart.similitudeCoordinate !== undefined) {
    throw new RangeError('Similitude character charts require a coupled lattice presentation');
  }
  if (chart.determinantRelation !== undefined) {
    throw new RangeError('Determinant-one character charts require a coupled lattice presentation');
  }
  if (chart.scalarPullback !== undefined) {
    throw new RangeError('Projective character charts require a coupled lattice presentation');
  }
  return chart.coordinates;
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
 * Label independent character residues of a q-free full GL, U, split Sp or supported SO expression.
 * The signed return is computed from the original torus lattice and ordered character
 * weights. GL cycles have modulus q^d−1. In U, even cycles have q^d−1 and odd
 * cycles have q^d+1, including their norm-one coordinate constraint.
 * In Sp and SO, positive signed cycles have q^d−1 and negative cycles have q^d+1.
 * SO uses its certified primitive vector-weight lattice. Even SO includes both Witt forms:
 * the signed return uses torus.F, including the nonsplit outer action.
 * Class formulas retain their characteristic and existence conditions.
 * Their theta arguments retain ordinary Frobenius and reciprocal phases separately.
 * Names default to k1, k2, ... in theta-argument order and start with an ASCII
 * letter followed by letters, digits or underscores.
 *
 * The result describes formal parameters; no field, eigenvalues or residues
 * are selected. Later pass chosen integral residues to expression.specialize
 * in coordinate order, using the existing exact multiplicative-phase convention.
 * Full-group chart providers certify independence; determinant and central
 * quotients and GSp use torusCharacterPresentation for their coupled character lattices.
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
 * @example
 * const f = deligneLusztigExpression(rootdatum('sp', 2), [0], {
 *   kind: 'symplectic', stratum: 'regular-cycles',
 *   cycles: [{ length: 1, sign: -1, element: symbolicElement('a', {
 *     fieldDegree: 2, norm: symbolicConstant(1),
 *   }) }],
 * });
 * cyclicTorusCharacterParameters(f)[0].modulus.coefficient(0); // 1n
 */
export function cyclicTorusCharacterParameters(
  expression: TorusCharacterExpression,
  names?: readonly string[],
): readonly CyclicTorusCharacterParameter[] {
  const weights = independentCharacterWeights(expression);
  const labels = characterParameterNames(weights.length, names);
  return Object.freeze(
    weights.map((weight, coordinate) => {
      const name = labels[coordinate];
      return Object.freeze({
        name,
        coordinate,
        modulus: cyclicModulus(weight, expression.torus.F),
      });
    }),
  );
}
