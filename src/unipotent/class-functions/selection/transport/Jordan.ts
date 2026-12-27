import { bigIdentity, transpose, type BigMatrix } from '../../../../algebra/Matrix.js';
import {
  apply,
  inverse,
  kernel,
  multiply,
  operator,
  reduce,
  spinCayleyClass,
  spinorNorm,
  subtract,
  zero,
  type SpinIsometry,
  type SpinJordanOperator,
} from './Forms.js';
import { fieldRoot, markedField, power, type SpinFieldSpace } from './Field.js';

/** Two Jordan operators of one quadratic space. The reference fixes the
 * positive rational origin. Use the same marked field on both sides. */
export interface SpinJordanPair extends SpinFieldSpace {
  readonly reference: SpinJordanOperator;
  readonly actual: SpinJordanOperator;
}

type Field = ReturnType<typeof markedField>;

interface Chain {
  readonly first: BigMatrix;
  readonly second?: BigMatrix;
  readonly pairing: BigMatrix;
}

// Remove a maximal cyclic summand (two paired summands at even
// length). The primitive pairing is nonsingular on that summand,
// so its whole cyclic span splits orthogonally over the ground field.
function chain(s: Field, L: BigMatrix, length: number, used: BigMatrix): Chain {
  const { n, p, f, gram, line } = s;
  let basis = bigIdentity(n);
  if (used.length > 0) {
    basis = kernel(multiply(used, gram, p), p);
  }
  const end = power(L, BigInt(length - 1), p);
  const first = basis.find((v) => apply(end, v, p).some((x) => x !== 0n));
  if (!first) {
    throw new Error('Missing maximal Jordan chain');
  }
  function cyclic(v: bigint[]) {
    let top = line(v);
    const rows = top.slice();
    for (let i = 1; i < length; i++) {
      top = top.map((x) => apply(L, x, p));
      rows.push(...top);
    }
    return rows;
  }
  const a = cyclic(first);
  const dual = multiply(a.slice(-f), gram, p);
  if (length % 2 !== 0) {
    return { first: a, pairing: multiply(dual, transpose(a.slice(0, f)), p) };
  }
  const other = basis.find((v) => apply(dual, v, p).some((x) => x !== 0n));
  if (!other) {
    throw new Error('Missing alternating partner');
  }
  const b = cyclic(other);
  return { first: a, second: b, pairing: multiply(dual, transpose(b.slice(0, f)), p) };
}

function change(rows: BigMatrix, scalar: BigMatrix, p: bigint): BigMatrix {
  const f = scalar.length;
  const action = transpose(scalar);
  const out: BigMatrix = [];
  for (let k = 0; k < rows.length; k += f) {
    out.push(...multiply(action, rows.slice(k, k + f), p));
  }
  return out;
}

// The module map X matches every primitive pairing. Hence T=X*X is
// identity on the primitive quotients and T−1 belongs to the nilpotent
// radical. In dimension n we have T^(p^a)=1 as soon as p^a≥n. Correct
// X by T^((p^a−1)/2), which commutes with the source operator.
function correct(s: Field, A: BigMatrix, B: BigMatrix): BigMatrix {
  const { p, gram } = s;
  const X = transpose(multiply(inverse(A, p), B, p));
  const T = multiply(inverse(gram, p), multiply(transpose(X), multiply(gram, X, p), p), p);
  return multiply(X, inverseRoot(T, p), p);
}

function inverseRoot(T: BigMatrix, p: bigint): BigMatrix {
  let k = 1n;
  while (k < BigInt(T.length)) {
    k *= p;
  }
  return power(T, (k - 1n) / 2n, p);
}

/** One antidiagonal model per length in the current perpendicular
 * quotient. Odd primitive lines must be distinct in length and have
 * equal square class. At even lengths keep one hyperbolic pair. */
