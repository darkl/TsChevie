// G2 traces and root convention agree with MIT Chevie.jl tbl/weylg2.jl.
// G2 data: Meinolf Geck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../HeckeTypes.js';
import type { HeckeTraceEntry } from './CharacterValueCache.js';
import { g2RootProduct } from './G2Parameters.js';

/**
 * Six dihedral traces in native G2 row and minimal-class-word order.
 * For quadratic roots (x,y),(z,t), choose r^2=xyzt. The two-dimensional
 * rotation has determinant r^2 and trace -r; Cayley--Hamilton gives the
 * squared/cubed rotation traces -r^2 and 2r^3. Replacing r by -r gives
 * the other row. This calculation uses no parameter division.
 */
export function g2CharacterEvaluator(
  parameters: HeckeParameters,
  chosen: Polynomial | undefined,
): HeckeTraceEntry {
  const [x, y] = parameters[0];
  const [z, t] = parameters[1];
  const u = x.mul(y);
  const v = z.mul(t);
  let root: Polynomial | undefined;
  if (chosen !== undefined) {
    root = g2RootProduct(u, v, chosen);
  }
  const linear = [
    [x, z],
    [y, t],
    [y, z],
    [x, t],
  ];
  const invariant = [Polynomial.of(2), z.add(t), x.add(y)];

  return (i, j) => {
    if (i < linear.length) {
      const [a, b] = linear[i];
      if (j < 3) {
        return [Polynomial.of(1), b, a][j];
      }
      return a.mul(b).pow(j - 2);
    }

    if (j < 3) {
      return invariant[j];
    }
    if (j === 4) {
      return u.mul(v).neg();
    }
    // Only the first and third powers of the rotation distinguish the two rows.
    root ??= g2RootProduct(u, v, chosen);
    let trace = root.neg();
    if (j === 5) {
      trace = root.pow(3).mul(2);
    }
    if (i === 5) {
      return trace.neg();
    }
    return trace;
  };
}
