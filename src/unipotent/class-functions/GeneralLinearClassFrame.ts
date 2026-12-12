import { smithNormalForm } from '../../algebra/IntegerLattice.js';
import {
  bigInverse,
  bigMultiply,
  equalMatrices,
  multiply,
  freezeMatrix,
  toBig,
  toNumbers,
  transpose,
  type BigMatrix,
  type Matrix,
} from '../../algebra/Matrix.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset, spets } from '../../rootdata/RootDatumCoset.js';
import { typeAStandardLevi } from '../levi/shared/TypeALevi.js';

function determinant(matrix: BigMatrix): bigint {
  const a = matrix.map((r) => [...r]);
  let previous = 1n;
  let sign = 1n;
  for (let k = 0; k < a.length - 1; k++) {
    const pivot = a.findIndex((r, i) => i >= k && r[k] !== 0n);
    if (pivot < 0) {
      return 0n;
    }
    if (pivot !== k) {
      [a[k], a[pivot]] = [a[pivot], a[k]];
      sign = -sign;
    }
    for (let i = k + 1; i < a.length; i++) {
      for (let j = k + 1; j < a.length; j++) {
        a[i][j] = (a[i][j] * a[k][k] - a[i][k] * a[k][j]) / previous;
      }
      a[i][k] = 0n;
    }
    previous = a[k][k];
  }
  return sign * a[a.length - 1][a.length - 1];
}

/**
 * Certify the full GL_n paired lattice, including transported bases.
 * A natural weight v satisfies <alpha_j^vee,v>=delta_(j,0); its translates
 * v, v-alpha_0, ... must form a unimodular basis. Merely having connected
 * center or the correct rational Cartan matrix does not certify this lattice.
 */
function naturalWeights(group: RootDatum, reject: () => never): Matrix {
  const n = group.rank;
  if (
    n < 1 ||
    group.semisimpleRank !== n - 1 ||
    (n > 1 && (group.components.length !== 1 || group.components[0].type !== 'A'))
  ) {
    return reject();
  }
  if (n === 1) {
    return freezeMatrix([[1]]);
  }
  const chain = typeAStandardLevi(group, []).chain;
  const R = toBig(chain.map((r) => group.simpleroots[r]));
  const C = chain.map((r) => group.simplecoroots[r]);
  const smith = smithNormalForm(C, n);
  if (smith.rank !== n - 1 || smith.diagonal.some((r, i) => r[i] !== 1n)) {
    return reject();
  }
  const z = [...smith.left.map((r) => r[0]), 0n];
  const first = smith.right.map((r) => r.reduce((s, v, i) => s + v * z[i], 0n));
  const kernel = smith.right.map((r) => r[n - 1]);
  const weights = (t: bigint): BigMatrix => {
    let row = first.map((v, i) => v + t * kernel[i]);
    const rows = [[...row]];
    for (const root of R) {
      row = row.map((v, i) => v - root[i]);
      rows.push(row);
    }
    return rows;
  };
  const base = determinant(weights(0n));
  const step = determinant(weights(1n)) - base;
  let choice: bigint | undefined;
  for (const sign of [1n, -1n]) {
    if (step !== 0n && (sign - base) % step === 0n) {
      choice = (sign - base) / step;
      break;
    }
  }
  if (choice === undefined) {
    return reject();
  }
  const B = weights(choice);
  const natural = Array.from({ length: n - 1 }, (_, i) =>
    Array.from({ length: n }, (_, j) => BigInt(Number(i === j) - Number(i + 1 === j))),
  );
  for (const transformed of [bigMultiply(R, bigInverse(B)), bigMultiply(toBig(C), transpose(B))]) {
    if (!transformed.every((r, i) => r.every((v, j) => v === natural[i][j]))) {
      return reject();
    }
  }
  return freezeMatrix(toNumbers(B));
}

function isSplit(coset: RootDatumCoset): boolean {
  return coset.F.every((row, i) => row.every((x, j) => x === Number(i === j)));
}

/** A split class function requires identity on the whole lattice. */
export function generalLinearClassFrame(group: RootDatum, coset?: RootDatumCoset): Matrix {
  const reject = (): never => {
    throw new RangeError('Full class functions require a certified split GL_n root datum');
  };
  if (coset !== undefined && !isSplit(coset)) {
    return reject();
  }
  return naturalWeights(group, reject);
}

function hasUnitaryAction(weights: Matrix, coset: RootDatumCoset): boolean {
  const expected = [...weights].reverse().map((row) => row.map((v) => -v));
  return equalMatrices(multiply(weights, coset.F), expected);
}

/**
 * In SL_n and SU_n the coroots are an integral basis. The weights of the
 * defining representation are consecutive differences of fundamental
 * weights with zero endpoints. This builds in the single relation
 * sum(lambda_i) = 0, even after an integral change of basis.
 */
