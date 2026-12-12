import { integerKernel } from '../../../../algebra/IntegerLattice.js';
import {
  equalMatrices,
  freezeMatrix,
  identity,
  integerInverse,
  multiply,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { classicalDGraphFrames, doubledVectorWeights } from '../../../type-d/TypeDClassFrames.js';
import { isD2RootSystem } from '../../../type-d/so4/SO4Datum.js';
import { signedRootFrame } from '../../../classical/characters/SignedWords.js';

/** An integral defining-weight basis certified against the paired roots and coroots. */
export interface SignedCycleFrame {
  readonly weights: Matrix;
  readonly similitude: boolean;
  /** Original root indices starting with the special tip or the two D fork ends. */
  readonly rootOrder: readonly number[];
}

/**
 * Recover the natural weights from the paired root frame. The special root
 * is x_1 in SO_(2n+1) and 2*x_1-mu in Sp/GSp. The remaining simple roots
 * are differences of successive weights. Checking the dual rows as well
 * as unimodularity certifies the isogeny in any integral basis.
 */
export function signedCycleFrame(
  group: RootDatum,
  coset: RootDatumCoset | undefined,
  family: 'B' | 'C',
): SignedCycleFrame {
  const reject = (): never => {
    if (family === 'B') {
      throw new RangeError(
        'Regular odd orthogonal classes require a split SO(2n+1) vector lattice',
      );
    }
    throw new RangeError(
      'Symbolic symplectic expressions require a certified split Sp or GSp lattice',
    );
  };
  const n = group.semisimpleRank;
  const similitude = family === 'C' && group.rank === n + 1;
  if (n < 1 || group.components.length !== 1 || (group.rank !== n && !similitude)) {
    return reject();
  }
  if (coset !== undefined && !equalMatrices(coset.F, identity(group.rank))) {
    return reject();
  }

  // B1 and C1 are A1, and B2 and C2 have the same diagram up to reversal.
  // The paired integral lattice below resolves these diagram coincidences.
  const type = group.components[0].type;
  const dualPair = n === 2 && (type === 'B' || type === 'C');
  if (type !== family && !dualPair && !(n === 1 && type === 'A')) {
    return reject();
  }
  let chain = group.components[0].indices;
  if (n > 1) {
    chain = signedRootFrame(group, family);
  }

  const roots = chain.map((i) => group.simpleroots[i]);
  const coroots = chain.map((i) => group.simplecoroots[i]);
  let mu = Array<number>(group.rank).fill(0);
  if (similitude) {
    const center = integerKernel(coroots, group.rank);
    if (center.rank !== 1) {
      return reject();
    }
    mu = [...center.basis[0]];
  }
  let scale = 1;
  if (family === 'C') {
    scale = 2;
  }
  const first = roots[0].map((value, i) => (value + mu[i]) / scale);
  if (!first.every(Number.isSafeInteger)) {
    return reject();
  }
  const weights = [first];
  for (let i = 1; i < n; i++) {
    weights.push(weights[i - 1].map((value, j) => value + roots[i][j]));
  }
  if (similitude) {
    weights.push(mu);
  }
  let inverse: Matrix;
  try {
    inverse = integerInverse(weights);
  } catch {
    return reject();
  }
  const expectedRoots = Array.from({ length: n }, () => Array<number>(group.rank).fill(0));
  const expectedCoroots = Array.from({ length: n }, () => Array<number>(group.rank).fill(0));
  expectedRoots[0][0] = scale;
  expectedCoroots[0][0] = 2 / scale;
  for (let i = 1; i < n; i++) {
    expectedRoots[i][i] = expectedCoroots[i][i] = 1;
    expectedRoots[i][i - 1] = expectedCoroots[i][i - 1] = -1;
  }
  if (similitude) {
    expectedRoots[0][n] = -1;
  }
  if (
    !equalMatrices(multiply(roots, inverse), expectedRoots) ||
    !equalMatrices(multiply(coroots, transpose(weights)), expectedCoroots)
  ) {
    return reject();
  }
  return Object.freeze({
    weights: freezeMatrix(weights),
    similitude,
    rootOrder: chain,
  });
}

/** Resolve accidental diagram isomorphisms before testing the paired integral lattice. */
function vectorForks(group: RootDatum): readonly (readonly number[])[] {
  if (isD2RootSystem(group)) {
    return classicalDGraphFrames(group);
  }
  if (group.components.length !== 1) {
    return [];
  }
  const { type, indices } = group.components[0];
  if (type === 'A' && indices.length === 3) {
    return [[indices[0], indices[2], indices[1]]];
  }
  if (type === 'D') {
    return classicalDGraphFrames(group);
  }
  return [];
}

/**
 * Identify the vector form in any integral basis. A D₄ diagram has three
 * candidate forks. Only the fork for which the defining weights form a
 * lattice basis supplies the SO coordinates, including after triality.
 * A rank-one torus is the SO₂ boundary.
 */
export function evenOrthogonalFrame(group: RootDatum): SignedCycleFrame {
  if (group.rank === 1 && group.semisimpleRank === 0) {
    return Object.freeze({
      weights: freezeMatrix(identity(1)),
      similitude: false,
      rootOrder: Object.freeze([]),
    });
  }

  if (group.rank === group.semisimpleRank) {
    for (const chain of vectorForks(group)) {
      const weights = doubledVectorWeights(group, chain).map((row) => row.map((x) => x / 2));
      if (!weights.every((row) => row.every(Number.isSafeInteger))) {
        continue;
      }
      // Spin also contains vector weights, but their span has index two.
      try {
        integerInverse(weights);
      } catch {
        continue;
      }
      return Object.freeze({
        weights: freezeMatrix(weights),
        similitude: false,
        rootOrder: Object.freeze([...chain]),
      });
    }
  }
  throw new RangeError('Regular even orthogonal classes require the SO(2n) vector lattice');
}
