// G2 traces and root convention agree with MIT Chevie.jl tbl/weylg2.jl.
// G2 data: Meinolf Geck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../HeckeTypes.js';
import type { HeckeCharacterValues } from './HeckeCharacterTypes.js';
import { g2RootProduct } from './G2Parameters.js';

/**
 * Six dihedral traces in native G2 row and minimal-class-word order.
 * For quadratic roots (x,y),(z,t), choose r^2=xyzt. The two-dimensional
 * rotation has determinant r^2 and trace -r; Cayley--Hamilton gives the
 * squared/cubed rotation traces -r^2 and 2r^3. Replacing r by -r gives
 * the other row. This calculation uses no parameter division.
 */
export function g2CharacterValues(
  parameters: HeckeParameters,
  chosen: Polynomial | undefined,
): HeckeCharacterValues {
  const [x, y] = parameters[0];
  const [z, t] = parameters[1];
  const r = g2RootProduct(x.mul(y), z.mul(t), chosen);

  const linear = (a: Polynomial, b: Polynomial): readonly Polynomial[] => {
    const rotation = a.mul(b);
    return Object.freeze([Polynomial.of(1), b, a, rotation, rotation.pow(2), rotation.pow(3)]);
  };

  const twoDimensional = (root: Polynomial): readonly Polynomial[] =>
    Object.freeze([
      Polynomial.of(2),
      z.add(t),
      x.add(y),
      root.neg(),
      x.mul(y).mul(z).mul(t).neg(),
      root.pow(3).mul(2),
    ]);

  return Object.freeze([
    linear(x, z),
    linear(y, t),
    linear(y, z),
    linear(x, t),
    twoDimensional(r),
    twoDimensional(r.neg()),
  ]);
}
