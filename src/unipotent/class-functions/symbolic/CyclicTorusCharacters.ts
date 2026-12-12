import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { DeligneLusztigExpression } from './DeligneLusztigExpression.js';

/** One formal residue parameter for a cyclic factor of a split GL rational torus. */
export interface CyclicTorusCharacterParameter {
  /** Caller-selected identifier for the eventual integral character exponent. */
  readonly name: string;
  /** Zero-based position in each term.theta.argument and in specialize({ character }). */
  readonly coordinate: number;
  /** Exact residue modulus q^d−1, where d is this torus cycle's length. */
  readonly modulus: LaurentPolynomial;
}

/**
 * Label the independent character residues of a q-free split GL torus expression.
 * A length-d coordinate is in F_(q^d)^×, so its character exponent is taken
 * modulo q^d−1. Names default to k1, k2, ... in theta-argument order.
 * Names start with an ASCII letter and continue with letters, digits or underscores.
 * The result describes formal parameters; no field, eigenvalues or residues
 * are selected. Later pass chosen integral residues to expression.specialize
 * in coordinate order, using the existing exact multiplicative-phase convention.
 *
 * The independent-cycle chart is certified by DeligneLusztigExpression. Central
 * quotients and other coupled charts use their original character lattices.
 * @throws RangeError unless names has one distinct identifier per torus coordinate.
 * @example
 * const f = deligneLusztigExpression(rootdatum('gl', 2), [0], [
 *   { eigenvalue: 'a', degree: 2, partition: [1] },
 * ]);
 * cyclicTorusCharacterParameters(f, ['r'])[0].modulus.coefficient(2); // 1n
 */
export function cyclicTorusCharacterParameters(
  expression: DeligneLusztigExpression,
  names?: readonly string[],
): readonly CyclicTorusCharacterParameter[] {
  const degrees = expression.torusDegrees;
  let labels: readonly string[];
  if (names === undefined) {
    labels = degrees.map((_, i) => 'k' + (i + 1));
  } else {
    labels = names;
  }
  if (labels.length !== degrees.length) {
    throw new RangeError('A cyclic torus character needs one name per coordinate');
  }

  const used = new Set<string>();
  return Object.freeze(
    degrees.map((degree, coordinate) => {
      const name = labels[coordinate];
      if (typeof name !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) {
        throw new RangeError('A character parameter name must be an identifier');
      }
      if (used.has(name)) {
        throw new RangeError('Character parameter names must be distinct');
      }
      used.add(name);
      return Object.freeze({ name, coordinate, modulus: q.pow(degree).sub(1) });
    }),
  );
}