function determinantOneWeights(group: RootDatum, name: string): Matrix {
  const reject = (): never => {
    throw new RangeError('Expected a simply connected ' + name + ' lattice');
  };
  const rank = group.rank;
  if (rank === 0) {
    return freezeMatrix([[]]);
  }
  if (
    group.semisimpleRank !== rank ||
    group.components.length !== 1 ||
    group.components[0].type !== 'A'
  ) {
    return reject();
  }

  const chain = typeAStandardLevi(group, []).chain;
  const coroots = toBig(chain.map((i) => group.simplecoroots[i]));
  const index = determinant(coroots);
  if (index !== 1n && index !== -1n) {
    return reject();
  }
  const zero = Array<bigint>(rank).fill(0n);
  const omega = [zero, ...transpose(bigInverse(coroots)), zero];
  return freezeMatrix(
    toNumbers(omega.slice(1).map((row, i) => row.map((x, j) => x - omega[i][j]))),
  );
}

/** The identity on the full lattice is required for split q-power orbits. */
export function specialLinearClassDomain(input: RootDatum | RootDatumCoset) {
  let coset: RootDatumCoset;
  if (input instanceof RootDatumCoset) {
    coset = input;
  } else {
    coset = spets(input);
  }
  if (!isSplit(coset)) {
    throw new RangeError('Expected a split SL_n datum or identity coset');
  }
  const weights = determinantOneWeights(coset.W, 'SL_n');
  return { group: coset.W, coset, frame: { weights, similitude: false } };
}

/**
 * Recover lambda_i/lambda_n from an adjoint type-A root basis.
 * The roots must be a unimodular basis of X, which distinguishes PGL
 * from simply connected or intermediate isogenies in every root frame.
 */
function projectiveClassFrame(input: RootDatum | RootDatumCoset, name: string) {
  let coset: RootDatumCoset;
  if (input instanceof RootDatumCoset) {
    coset = input;
  } else {
    coset = spets(input);
  }
  const group = coset.W;
  const rank = group.rank;
  const reject = (): never => {
    throw new RangeError('Expected a ' + name + ' adjoint type-A lattice');
  };
  if (group.semisimpleRank !== rank) {
    return reject();
  }
  if (rank === 0) {
    return { group, coset, weights: freezeMatrix([[]]), chain: Object.freeze([]) };
  }
  if (group.components.length !== 1 || group.components[0].type !== 'A') {
    return reject();
  }
  const chain = Object.freeze([...typeAStandardLevi(group, []).chain]);
  const roots = toBig(chain.map((i) => group.simpleroots[i]));
  const index = determinant(roots);
  if (index !== 1n && index !== -1n) {
    return reject();
  }
  let row = Array<bigint>(rank).fill(0n);
  const weights: BigMatrix = [row];
  for (const root of [...roots].reverse()) {
    row = root.map((x, j) => x + row[j]);
    weights.unshift(row);
  }
  return { group, coset, weights: freezeMatrix(toNumbers(weights)), chain };
}

/** Certify the full split adjoint lattice and retain the caller's root ordering. */
export function projectiveLinearClassDomain(input: RootDatum | RootDatumCoset) {
  const frame = projectiveClassFrame(input, 'PGL_n');
  if (!isSplit(frame.coset)) {
    throw new RangeError('Expected a split PGL_n datum with identity Frobenius');
  }
  return frame;
}

/**
 * Certify inverse-reversal Frobenius modulo the common scalar character.
 * Ratios satisfy F(lambda_i/lambda_n)=lambda_1/lambda_(n+1-i), including PGU2.
 */
export function projectiveUnitaryClassDomain(input: RootDatum | RootDatumCoset) {
  const frame = projectiveClassFrame(input, 'PGU_n');
  const weights = frame.weights;
  const expected = [...weights].reverse().map((row) => row.map((v, j) => weights[0][j] - v));
  if (!equalMatrices(multiply(weights, frame.coset.F), expected)) {
    throw new RangeError('Expected an adjoint PGU_n lattice with unitary Frobenius');
  }
  return frame;
}

/** Keep the n natural SU weights in their original rank n−1 character lattice. */
export function specialUnitaryClassDomain(coset: RootDatum | RootDatumCoset) {
  if (!(coset instanceof RootDatumCoset)) {
    throw new RangeError('Expected an SU_n coset with unitary Frobenius');
  }
  const weights = determinantOneWeights(coset.W, 'SU_n');
  if (!hasUnitaryAction(weights, coset)) {
    throw new RangeError('Expected an SU_n lattice with unitary Frobenius');
  }
  return { group: coset.W, coset, frame: { weights, similitude: false } };
}

/** Unitary Frobenius negates and reverses all weights, including the central direction in U1 and U2. */
export function unitaryClassDomain(coset: RootDatum | RootDatumCoset) {
  const reject = (): never => {
    throw new RangeError('Expected a full unitary U_n lattice with negative-reversal Frobenius');
  };
  if (!(coset instanceof RootDatumCoset)) {
    return reject();
  }
  const weights = naturalWeights(coset.W, reject);
  if (!hasUnitaryAction(weights, coset)) {
    return reject();
  }
  return { group: coset.W, coset, frame: { weights, similitude: false } };
}
