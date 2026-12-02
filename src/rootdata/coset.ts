// CHEVIE uses row vectors, and Frobenius acts by the INVERSE of phi.
// Adapted conventions: Chevie.jl src/Cosets.jl (MIT), Copyright (c) 2025
// Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import {
  equalMatrices,
  fractions,
  freezeMatrix,
  identity,
  integerInverse,
  inverse,
  matrixPower,
  multiply,
  rationalMultiply,
  rowTimes,
  transpose,
  validateMatrix,
  type Matrix,
} from '../algebra/matrix.js';
import { safeNumber } from '../algebra/rational.js';
import { RootDatum } from './datum.js';

export class RootDatumCoset {
  readonly W: RootDatum;
  /** Positive-chamber representative, acting on row vectors in X. */
  readonly F: Matrix;
  /** Forward permutation of all roots induced by F; indices are zero based. */
  readonly phi: readonly number[];
  readonly order: number;

  constructor(W: RootDatum, input: Matrix = identity(W.rank)) {
    validateMatrix(input, W.rank);
    if (input.length !== W.rank)
      throw new RangeError('Frobenius matrix must have the full ambient rank');
    // This also verifies that the action is an automorphism of the integral lattice.
    integerInverse(input);
    const locate = new Map(W.roots.map((r, i) => [r.join(','), i]));
    const corootLocate = new Map(W.coroots.map((r, i) => [r.join(','), i]));
    const permutation = (m: Matrix): number[] =>
      multiply(W.roots, m).map((r) => {
        const i = locate.get(r.join(','));
        if (i === undefined) throw new RangeError('Frobenius must preserve the roots');
        return i;
      });
    const original = permutation(input);
    const dual = multiply(W.coroots, transpose(integerInverse(input)));
    if (dual.some((r, i) => corootLocate.get(r.join(',')) !== original[i]))
      throw new RangeError('Frobenius must preserve the paired coroots');
    let f = input.map((row) => [...row]),
      p = original;
    for (let count = 0; ; count++) {
      const i = p.slice(0, W.semisimpleRank).findIndex((x) => x >= W.N);
      if (i < 0) break;
      if (count >= W.N) throw new Error('Positive chamber normalization failed');
      f = multiply(W.reflectionMatrices[i], f);
      p = permutation(f);
    }
    this.W = W;
    this.F = freezeMatrix(f);
    this.phi = Object.freeze(p);
    let power = identity(W.rank),
      order = 0;
    do {
      if (order >= 1024) throw new RangeError('Frobenius must have finite order at most 1024');
      power = multiply(power, f);
      order++;
    } while (!equalMatrices(power, identity(W.rank)));
    this.order = order;
    Object.freeze(this);
  }

  actCharacter(x: readonly number[], power = 1): number[] {
    return rowTimes(x, matrixPower(this.F, power));
  }
  actCocharacter(y: readonly number[], power = 1): number[] {
    return rowTimes(y, transpose(matrixPower(this.F, -power)));
  }
  frobeniusRoot(index: number, power = 1): number {
    if (!Number.isSafeInteger(index) || index < 0 || index >= this.phi.length)
      throw new RangeError('Root index out of range');
    if (!Number.isSafeInteger(power)) throw new RangeError('Frobenius power must be an integer');
    let result = index;
    // phi has finite order dividing the full ambient order.
    for (let n = ((-power % this.order) + this.order) % this.order; n > 0; n--)
      result = this.phi[result];
    return result;
  }
}

/** Extend a diagram automorphism by the identity on the central subspace. */
export function diagramMatrix(W: RootDatum, permutation: readonly number[]): number[][] {
  const n = W.semisimpleRank;
  if (
    permutation.length !== n ||
    new Set(permutation).size !== n ||
    permutation.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= n)
  )
    throw new RangeError('Expected a permutation of the simple roots');
  if (n === 0) return identity(W.rank);
  const delta = W.simpleroots.map((r, i) => r.map((x, j) => W.simpleroots[permutation[i]][j] - x));
  const correction = rationalMultiply(
    rationalMultiply(
      fractions(transpose(W.simplecoroots)),
      transpose(inverse(fractions(W.cartan))),
    ),
    fractions(delta),
  );
  return correction.map((row, i) =>
    row.map((x, j) => safeNumber(x.add(i === j ? 1 : 0).toBigInt())),
  );
}
export function spets(W: RootDatum, action?: Matrix | readonly number[]): RootDatumCoset {
  if (action === undefined) return new RootDatumCoset(W);
  if (action.length === 0 || typeof action[0] === 'number')
    return new RootDatumCoset(W, diagramMatrix(W, action as readonly number[]));
  return new RootDatumCoset(W, action as Matrix);
}
export const reflection_coset = spets;
export function Frobenius(WF: RootDatumCoset): (root: number, power?: number) => number {
  return (root, power = 1) => WF.frobeniusRoot(root, power);
}
