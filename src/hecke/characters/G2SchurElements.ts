// Standard-trace G2 Schur elements: Meinolf Geck and Jean Michel, MIT Chevie.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../HeckeTypes.js';
import type { HeckeG2CharacterParameter } from './HeckeCharacterTypes.js';
import { g2RootProduct } from './G2Parameters.js';
import { schurParameterRatio } from './SchurHooks.js';

/**
 * Standard identity-coefficient-trace Schur element in the native G2 labels.
 * With U=-a/b,V=-c/d, linear characters use the dihedral Poincare product
 * after inverting the ratios on which the character selects the second root.
 * Two-dimensional rows use 2/(UV)*(UV+1+R)*(U+V-R), where R=r/(bd) and
 * r^2=abcd follows the same preferred choice as the character matrix.
 * Only the two-dimensional calculation needs the splitting-ring root.
 * @throws RangeError for a nonunit quadratic root or an unavailable/invalid splitting root.
 */
export function g2SchurElement(
  character: HeckeG2CharacterParameter,
  parameters: HeckeParameters,
  chosen: Polynomial | undefined,
): Polynomial {
  let u = schurParameterRatio(parameters[0]);
  let v = schurParameterRatio(parameters[1]);
  if (character.degree === 1) {
    if (character.bInvariant === 6 || character.index === 1) {
      u = u.pow(-1);
    }
    if (character.bInvariant === 6 || character.index === 2) {
      v = v.pow(-1);
    }

    const product = u.mul(v);
    return u.add(1).mul(v.add(1)).mul(product.pow(2).add(product).add(1));
  }

  const [a, b] = parameters[0];
  const [c, d] = parameters[1];
  let root = g2RootProduct(a.mul(b), c.mul(d), chosen).mul(b.mul(d).pow(-1));
  if (character.bInvariant === 2) {
    root = root.neg();
  }

  const product = u.mul(v);
  return product.pow(-1).mul(2).mul(product.add(1).add(root)).mul(u.add(v).sub(root));
}