export function standardChains(
  s: Field,
  L: BigMatrix,
  partition: readonly number[],
  excluded: BigMatrix,
): Map<number, Chain> {
  const { p, f, gram, alpha } = s;
  const used = excluded.slice();
  const result = new Map<number, Chain>();
  let primitive: BigMatrix | undefined;
  for (let i = 0; i < partition.length; i++) {
    const length = partition[i];
    const { first, second, pairing } = chain(s, L, length, used);
    const rows = [...first, ...(second ?? [])];
    used.push(...rows);
    if (second) {
      i++;
    }
    if (result.has(length)) {
      continue;
    }
    // The antidiagonal part H and the actual Gram C agree on the
    // primitive quotient. Thus H^−1 C is unipotent and commutes with
    // the shift. Its inverse square root kills every lower pairing.
    const C = multiply(multiply(rows, gram, p), transpose(rows), p);
    const H = C.map((r, j) =>
      r.map((x, k) => {
        const a = Math.floor(j / f) % length;
        const b = Math.floor(k / f) % length;
        if (a + b === length - 1) {
          return x;
        }
        return 0n;
      }),
    );
    const correction = inverseRoot(multiply(inverse(H, p), C, p), p);
    const model = multiply(transpose(correction), rows, p);
    if (second) {
      result.set(length, {
        first: model.slice(0, first.length),
        second: model.slice(first.length),
        pairing,
      });
    } else {
      primitive ??= pairing;
      const ratio = multiply(inverse(pairing, p), primitive, p);
      result.set(length, {
        first: change(model, fieldRoot(ratio, alpha, p), p),
        pairing: primitive,
      });
    }
  }
  return result;
}

/** Construct a proper rational conjugator between two orthogonal Jordan
 * operators when its spinor norm is intrinsic. A very-even pair must
 * have the same proper end. At odd lengths each multiplicity must be
 * one and the primitive signs must agree, so the proper centralizer
 * has trivial spinor image. The returned matrix can be used unchanged
 * with spinorNorm or with Clifford words in the same ambient frame.
 * @throws RangeError on incompatible classes or a nonunique spinor sign. */
export function spinJordanTransport(input: SpinJordanPair): SpinIsometry {
  const s = markedField(input);
  const { p, n, f, alpha } = s;
  const { gram, fieldSize, reference, actual } = input;
  const a = spinCayleyClass({ fieldSize, gram, ...reference });
  const b = spinCayleyClass({ fieldSize, gram, ...actual });
  if (a.partition.join() !== b.partition.join() || a.signs.join() !== b.signs.join()) {
    throw new RangeError('Different rational orthogonal Jordan classes');
  }
  const odd = a.partition.filter((j) => j % 2 !== 0);
  if (a.signs.length !== odd.length || new Set(a.signs).size > 1) {
    throw new RangeError('Both spinor signs occur in the proper centralizer');
  }
  const L = operator(reference, n, p);
  const M = operator(actual, n, p);
  s.linear(L);
  s.linear(M);
  const A: BigMatrix = [],
    B: BigMatrix = [];
  let reverse: number[] = [];
  for (let i = 0; i < a.partition.length; i++) {
    const r = a.partition[i];
    const x = chain(s, L, r, A),
      y = chain(s, M, r, B);
    const ratio = multiply(inverse(y.pairing, p), x.pairing, p);
    if (x.second && y.second) {
      A.push(...x.first, ...x.second);
      B.push(...y.first, ...change(y.second, ratio, p));
      i++;
    } else {
      reverse = [B.length, B.length + r * f];
      A.push(...x.first);
      B.push(...change(y.first, fieldRoot(ratio, alpha, p), p));
    }
  }
  let g = correct(s, A, B);
  const rank = reduce(subtract(bigIdentity(n), g, p), p).pivot.length;
  if ((rank / f) % 2 !== 0 && reverse.length > 0) {
    // A single odd cyclic summand has determinant −1 under negation.
    for (let i = reverse[0]; i < reverse[1]; i++) {
      B[i] = B[i].map((x) => (p - x) % p);
    }
    g = correct(s, A, B);
  }
  s.linear(g);
  if (!zero(subtract(multiply(g, L, p), multiply(M, g, p), p))) {
    throw new Error('The constructed isometry does not intertwine the Jordan operators');
  }
  const result = { fieldSize, gram, matrix: g.map((r) => r.map(String)) };
  spinorNorm(result);
  return result;
}
