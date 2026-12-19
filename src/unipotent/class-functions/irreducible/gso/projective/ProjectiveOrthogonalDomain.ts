import {
  equalMatrices,
  freezeMatrix,
  identity,
  integerInverse,
  multiply,
  type Matrix,
} from '../../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import { classicalDGraphFrames } from '../../../../type-d/TypeDClassFrames.js';
import { isD2RootSystem } from '../../../../type-d/so4/SO4Datum.js';

/** Adjoint character coordinates and their exact pullback to the SO vector lattice. */
export interface ProjectiveOrthogonalDomain {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly specialOrthogonal: RootDatum | RootDatumCoset;
  readonly form: 'split' | 'nonsplit';
  /** Input simple roots, in the chosen SO vector fork order. */
  readonly rootOrder: readonly number[];
  /** Rows of the original adjoint X basis in the covering vector coordinates. */
  readonly coveringWeights: Matrix;
}

/** Certify an adjoint D lattice, the vector fork, and the full order-two Frobenius. */
export function projectiveOrthogonalDomain(
  input: RootDatum | RootDatumCoset,
): ProjectiveOrthogonalDomain {
  let group: RootDatum;
  let coset: RootDatumCoset | undefined;
  if (input instanceof RootDatumCoset) {
    group = input.W;
    coset = input;
  } else {
    group = input;
  }
  const n = group.rank;
  const type = group.components[0]?.type;
  if (
    n < 2 ||
    group.semisimpleRank !== n ||
    !(
      isD2RootSystem(group) ||
      (group.components.length === 1 && (type === 'D' || (n === 3 && type === 'A')))
    )
  ) {
    throw new RangeError('Expected an even-dimensional adjoint orthogonal root datum');
  }
  let frames: readonly (readonly number[])[];
  if (n === 3 && type === 'A') {
    const [a, b, c] = group.components[0].indices;
    frames = [[a, c, b]];
  } else {
    frames = classicalDGraphFrames(group);
  }
  const source = rootdatum('so', 2 * n);
  const F = coset?.F ?? identity(n);
  for (const order of frames) {
    if (
      !equalMatrices(
        order.map((i) => order.map((j) => group.cartan[i][j])),
        source.cartan,
      )
    ) {
      continue;
    }
    let rootsInverse: Matrix;
    try {
      rootsInverse = integerInverse(order.map((i) => group.simpleroots[i]));
    } catch {
      throw new RangeError('Expected the full adjoint orthogonal character lattice');
    }
    const weights = multiply(rootsInverse, source.simpleroots);
    for (const form of ['split', 'nonsplit'] as const) {
      let vector: RootDatum | RootDatumCoset = source;
      let vectorF: Matrix = identity(n);
      if (form === 'nonsplit') {
        vector = rootdatum('so-', 2 * n);
        vectorF = vector.F;
      }
      if (equalMatrices(multiply(F, weights), multiply(weights, vectorF))) {
        return Object.freeze({
          group,
          ...(coset && { coset }),
          specialOrthogonal: vector,
          form,
          rootOrder: Object.freeze([...order]),
          coveringWeights: freezeMatrix(weights),
        });
      }
    }
  }
  throw new RangeError(
    'The adjoint D Frobenius must preserve a vector fork in split or nonsplit form',
  );
}
