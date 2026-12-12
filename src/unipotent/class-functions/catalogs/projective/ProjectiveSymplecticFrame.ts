import { RootDatumCoset, spets } from '../../../../rootdata/RootDatumCoset.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import {
  equalMatrices,
  freezeMatrix,
  identity,
  integerInverse,
  multiply,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { signedRootFrame } from '../../../classical/characters/SignedWords.js';
import type { ProjectiveSymplecticFrame } from './ProjectiveSymplecticTypes.js';

/**
 * Certify the adjoint C root basis, retaining a reordered or integrally transported paired frame.
 * @throws RangeError for a different family, isogeny or Frobenius action.
 */
export function projectiveSymplecticFrame(
  input: RootDatum | RootDatumCoset,
): ProjectiveSymplecticFrame & { readonly coset: RootDatumCoset } {
  let coset: RootDatumCoset;
  if (input instanceof RootDatumCoset) {
    coset = input;
  } else {
    coset = spets(input);
  }
  const group = coset.W;
  const n = group.rank;
  const type = group.components[0]?.type;
  if (
    n < 1 ||
    group.semisimpleRank !== n ||
    group.components.length !== 1 ||
    !(type === 'C' || (n === 2 && type === 'B') || (n === 1 && type === 'A')) ||
    !equalMatrices(coset.F, identity(n))
  ) {
    throw new RangeError('Expected a split adjoint symplectic root datum');
  }
  let order = group.components[0].indices;
  if (n > 1) {
    order = signedRootFrame(group, 'C');
  }
  const roots = order.map((i) => group.simpleroots[i]);
  let inverse: Matrix;
  try {
    inverse = integerInverse(roots);
  } catch {
    throw new RangeError('Expected the full adjoint symplectic character lattice');
  }
  const cover = Array.from({ length: n }, () => Array<number>(n + 1).fill(0));
  cover[0][0] = 2;
  cover[0][n] = -1;
  const doubled = [[...roots[0]]];
  for (let i = 1; i < n; i++) {
    cover[i][i] = 1;
    cover[i][i - 1] = -1;
    doubled.push(doubled[i - 1].map((value, j) => value + 2 * roots[i][j]));
  }
  return Object.freeze({
    group,
    coset,
    rootOrder: Object.freeze([...order]),
    coveringWeights: freezeMatrix(multiply(inverse, cover)),
    doubledWeights: freezeMatrix(doubled),
  });
}
