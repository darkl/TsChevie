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
  /** Original simple-root indices in the certified C2 order: long root, then short root. */
  readonly rootOrder: readonly number[];
}

/**
 * Solve alpha_long=2*x-mu and alpha_short=y-x in the integral character lattice.
 * In Sp4 mu is zero. In GSp4 it is the primitive central character. Requiring
 * a unimodular weight basis and both paired Cartan relations distinguishes the
 * central quotient from Sp4 x Gm and transports reordered roots/integral bases.
 */
export function symplecticFrame(group: RootDatum, coset?: RootDatumCoset): SymplecticFrame {
  const reject = (): never => {
    throw new RangeError(
      'Symbolic symplectic expressions require a certified split Sp4 or GSp4 lattice',
    );
  };
  if (
    group.semisimpleRank !== 2 ||
    group.components.length !== 1 ||
    (group.rank !== 2 && group.rank !== 3) ||
    !['B', 'C'].includes(group.components[0].type)
  ) {
    return reject();
  }
  if (coset !== undefined && !equalMatrices(coset.F, identity(group.rank))) {
    return reject();
  }
  const chain = signedRootFrame(group, 'C');
  const roots = chain.map((i) => group.simpleroots[i]);
  const coroots = chain.map((i) => group.simplecoroots[i]);
  let mu = Array<number>(group.rank).fill(0);
  if (group.rank === 3) {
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
  const y = x.map((value, i) => value + roots[1][i]);
  const weights = [x, y];
  if (group.rank === 3) {
    weights.push(mu);
  }
  let inverse: Matrix;
  try {
    inverse = integerInverse(weights);
  } catch {
    return reject();
  }
  let expectedRoots: Matrix = [
    [2, 0],
    [-1, 1],
  ];
  let expectedCoroots: Matrix = [
    [1, 0],
    [-1, 1],
  ];
  if (group.rank === 3) {
    expectedRoots = [
      [2, 0, -1],
      [-1, 1, 0],
    ];
    expectedCoroots = [
      [1, 0, 0],
      [-1, 1, 0],
    ];
  }
  if (
    !equalMatrices(multiply(roots, inverse), expectedRoots) ||
    !equalMatrices(multiply(coroots, transpose(weights)), expectedCoroots)
  ) {
    return reject();
  }
  return Object.freeze({
    weights: freezeMatrix(weights),
    similitude: group.rank === 3,
    rootOrder: chain,
  });
}
