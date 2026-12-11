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
import { signedRootFrame } from '../../../classical/characters/SignedWords.js';

/** An integral defining-weight basis certified against the paired roots and coroots. */
export interface SymplecticFrame {
  readonly weights: Matrix;
  readonly similitude: boolean;
  /** Original simple-root indices along the C chain, starting at the long-root tip. */
  readonly rootOrder: readonly number[];
}

/**
 * Solve alpha_long=2*x_1-mu and recover successive weights along the short-root chain.
 * In Sp mu is zero. In GSp it is the primitive central character. Requiring
 * a unimodular weight basis and both paired Cartan relations distinguishes the
 * central quotient from Sp x Gm and transports reordered roots/integral bases.
 */
export function symplecticFrame(group: RootDatum, coset?: RootDatumCoset): SymplecticFrame {
  const reject = (): never => {
    throw new RangeError(
      'Symbolic symplectic expressions require a certified split Sp or GSp lattice',
    );
  };
  const n = group.semisimpleRank;
  if (n < 1 || group.components.length !== 1 || (group.rank !== n && group.rank !== n + 1)) {
    return reject();
  }
  if (coset !== undefined && !equalMatrices(coset.F, identity(group.rank))) {
    return reject();
  }
  const type = group.components[0].type;
  if (type !== 'C' && !(n === 2 && type === 'B') && !(n === 1 && type === 'A')) {
    return reject();
  }
  let chain = group.components[0].indices;
  if (n > 1) {
    chain = signedRootFrame(group, 'C');
  }
  const roots = chain.map((i) => group.simpleroots[i]);
  const coroots = chain.map((i) => group.simplecoroots[i]);
  let mu = Array<number>(group.rank).fill(0);
  if (group.rank === n + 1) {
    const center = integerKernel(coroots, group.rank);
    if (center.rank !== 1) {
      return reject();
    }
    mu = [...center.basis[0]];
  }
  const twiceX = roots[0].map((value, i) => value + mu[i]);
  if (twiceX.some((value) => value % 2 !== 0)) {
    return reject();
  }
  const x = twiceX.map((value) => value / 2);
  const weights = [x];
  for (let i = 1; i < n; i++) {
    weights.push(weights[i - 1].map((value, j) => value + roots[i][j]));
  }
  if (group.rank === n + 1) {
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
  expectedRoots[0][0] = 2;
  expectedCoroots[0][0] = 1;
  for (let i = 1; i < n; i++) {
    expectedRoots[i][i] = expectedCoroots[i][i] = 1;
    expectedRoots[i][i - 1] = expectedCoroots[i][i - 1] = -1;
  }
  if (group.rank === n + 1) {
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
    similitude: group.rank === n + 1,
    rootOrder: chain,
  });
}
