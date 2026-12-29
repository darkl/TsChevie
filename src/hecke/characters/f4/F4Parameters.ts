// Ordered pairs follow MIT Chevie.jl src/tbl/weylf4.jl and AdjustHeckeCharTable.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckeParameters } from '../../HeckeTypes.js';

export type F4Parameters = readonly [long: HeckeParameters[number], short: HeckeParameters[number]];
type Monomial = (coefficient: bigint, powers: readonly number[]) => Polynomial;

/** Read both ordered pairs in the identified long-first F4 frame. */
export function f4Parameters(algebra: HeckeAlgebra): F4Parameters {
  const frame = algebra.group.cartantype[0][1];
  return [algebra.parameters[frame[0]], algebra.parameters[frame[2]]];
}

/** Homogenize U^i V^j of bidegree (long, short) in (a, −b, c, −d).
 * Matrix entries may still need their diagonal change of basis here. */
export function f4Powers(long: number, short: number, i: number, j: number): readonly number[] {
  return [i, long - i, j, short - j];
}

/** Substitute only after all exponents are nonnegative. The same rule handles
 * singular roots for both class traces and rescaled generator entries. */
export function f4Monomials([[a, b], [c, d]]: F4Parameters): Monomial {
  const roots = [a, b.neg(), c, d.neg()];
  const powers: Polynomial[][] = roots.map(() => []);
  return (coefficient, exponents) => {
    let value = Polynomial.of(coefficient);
    for (const [r, exponent] of exponents.entries()) {
      if (exponent < 0) {
        throw new Error('Negative exponent in a polynomial F4 model');
      }
      if (exponent !== 0) {
        const power = (powers[r][exponent] ??= roots[r].pow(exponent));
        value = value.mul(power);
      }
    }
    return value;
  };
}
