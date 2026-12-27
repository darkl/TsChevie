import { bigIdentity, transpose, type BigMatrix } from '../../../../algebra/Matrix.js';
import {
  inverse,
  multiply,
  operator,
  read,
  reduce,
  scale,
  sign,
  spinorNorm,
  square,
  subtract,
  zero,
  type SpinMatrix,
} from './Forms.js';
import { markedField, type SpinFieldSpace } from './Field.js';
import { spinJordanTransport, type SpinJordanPair } from './Jordan.js';

/** Actual nonsquare similitude before scalar normalization, with the
 * first maximal isotropic space of the ambient frame given in rows. */
export interface SpinDiagonalInput extends SpinFieldSpace {
  readonly reference: SpinMatrix;
  readonly matrix: SpinMatrix;
}

/** Two Jordan operators differing by a proper nonsquare similitude.
 * The rows of first span the chosen maximal isotropic space. */
export interface SpinDiagonalPair extends SpinJordanPair {
  readonly first: SpinMatrix;
}

// Complete a maximal isotropic space over the stated field. First
// complete the vector basis, then subtract half the symmetric part.
function projection(s: ReturnType<typeof markedField>, reference: SpinMatrix): BigMatrix {
  const { n, rank, gram, p, line } = s;
  const U = read(reference, n, p);
  const h = n / 2;
  if (
    rank % 2 !== 0 ||
    U.length !== h ||
    reduce(U, p).pivot.length !== h ||
    !zero(multiply(multiply(U, gram, p), transpose(U), p)) ||
    reduce(U.flatMap(line), p).pivot.length !== h
  ) {
    throw new RangeError('Use a maximal isotropic reference over the marked field');
  }
  const V: BigMatrix = [];
  for (const e of bigIdentity(n)) {
    if (reduce([...U, ...V, e], p).pivot.length > h + V.length) {
      V.push(...line(e));
    }
  }
  const dual = multiply(V, gram, p);
  const change = multiply(
    inverse(multiply(dual, transpose(U), p), p),
    multiply(dual, transpose(V), p),
    p,
  );
  const W = subtract(transpose(V), scale(multiply(transpose(U), change, p), (p + 1n) / 2n, p), p);
  const frame = transpose([...U, ...transpose(W)]);
  return multiply(transpose(U), inverse(frame, p).slice(0, h), p);
}

/** Index of the cocycle V_j of the ambient nonsquare similitude.
 * Compare with h₀ scaling the selected isotropic space by the same
 * multiplier. The choice of its isotropic complement only changes h₀
 * by a unipotent isometry. The remaining SO element has spinor class j.
 * @throws RangeError unless the multiplier is nonsquare and h is proper. */
export function spinDiagonalCocycle(input: SpinDiagonalInput | SpinDiagonalPair): 0 | 1 {
  const s = markedField(input);
  const { p, n, gram } = s;
  const id = bigIdentity(n);
  if ('actual' in input) {
    // Scale the first space by any nonsquare. Changing it by a square
    // changes the chosen comparison by a spinor-trivial isometry after
    // scalar normalization in dimension divisible by four.
    if (s.rank % 4 !== 0) {
      throw new RangeError('A pair needs an ambient dimension divisible by four');
    }
    const P = projection(s, input.first);
    const T = s.nonsquareScalar();
    const base = subtract(id, multiply(subtract(id, T, p), P, p), p);
    const L = operator(input.reference, n, p);
    const moved = multiply(base, multiply(L, inverse(base, p), p), p);
    const h = spinJordanTransport({
      ...input,
      reference: { cayley: moved.map((r) => r.map(String)) },
    });
    if (spinorNorm(h) === 1) {
      return 0;
    }
    return 1;
  }
  const h = square(input.matrix, n, p);
  s.linear(h);
  const T = multiply(inverse(gram, p), multiply(transpose(h), multiply(gram, h, p), p), p);
  const mu = s.scalar(T);
  if (sign(mu, p, 1) !== -1) {
    throw new RangeError('Expected a nonsquare multiplier');
  }
  const P = projection(s, input.reference);
  const inverseBase = subtract(id, multiply(subtract(id, inverse(T, p), p), P, p), p);
  const g = multiply(h, inverseBase, p);
  s.linear(g);
  const spinor = spinorNorm({ ...input, matrix: g.map((r) => r.map(String)) });
  if (spinor === 1) {
    return 0;
  }
  return 1;
}
